'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, BookOpen } from 'lucide-react';
import { SUBJECTS, SUBJECT_COLORS } from '@/lib/constants';
import type { QuestionSessionType } from '@/lib/types';
import dynamic from 'next/dynamic';

const AccuracyChart = dynamic(() => import('./accuracy-chart'), { ssr: false });

export default function QuestionsContent() {
  const [sessions, setSessions] = useState<QuestionSessionType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: 'Matematik', topic: '', total: 0, correct: 0, wrong: 0, blank: 0, notes: '' });

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/questions');
      if (res.ok) setSessions(await res.json());
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const handleSubmit = async () => {
    if (form.total <= 0) return;
    await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    setForm({ subject: 'Matematik', topic: '', total: 0, correct: 0, wrong: 0, blank: 0, notes: '' });
    fetchSessions();
  };

  const totalSolved = (sessions ?? []).reduce((s: number, q: QuestionSessionType) => s + (q?.total ?? 0), 0);
  const totalCorrect = (sessions ?? []).reduce((s: number, q: QuestionSessionType) => s + (q?.correct ?? 0), 0);
  const accuracy = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

  const subjectStats = SUBJECTS.map((sub: string) => {
    const subSessions = (sessions ?? []).filter((s: QuestionSessionType) => s?.subject === sub);
    const total = subSessions.reduce((s: number, q: QuestionSessionType) => s + (q?.total ?? 0), 0);
    const correct = subSessions.reduce((s: number, q: QuestionSessionType) => s + (q?.correct ?? 0), 0);
    return { subject: sub, total, correct, accuracy: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }).filter((s: any) => s.total > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Soru Takibi</h1><p className="text-sm text-gray-400">Çözdüğün soruları kaydet ve analiz et</p></div>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-medium text-sm flex items-center gap-2 hover:from-orange-600 hover:to-orange-700"><Plus className="w-4 h-4" />Soru Ekle</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 text-center"><p className="text-2xl font-bold text-orange-500">{totalSolved}</p><p className="text-xs text-gray-400">Toplam Çözülen</p></div>
        <div className="glass-card rounded-2xl p-4 text-center"><p className="text-2xl font-bold text-green-500">{accuracy}%</p><p className="text-xs text-gray-400">Doğruluk</p></div>
        <div className="glass-card rounded-2xl p-4 text-center"><p className="text-2xl font-bold">{(sessions ?? []).length}</p><p className="text-xs text-gray-400">Oturum</p></div>
      </div>

      {/* Subject breakdown */}
      {subjectStats.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-bold text-gray-400 mb-4">Konu Başına</h2>
          <div className="space-y-3">
            {subjectStats.map((s: any) => (
              <div key={s.subject} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[s.subject] ?? '#94a3b8' }} />
                <span className="text-sm flex-1">{s.subject}</span>
                <span className="text-xs text-gray-400">{s.total} soru</span>
                <span className="text-xs font-bold" style={{ color: SUBJECT_COLORS[s.subject] ?? '#94a3b8' }}>{s.accuracy}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      {(sessions ?? []).length > 1 && (
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-bold text-gray-400 mb-4">Doğruluk Trendi</h2>
          <div className="h-48"><AccuracyChart sessions={sessions} /></div>
        </div>
      )}

      {/* History */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-sm font-bold text-gray-400 mb-4">Geçmiş</h2>
        {(sessions ?? []).length === 0 ? (
          <div className="text-center py-10 text-gray-500"><BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" /><p className="text-sm">Henüz soru kaydı yok.</p></div>
        ) : (
          <div className="space-y-2">
            {(sessions ?? []).slice(0, 20).map((s: QuestionSessionType) => (
              <div key={s.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[s.subject] ?? '#94a3b8' }} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{s.subject}{s.topic ? ` - ${s.topic}` : ''}</p>
                  <p className="text-xs text-gray-500">{new Date(s.date).toLocaleDateString('tr-TR')}</p>
                </div>
                <div className="text-right text-xs">
                  <span className="text-green-400">{s.correct}D</span> / <span className="text-red-400">{s.wrong}Y</span> / <span className="text-gray-400">{s.blank}B</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e: any) => e.stopPropagation()} className="glass-card rounded-3xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">Soru Oturumu Ekle</h2>
                <button onClick={() => setShowForm(false)} className="p-1 hover:bg-white/10 rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <select value={form.subject} onChange={(e: any) => setForm({ ...form, subject: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50">
                  {SUBJECTS.map((s: string) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input placeholder="Konu (ör: Limit-Türev)" value={form.topic} onChange={(e: any) => setForm({ ...form, topic: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-xs text-gray-400 mb-1 block">Toplam</label><input type="number" min={0} value={form.total} onChange={(e: any) => { const v = Number(e.target.value); setForm({ ...form, total: v, blank: Math.max(0, v - form.correct - form.wrong) }); }} className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50" /></div>
                  <div><label className="text-xs text-gray-400 mb-1 block">Doğru</label><input type="number" min={0} value={form.correct} onChange={(e: any) => { const v = Number(e.target.value); setForm({ ...form, correct: v, blank: Math.max(0, form.total - v - form.wrong) }); }} className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50" /></div>
                  <div><label className="text-xs text-gray-400 mb-1 block">Yanlış</label><input type="number" min={0} value={form.wrong} onChange={(e: any) => { const v = Number(e.target.value); setForm({ ...form, wrong: v, blank: Math.max(0, form.total - form.correct - v) }); }} className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-orange-500/50" /></div>
                  <div><label className="text-xs text-gray-400 mb-1 block">Boş</label><input type="number" min={0} value={form.blank} readOnly className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm opacity-60" /></div>
                </div>
                <textarea placeholder="Notlar" value={form.notes} onChange={(e: any) => setForm({ ...form, notes: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50 h-16 resize-none" />
                <button onClick={handleSubmit} className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-bold hover:from-orange-600 hover:to-orange-700">Kaydet</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
