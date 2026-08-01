'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { SUBJECT_COLORS } from '@/lib/constants';
import type { TaskType } from '@/lib/types';

export default function PlannerContent() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/tasks?filter=all');
        if (res.ok) {
          const all = await res.json();
          const dateStr = selectedDate.toISOString().slice(0, 10);
          const filtered = (all ?? []).filter((t: TaskType) => t?.deadline?.slice?.(0, 10) === dateStr);
          setTasks(filtered);
        }
      } catch {}
      setLoading(false);
    };
    fetchTasks();
  }, [selectedDate]);

  const hours = Array.from({ length: 17 }, (_: any, i: number) => i + 6);
  const dateStr = selectedDate.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const prevDay = () => setSelectedDate(new Date(selectedDate.getTime() - 86400000));
  const nextDay = () => setSelectedDate(new Date(selectedDate.getTime() + 86400000));
  const isToday = selectedDate.toDateString() === new Date().toDateString();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Planlayıcı</h1>
        <p className="text-sm text-gray-400">Günlük programını görüntüle</p>
      </div>

      {/* Date Nav */}
      <div className="flex items-center justify-between glass-card rounded-2xl p-4">
        <button onClick={prevDay} className="p-2 rounded-xl hover:bg-white/10"><ChevronLeft className="w-5 h-5" /></button>
        <div className="text-center">
          <p className="font-bold capitalize">{dateStr}</p>
          {isToday && <span className="text-xs text-orange-500">Bugün</span>}
        </div>
        <button onClick={nextDay} className="p-2 rounded-xl hover:bg-white/10"><ChevronRight className="w-5 h-5" /></button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-orange-500">{(tasks ?? []).length}</p>
          <p className="text-xs text-gray-400">Görev</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-500">{(tasks ?? []).filter((t: TaskType) => t?.completed).length}</p>
          <p className="text-xs text-gray-400">Tamamlanan</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">{(tasks ?? []).reduce((sum: number, t: TaskType) => sum + (t?.estimatedDuration ?? 0), 0)} dk</p>
          <p className="text-xs text-gray-400">Toplam Süre</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="glass-card rounded-2xl p-4 space-y-1">
        {hours.map((h: number) => {
          const hourTasks = (tasks ?? []).filter((t: TaskType) => {
            const taskHour = new Date(t?.deadline ?? '').getHours();
            return taskHour === h;
          });
          return (
            <div key={h} className="flex gap-4 py-2 border-b border-white/5 last:border-0">
              <div className="w-12 text-sm text-gray-500 font-medium shrink-0">{String(h).padStart(2, '0')}:00</div>
              <div className="flex-1">
                {hourTasks.length > 0 ? hourTasks.map((task: TaskType) => (
                  <motion.div key={task.id} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} className={`p-3 rounded-xl mb-1 ${task.completed ? 'opacity-50' : ''}`} style={{ backgroundColor: `${SUBJECT_COLORS[task.subject] ?? '#94a3b8'}15` }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[task.subject] ?? '#94a3b8' }} />
                        <span className={`text-sm font-medium ${task.completed ? 'line-through' : ''}`}>{task.title}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{task.estimatedDuration} dk</div>
                    </div>
                  </motion.div>
                )) : (
                  <div className="h-8" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
