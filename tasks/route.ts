export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get('filter') ?? 'all';
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 86400000);
  const weekEnd = new Date(todayStart.getTime() + 7 * 86400000);

  let where: any = { userId };
  if (filter === 'today') where.deadline = { gte: todayStart, lt: todayEnd };
  else if (filter === 'week') where.deadline = { gte: todayStart, lt: weekEnd };
  else if (filter === 'completed') where.completed = true;
  else if (filter === 'missed') where.missed = true;
  if (searchParams.get('subject')) where.subject = searchParams.get('subject');

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { deadline: 'asc' },
    take: 200,
  });
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const priorityMult: Record<string, number> = { 'Düşük': 1, 'Orta': 1.5, 'Yüksek': 2, 'Kritik': 3 };
  const xpReward = Math.round(50 * (priorityMult[body.priority] ?? 1));
  const task = await prisma.task.create({
    data: {
      userId,
      title: body.title ?? 'Görev',
      subject: body.subject ?? 'Genel',
      priority: body.priority ?? 'Orta',
      deadline: new Date(body.deadline),
      estimatedDuration: body.estimatedDuration ?? 30,
      xpReward,
      notes: body.notes ?? '',
    },
  });
  return NextResponse.json(task);
}
