export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const achievements = await prisma.achievement.findMany({ where: { userId } });
  return NextResponse.json(achievements);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const achievement = await prisma.achievement.upsert({
    where: { userId_achievementKey: { userId, achievementKey: body.key } },
    update: {},
    create: { userId, achievementKey: body.key },
  });
  return NextResponse.json(achievement);
}
