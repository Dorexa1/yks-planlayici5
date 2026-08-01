export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  return NextResponse.json(profile);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  const userId = (session.user as any).id;
  const body = await request.json();
  const profile = await prisma.userProfile.upsert({
    where: { userId },
    update: {
      examYear: body.examYear ?? 2026,
      targetUniversity: body.targetUniversity ?? '',
      targetDepartment: body.targetDepartment ?? '',
      tytNet: body.tytNet ?? 0,
      aytNet: body.aytNet ?? 0,
      estimatedRank: body.estimatedRank ?? 0,
      wakeTime: body.wakeTime ?? '07:00',
      sleepTime: body.sleepTime ?? '23:00',
      dailyStudyGoal: body.dailyStudyGoal ?? 6,
      dailyQuestionGoal: body.dailyQuestionGoal ?? 50,
      weakSubjects: body.weakSubjects ?? [],
      strongSubjects: body.strongSubjects ?? [],
      onboardingDone: body.onboardingDone ?? false,
    },
    create: {
      userId,
      examYear: body.examYear ?? 2026,
      targetUniversity: body.targetUniversity ?? '',
      targetDepartment: body.targetDepartment ?? '',
      tytNet: body.tytNet ?? 0,
      aytNet: body.aytNet ?? 0,
      estimatedRank: body.estimatedRank ?? 0,
      wakeTime: body.wakeTime ?? '07:00',
      sleepTime: body.sleepTime ?? '23:00',
      dailyStudyGoal: body.dailyStudyGoal ?? 6,
      dailyQuestionGoal: body.dailyQuestionGoal ?? 50,
      weakSubjects: body.weakSubjects ?? [],
      strongSubjects: body.strongSubjects ?? [],
      onboardingDone: body.onboardingDone ?? false,
    },
  });
  return NextResponse.json(profile);
}
