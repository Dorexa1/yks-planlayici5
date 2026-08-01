'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Trophy } from 'lucide-react';
import { ACHIEVEMENTS_LIST } from '@/lib/constants';

export default function AchievementsContent() {
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const res = await fetch('/api/achievements');
        if (res.ok) {
          const data = await res.json();
          setUnlocked((data ?? []).map((a: any) => a?.achievementKey ?? ''));
        }
      } catch {}
      setLoading(false);
    };
    fetchAchievements();
  }, []);

  const categories = [...new Set(ACHIEVEMENTS_LIST.map((a: any) => a.category))];
  const unlockedCount = (unlocked ?? []).length;

  if (loading) return <div className="space-y-4 animate-pulse">{[1,2,3].map((i: number) => <div key={i} className="h-24 glass-card rounded-2xl" />)}</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Başarımlar</h1><p className="text-sm text-gray-400">Disiplinin ödülleri</p></div>
        <div className="glass-card rounded-2xl px-4 py-2 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-bold">{unlockedCount}/{ACHIEVEMENTS_LIST.length}</span>
        </div>
      </div>

      {categories.map((cat: string) => (
        <div key={cat}>
          <h2 className="text-sm font-bold text-gray-400 mb-3">{cat}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ACHIEVEMENTS_LIST.filter((a: any) => a.category === cat).map((achievement: any, i: number) => {
              const isUnlocked = (unlocked ?? []).includes(achievement.key);
              return (
                <motion.div key={achievement.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`rounded-2xl p-4 transition-all ${isUnlocked ? 'glass-card border-orange-500/30 shadow-lg shadow-orange-500/10' : 'bg-white/[0.02] border border-white/5 opacity-60'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`text-2xl ${isUnlocked ? '' : 'grayscale opacity-30'}`}>{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm">{achievement.title}</h3>
                        {!isUnlocked && <Lock className="w-3 h-3 text-gray-600" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{achievement.description}</p>
                      <p className="text-xs text-orange-500 font-bold mt-1">+{achievement.xp} XP</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
