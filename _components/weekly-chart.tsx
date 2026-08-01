'use client';
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const dayNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export default function WeeklyChart() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/daily-logs?days=7');
        if (res.ok) {
          const logs = await res.json();
          const now = new Date();
          const weekData = dayNames.map((name: string, i: number) => {
            const d = new Date(now);
            d.setDate(d.getDate() - (6 - i));
            const dateStr = d.toISOString().slice(0, 10);
            const log = (logs ?? []).find((l: any) => l?.date?.slice?.(0, 10) === dateStr);
            return { name, saat: log?.studyHours ?? 0 };
          });
          setData(weekData);
        } else {
          setData(dayNames.map((name: string) => ({ name, saat: 0 })));
        }
      } catch {
        setData(dayNames.map((name: string) => ({ name, saat: 0 })));
      }
    };
    fetchLogs();
  }, []);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <XAxis dataKey="name" tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
        <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} label={{ value: 'Saat', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11, fill: '#6b7280' } }} />
        <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', fontSize: 12 }} />
        <Bar dataKey="saat" fill="#f97316" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
