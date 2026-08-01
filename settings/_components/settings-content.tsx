'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Clock, Bell, Save, Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { SUBJECTS } from '@/lib/constants';

export default function SettingsContent() {
  const { data: session } = useSession() || {};
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) setProfile(await res.json());
      } catch {}
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  };

  const tabs = [
    { key: 'profile', label: 'Profil', icon: User },
    { key: 'study', label: 'Çalışma', icon: Clock },
  ];

  if (loading) return <div className="h-64 glass-card rounded-2xl animate-pulse" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Ayarlar</h1><p className="text-sm text-gray-400">Profil ve çalışma ayarlarını yönet</p></div>

      <div className="flex gap-2">
        {tabs.map((t: any) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${tab === t.key ? 'bg-orange-500/20 text-orange-500' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-6">
        {tab === 'profile' && profile && (
          <div className="space-y-4">
            <div><label className="text-xs text-gray-400 mb-1 block">Sınav Yılı</label>
              <select value={profile.examYear ?? 2026} onChange={(e: any) => setProfile({ ...profile, examYear: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50">
                {[2025, 2026, 2027].map((y: number) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div><label className="text-xs text-gray-400 mb-1 block">Hedef Üniversite</label>
              <input value={profile.targetUniversity ?? ''} onChange={(e: any) => setProfile({ ...profile, targetUniversity: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
            </div>
            <div><label className="text-xs text-gray-400 mb-1 block">Hedef Bölüm</label>
              <input value={profile.targetDepartment ?? ''} onChange={(e: any) => setProfile({ ...profile, targetDepartment: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 mb-1 block">TYT Net</label>
                <input type="number" min={0} max={120} value={profile.tytNet ?? 0} onChange={(e: any) => setProfile({ ...profile, tytNet: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
              </div>
              <div><label className="text-xs text-gray-400 mb-1 block">AYT Net</label>
                <input type="number" min={0} max={80} value={profile.aytNet ?? 0} onChange={(e: any) => setProfile({ ...profile, aytNet: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
              </div>
            </div>
          </div>
        )}

        {tab === 'study' && profile && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 mb-1 block">Kalkış Saati</label>
                <input type="time" value={profile.wakeTime ?? '07:00'} onChange={(e: any) => setProfile({ ...profile, wakeTime: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
              </div>
              <div><label className="text-xs text-gray-400 mb-1 block">Uyku Saati</label>
                <input type="time" value={profile.sleepTime ?? '23:00'} onChange={(e: any) => setProfile({ ...profile, sleepTime: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span className="text-gray-400">Günlük Çalışma Hedefi (saat)</span><span className="text-orange-500 font-bold">{profile.dailyStudyGoal ?? 6}</span></div>
              <input type="range" min={1} max={16} value={profile.dailyStudyGoal ?? 6} onChange={(e: any) => setProfile({ ...profile, dailyStudyGoal: Number(e.target.value) })} className="w-full accent-orange-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span className="text-gray-400">Günlük Soru Hedefi</span><span className="text-orange-500 font-bold">{profile.dailyQuestionGoal ?? 50}</span></div>
              <input type="range" min={10} max={200} step={5} value={profile.dailyQuestionGoal ?? 50} onChange={(e: any) => setProfile({ ...profile, dailyQuestionGoal: Number(e.target.value) })} className="w-full accent-orange-500" />
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-bold text-sm hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
          {saved && <span className="text-sm text-green-400">Kaydedildi!</span>}
        </div>
      </div>
    </div>
  );
}
