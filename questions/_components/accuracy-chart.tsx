'use client';
import React from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import type { QuestionSessionType } from '@/lib/types';

export default function AccuracyChart({ sessions }: { sessions: QuestionSessionType[] }) {
  const data = (sessions ?? []).slice().reverse().slice(-14).map((s: QuestionSessionType) => ({
    date: new Date(s?.date ?? '').toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
    accuracy: (s?.total ?? 0) > 0 ? Math.round(((s?.correct ?? 0) / (s?.total ?? 1)) * 100) : 0,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <XAxis dataKey="date" tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} />
        <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} domain={[0, 100]} />
        <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', fontSize: 12 }} />
        <Line type="monotone" dataKey="accuracy" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
