export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const sessions = await prisma.pomodoroSession.findMany({
    where: { userId, createdAt: { gte: todayStart } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const pomodoro = await prisma.pomodoroSession.create({
    data: {
      userId,
      taskId: body.taskId || null,
      duration: body.duration ?? 25,
      completed: body.completed ?? true,
    },
  });
  // Add XP for completed pomodoro
  if (body.completed) {
    await prisma.userStats.upsert({
      where: { userId },
      update: {
        totalXp: { increment: 25 },
        totalStudyHours: { increment: (body.duration ?? 25) / 60 },
      },
      create: { userId, totalXp: 25, totalStudyHours: (body.duration ?? 25) / 60 },
    });
  }
  return NextResponse.json(pomodoro);
}
