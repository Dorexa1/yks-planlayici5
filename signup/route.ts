export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body ?? {};
    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Tüm alanlar gereklidir' }, { status: 400 });
    }
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Bu e-posta zaten kullanılıyor' }, { status: 400 });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, hashedPassword },
    });
    // Create default stats
    await prisma.userStats.create({
      data: { userId: user.id },
    });
    return NextResponse.json({ id: user.id, name: user.name, email: user.email });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Kayıt sırasında bir hata oluştu' }, { status: 500 });
  }
}
