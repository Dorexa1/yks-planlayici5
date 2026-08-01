'use client';
import React from 'react';
import type { DailyLogType } from '@/lib/types';

export default function Heatmap({ logs }: { logs: DailyLogType[] }) {
  const today = new Date();
  const days: { date: string; level: number }[] = [];

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const log = (logs ?? []).find((l: DailyLogType) => l?.date?.slice?.(0, 10) === dateStr);
    let level = 0;
    if (log) {
      if ((log.tasksMissed ?? 0) > 0 && (log.tasksCompleted ?? 0) === 0) level = -1; // red
      else if ((log.tasksCompleted ?? 0) > 0 && (log.tasksMissed ?? 0) === 0) level = 2; // green
      else if ((log.tasksCompleted ?? 0) > 0) level = 1; // yellow
      else level = 0;
    }
    days.push({ date: dateStr, level });
  }

  const colors: Record<number, string> = {
    [-1]: '#ef4444',
    0: '#1a1a1a',
    1: '#eab308',
    2: '#22c55e',
  };

  const weeks: { date: string; level: number }[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-[3px] min-w-[700px]">
        {weeks.map((week: any, wi: number) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {(week ?? []).map((day: any, di: number) => (
              <div
                key={di}
                className="w-3 h-3 rounded-sm cursor-default"
                style={{ backgroundColor: colors[day?.level ?? 0] ?? '#1a1a1a' }}
                title={`${day?.date ?? ''}: ${day?.level === 2 ? 'Tamamlandı' : day?.level === 1 ? 'Kısmi' : day?.level === -1 ? 'Kaçırıldı' : 'Veri yok'}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#1a1a1a] border border-white/10" />Veri yok</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#22c55e]" />Tamamlandı</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#eab308]" />Kısmi</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-[#ef4444]" />Kaçırıldı</div>
      </div>
    </div>
  );
}
