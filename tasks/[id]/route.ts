export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const task = await prisma.task.findFirst({ where: { id: params.id, userId } });
  if (!task) return NextResponse.json({ error: 'Görev bulunamadı' }, { status: 404 });

  const updateData: any = {};
  if (body.title !== undefined) updateData.title = body.title;
  if (body.subject !== undefined) updateData.subject = body.subject;
  if (body.priority !== undefined) updateData.priority = body.priority;
  if (body.deadline !== undefined) updateData.deadline = new Date(body.deadline);
  if (body.estimatedDuration !== undefined) updateData.estimatedDuration = body.estimatedDuration;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.completed !== undefined) {
    updateData.completed = body.completed;
    if (body.completed) {
      updateData.completedAt = new Date();
      // Add XP
      await prisma.userStats.upsert({
        where: { userId },
        update: { totalXp: { increment: task.xpReward } },
        create: { userId, totalXp: task.xpReward },
      });
    }
  }

  const updated = await prisma.task.update({ where: { id: params.id }, data: updateData });
  return NextResponse.json(updated);
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const task = await prisma.task.findFirst({ where: { id: params.id, userId } });
  if (!task) return NextResponse.json({ error: 'Görev bulunamadı' }, { status: 404 });
  await prisma.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
