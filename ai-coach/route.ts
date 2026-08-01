export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { GoogleGenAI } from '@google/genai';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Varsayılan model. Daha ucuzu tercih edersen .env dosyasına
// GEMINI_MODEL=gemini-2.5-flash-lite satırını ekleyip değiştirebilirsin.
const DEFAULT_MODEL = 'gemini-2.5-flash';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const messages = await prisma.aiMessage.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  return NextResponse.json(messages);
}

// Gemini API, mesajların user/model rolleriyle sırayla gelmesini şart koşar.
// DB geçmişinde art arda aynı rol varsa (ör. yarıda kesilen bir istek yüzünden) bunları
// birleştirip API'nin "roles must alternate" hatasıyla reddetmesini önlüyoruz.
function toAlternatingMessages(msgs: { role: string; content: string }[]) {
  const result: { role: 'user' | 'model'; content: string }[] = [];
  for (const m of msgs) {
    const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
    const last = result[result.length - 1];
    if (last && last.role === role) {
      last.content += `\n${m.content}`;
    } else {
      result.push({ role, content: m.content });
    }
  }
  if (result.length && result[0].role !== 'user') {
    result.shift();
  }
  return result;
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error:
          '.env dosyasında GEMINI_API_KEY tanımlı değil. https://aistudio.google.com/apikey adresinden bir anahtar alıp .env dosyasına ekle, sonra sunucuyu yeniden başlat.',
      },
      { status: 500 }
    );
  }

  const body = await request.json();
  const userMessage = body.message ?? '';

  // Save user message
  await prisma.aiMessage.create({ data: { userId, role: 'user', content: userMessage } });

  // Get user context
  const [stats, profile, recentTasks] = await Promise.all([
    prisma.userStats.findUnique({ where: { userId } }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.task.findMany({ where: { userId }, orderBy: { deadline: 'desc' }, take: 10 }),
  ]);

  const completedToday = (recentTasks ?? []).filter((t: any) => t.completed).length;
  const missedToday = (recentTasks ?? []).filter((t: any) => t.missed).length;

  const systemPrompt = `Sen ASCEND'in AI Koçusun. Türkçe konuşuyorsun. YKS'ye hazırlanan öğrencilere sert ama destekleyici bir disiplin koçusun.

Öğrenci Verileri:
- İsim: ${session?.user?.name ?? 'Bilinmiyor'}
- Streak: ${stats?.currentStreak ?? 0} gün
- Toplam XP: ${stats?.totalXp ?? 0}
- Level: ${stats?.currentLevel ?? 1}
- Prodüktivite Skoru: ${stats?.productivityScore ?? 100}%
- Toplam Çalışma Saati: ${stats?.totalStudyHours?.toFixed?.(1) ?? '0'}
- Toplam Soru: ${stats?.totalQuestions ?? 0}
- Hedef Üniversite: ${profile?.targetUniversity ?? 'Belirtilmedi'}
- Hedef Bölüm: ${profile?.targetDepartment ?? 'Belirtilmedi'}
- Zayıf Konular: ${(profile?.weakSubjects ?? []).join(', ') || 'Belirtilmedi'}
- Güçlü Konular: ${(profile?.strongSubjects ?? []).join(', ') || 'Belirtilmedi'}
- Bugün Tamamlanan Görev: ${completedToday}
- Bugün Kaçırılan Görev: ${missedToday}

Motivasyonunu ver ama yalan söyleme. Zayıf konularını atlıyorsa söyle. Çok az çalışıyorsa söyle. Önerilerin spesifik ve uygulanabilir olmalı. Kısa ve etkili cevaplar ver (max 3-4 paragraf).`;

  // Get last messages for context
  const recentMessages = await prisma.aiMessage.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const apiMessages = toAlternatingMessages(
    (recentMessages ?? []).reverse().map((m: any) => ({ role: m.role, content: m.content }))
  );

  const contents = apiMessages.map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  try {
    const geminiStream = await ai.models.generateContentStream({
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      contents,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 1000,
      },
    });

    let fullContent = '';
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of geminiStream) {
            const text = chunk.text ?? '';
            if (text) {
              fullContent += text;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
            }
          }
          if (fullContent) {
            await prisma.aiMessage.create({ data: { userId, role: 'assistant', content: fullContent } });
          }
          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('AI Coach error:', error);
    return NextResponse.json({ error: 'AI servisi şu anda kullanılamıyor' }, { status: 500 });
  }
}
