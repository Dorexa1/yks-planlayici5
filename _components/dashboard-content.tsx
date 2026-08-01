'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap, Award, TrendingUp, Plus, Check, Bot, Lightbulb, AlertTriangle, CheckSquare } from 'lucide-react';
import { getLevelFromXp, SUBJECT_COLORS } from '@/lib/constants';
import type { TaskType, StatsType } from '@/lib/types';
import dynamic from 'next/dynamic';
import YksCountdown from '@/components/yks-countdown';

const WeeklyChart = dynamic(() => import('./weekly-chart'), { ssr: false });

export default function DashboardContent() {
  const [stats, setStats] = useState<StatsType | null>(null);
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [missedCount, setMissedCount] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', subject: 'Matematik', priority: 'Orta', deadline: '', estimatedDuration: 30 });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, tasksRes, discRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/tasks?filter=today'),
        fetch('/api/discipline', { method: 'POST' }),
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (tasksRes.ok) setTasks(await tasksRes.json());
      if (discRes.ok) {
        const disc = await discRes.json();
        setMissedCount(disc?.missed ?? 0);
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const levelInfo = getLevelFromXp(stats?.totalXp ?? 0);

  const handleAddTask = async () => {
    if (!newTask.title) return;
    const deadline = newTask.deadline || new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newTask, deadline }),
    });
    setShowAddTask(false);
    setNewTask({ title: '', subject: 'Matematik', priority: 'Orta', deadline: '', estimatedDuration: 30 });
    fetchData();
  };

  const handleComplete = async (taskId: string) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    fetchData();
  };

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map((i: number) => <div key={i} className="h-28 glass-card rounded-2xl" />)}
      </div>
      <div className="h-64 glass-card rounded-2xl" />
    </div>
  );

  const quotes = [
    'Başarının sırrı, her gün küçük adımlar atmaktır.',
    'Disiplin, motivasyonun bittiği yerde devreye girer.',
    'Bugün yaptığın, yarınını belirler.',
    'Zorluğa rağmen devam eden kazanır.',
    'Her soru çözümü seni hedefe bir adım yaklaştırır.',
  ];
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const quote = quotes[dayOfYear % quotes.length] ?? quotes[0];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Missed tasks warning */}
      {missedCount > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span className="text-sm text-red-400">⚠️ {missedCount} görev kaçırıldı! Disiplin puanın düştü.</span>
        </motion.div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-gray-400">Streak</span>
          </div>
          <div className="text-2xl font-black">🔥 {stats?.currentStreak ?? 0} Gün</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-gray-400">XP</span>
          </div>
          <div className="text-2xl font-black">{stats?.totalXp ?? 0}</div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-2">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 h-full rounded-full transition-all" style={{ width: `${levelInfo.progress}%` }} />
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-gray-400">Seviye</span>
          </div>
          <div className="text-2xl font-black">Lv.{levelInfo.level}</div>
          <div className="text-xs text-gray-500">{levelInfo.name}</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-gray-400">Prodüktivite</span>
          </div>
          <div className="text-2xl font-black">{Math.round(stats?.productivityScore ?? 100)}%</div>
        </motion.div>
      </div>

      {/* Tasks + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Bugünün Görevleri</h2>
            <button onClick={() => setShowAddTask(!showAddTask)} className="p-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showAddTask && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-4 p-4 bg-white/5 rounded-xl space-y-3">
              <input placeholder="Görev adı" value={newTask.title} onChange={(e: any) => setNewTask({ ...newTask, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50" />
              <div className="grid grid-cols-2 gap-2">
                <select value={newTask.subject} onChange={(e: any) => setNewTask({ ...newTask, subject: e.target.value })} className="bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50">
                  {['Matematik', 'Türkçe', 'Fizik', 'Kimya', 'Biyoloji', 'Tarih', 'Coğrafya', 'Felsefe', 'İngilizce', 'Geometri', 'Genel'].map((s: string) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={newTask.priority} onChange={(e: any) => setNewTask({ ...newTask, priority: e.target.value })} className="bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50">
                  {['Düşük', 'Orta', 'Yüksek', 'Kritik'].map((p: string) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <input type="datetime-local" value={newTask.deadline} onChange={(e: any) => setNewTask({ ...newTask, deadline: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50" />
              <button onClick={handleAddTask} className="w-full py-2 bg-orange-500 rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors">Ekle</button>
            </motion.div>
          )}

          {(tasks ?? []).length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <CheckSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Bugün için görev yok. Yeni görev ekle!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(tasks ?? []).map((task: TaskType) => (
                <motion.div key={task.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${task.completed ? 'bg-green-500/5 opacity-60' : task.missed ? 'bg-red-500/10 border border-red-500/30' : 'bg-white/5 hover:bg-white/10'}`}>
                  <button onClick={() => !task.completed && !task.missed && handleComplete(task.id)} disabled={task.completed || task.missed} className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${task.completed ? 'bg-green-500 border-green-500' : task.missed ? 'border-red-500 bg-red-500/20' : 'border-white/20 hover:border-orange-500'}`}>
                    {task.completed && <Check className="w-3 h-3" />}
                    {task.missed && <span className="text-xs text-red-400">✗</span>}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.completed ? 'line-through text-gray-500' : ''}`}>{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${SUBJECT_COLORS[task.subject] ?? '#94a3b8'}20`, color: SUBJECT_COLORS[task.subject] ?? '#94a3b8' }}>{task.subject}</span>
                      {task.missed && <span className="text-xs text-red-400 font-medium">KAÇIRILDI</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-orange-500 font-bold">+{task.xpReward} XP</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* YKS Geri Sayım */}
          <YksCountdown />

          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-bold text-gray-400 mb-4">Özet</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-gray-400">Çalışma Saati</span><span className="font-bold">{(stats?.totalStudyHours ?? 0).toFixed?.(1) ?? '0'} sa</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-400">Çözülen Soru</span><span className="font-bold">{stats?.totalQuestions ?? 0}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-400">En Uzun Streak</span><span className="font-bold">{stats?.longestStreak ?? 0} gün</span></div>
            </div>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Bot className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-bold text-gray-400">AI Koç</h3>
            </div>
            <p className="text-sm text-gray-300 mb-4">{quote}</p>
            <a href="/dashboard/ai-coach" className="text-xs text-orange-500 hover:underline flex items-center gap-1"><Lightbulb className="w-3 h-3" />AI Koç ile Konuş</a>
          </div>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4">Haftalık Özet</h2>
        <div className="h-64">
          <WeeklyChart />
        </div>
      </div>
    </div>
  );
}


