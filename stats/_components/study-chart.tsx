'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import type { DailyLogType } from '@/lib/types';

const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export default function StudyChart({ logs }: { logs: DailyLogType[] }) {
  const now = new Date();
  const data = dayNames.map((name: string, i: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const log = (logs ?? []).find((l: DailyLogType) => l?.date?.slice?.(0, 10) === dateStr);
    return { name, saat: log?.studyHours ?? 0 };
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <XAxis dataKey="name" tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
        <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
        <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', fontSize: 12 }} />
        <Bar dataKey="saat" fill="#f97316" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
