'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, HelpCircle, Flame, Zap, Calendar } from 'lucide-react';
import type { StatsType, DailyLogType } from '@/lib/types';
import dynamic from 'next/dynamic';

const StudyChart = dynamic(() => import('./study-chart'), { ssr: false });
const Heatmap = dynamic(() => import('./heatmap'), { ssr: false });

export default function StatsContent() {
  const [stats, setStats] = useState<StatsType | null>(null);
  const [logs, setLogs] = useState<DailyLogType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, logsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/daily-logs?days=365'),
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="space-y-4 animate-pulse">{[1,2,3].map((i: number) => <div key={i} className="h-32 glass-card rounded-2xl" />)}</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">İstatistikler</h1>
        <p className="text-sm text-gray-400">Çalışma performansını analiz et</p>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { icon: Clock, label: 'Toplam Saat', value: `${(stats?.totalStudyHours ?? 0).toFixed?.(1) ?? '0'} sa` },
          { icon: HelpCircle, label: 'Toplam Soru', value: String(stats?.totalQuestions ?? 0) },
          { icon: Flame, label: 'En Uzun Streak', value: `${stats?.longestStreak ?? 0} gün` },
          { icon: Zap, label: 'Toplam XP', value: String(stats?.totalXp ?? 0) },
          { icon: Calendar, label: 'Prodüktivite', value: `${Math.round(stats?.productivityScore ?? 100)}%` },
        ].map((s: any, i: number) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-4">
            <s.icon className="w-4 h-4 text-orange-500 mb-2" />
            <p className="text-lg font-bold">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4">Haftalık Çalışma Saatleri</h2>
        <div className="h-64"><StudyChart logs={logs} /></div>
      </div>

      {/* 365-day Heatmap */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4">365 Günlük Heatmap</h2>
        <Heatmap logs={logs} />
      </div>
    </div>
  );
}
