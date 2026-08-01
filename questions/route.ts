export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const sessions = await prisma.questionSession.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 100,
  });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const qs = await prisma.questionSession.create({
    data: {
      userId,
      subject: body.subject ?? 'Genel',
      topic: body.topic ?? '',
      total: body.total ?? 0,
      correct: body.correct ?? 0,
      wrong: body.wrong ?? 0,
      blank: body.blank ?? 0,
      date: body.date ? new Date(body.date) : new Date(),
      notes: body.notes ?? '',
    },
  });
  // Add XP for correct answers
  const correctXp = body.correct ?? 0;
  if (correctXp > 0) {
    await prisma.userStats.upsert({
      where: { userId },
      update: {
        totalXp: { increment: correctXp },
        totalQuestions: { increment: body.total ?? 0 },
      },
      create: { userId, totalXp: correctXp, totalQuestions: body.total ?? 0 },
    });
  }
  return NextResponse.json(qs);
}
