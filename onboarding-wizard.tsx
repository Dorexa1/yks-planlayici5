'use client';
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, GraduationCap, BarChart2, BookOpen, Clock, ArrowRight, ArrowLeft } from 'lucide-react';
import { SUBJECTS } from '@/lib/constants';

const steps = [
  { icon: Calendar, title: 'Ne zaman YKS\'ye gireceksin?' },
  { icon: GraduationCap, title: 'Hedef üniversite ve bölümün?' },
  { icon: BarChart2, title: 'Şu anki seviyeni belirt' },
  { icon: BookOpen, title: 'Zayıf ve güçlü konuların?' },
  { icon: Clock, title: 'Çalışma rutinin?' },
];

export default function OnboardingWizard() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    examYear: 2026, targetUniversity: '', targetDepartment: '',
    tytNet: 60, aytNet: 40, estimatedRank: 50000,
    weakSubjects: [] as string[], strongSubjects: [] as string[],
    wakeTime: '07:00', sleepTime: '23:00', dailyStudyGoal: 6, dailyQuestionGoal: 50,
  });

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  const toggleSubject = (sub: string, type: 'weak' | 'strong') => {
    setForm((prev: any) => {
      const other = type === 'weak' ? 'strongSubjects' : 'weakSubjects';
      const key = type === 'weak' ? 'weakSubjects' : 'strongSubjects';
      const list = prev[key] ?? [];
      const otherList = prev[other] ?? [];
      if (list.includes(sub)) return { ...prev, [key]: list.filter((s: string) => s !== sub) };
      return { ...prev, [key]: [...list, sub], [other]: otherList.filter((s: string) => s !== sub) };
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, onboardingDone: true }),
      });
      router.replace('/dashboard');
    } catch {
      setLoading(false);
    }
  };

  if (status !== 'authenticated') return <div className="min-h-screen bg-[#0a0a0a]" />;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px]" />
      <div className="relative w-full max-w-lg">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {steps.map((_: any, i: number) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? 'bg-orange-500' : 'bg-white/10'}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="glass-card rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6">
              {React.createElement(steps[step]?.icon ?? Calendar, { className: 'w-6 h-6 text-orange-500' })}
              <h2 className="text-xl font-bold">{steps[step]?.title}</h2>
            </div>

            {step === 0 && (
              <div className="flex gap-3">
                {[2025, 2026, 2027].map((y: number) => (
                  <button key={y} onClick={() => setForm({ ...form, examYear: y })} className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all ${form.examYear === y ? 'bg-orange-500 text-white' : 'bg-white/5 hover:bg-white/10'}`}>{y}</button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <input type="text" placeholder="Üniversite (ör: İTÜ)" value={form.targetUniversity} onChange={(e: any) => setForm({ ...form, targetUniversity: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
                <input type="text" placeholder="Bölüm (ör: Bilgisayar Mühendisliği)" value={form.targetDepartment} onChange={(e: any) => setForm({ ...form, targetDepartment: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2"><span className="text-gray-400">TYT Net</span><span className="text-orange-500 font-bold">{form.tytNet}</span></div>
                  <input type="range" min={0} max={120} value={form.tytNet} onChange={(e: any) => setForm({ ...form, tytNet: Number(e.target.value) })} className="w-full accent-orange-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2"><span className="text-gray-400">AYT Net</span><span className="text-orange-500 font-bold">{form.aytNet}</span></div>
                  <input type="range" min={0} max={80} value={form.aytNet} onChange={(e: any) => setForm({ ...form, aytNet: Number(e.target.value) })} className="w-full accent-orange-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Tahmini Sıralama</label>
                  <input type="number" value={form.estimatedRank} onChange={(e: any) => setForm({ ...form, estimatedRank: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-400 mb-2">Konulara tıklayarak zayıf (kırmızı) veya güçlü (yeşil) olarak işaretle</p>
                <div className="grid grid-cols-2 gap-2">
                  {SUBJECTS.map((sub: string) => {
                    const isWeak = (form.weakSubjects ?? []).includes(sub);
                    const isStrong = (form.strongSubjects ?? []).includes(sub);
                    return (
                      <div key={sub} className="flex gap-1">
                        <button onClick={() => toggleSubject(sub, 'weak')} className={`flex-1 py-2 rounded-l-xl text-xs font-medium transition-all ${isWeak ? 'bg-red-500/30 text-red-400 border border-red-500/50' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}>
                          {sub}
                        </button>
                        <button onClick={() => toggleSubject(sub, 'strong')} className={`px-3 py-2 rounded-r-xl text-xs transition-all ${isStrong ? 'bg-green-500/30 text-green-400 border border-green-500/50' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}>
                          {isStrong ? '✓' : '○'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500">Kırmızı = Zayıf, Yeşil = Güçlü</p>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Kalkış Saati</label>
                    <input type="time" value={form.wakeTime} onChange={(e: any) => setForm({ ...form, wakeTime: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Uyku Saati</label>
                    <input type="time" value={form.sleepTime} onChange={(e: any) => setForm({ ...form, sleepTime: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-orange-500/50" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2"><span className="text-gray-400">Günlük Çalışma (saat)</span><span className="text-orange-500 font-bold">{form.dailyStudyGoal}</span></div>
                  <input type="range" min={1} max={16} value={form.dailyStudyGoal} onChange={(e: any) => setForm({ ...form, dailyStudyGoal: Number(e.target.value) })} className="w-full accent-orange-500" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2"><span className="text-gray-400">Günlük Soru Hedefi</span><span className="text-orange-500 font-bold">{form.dailyQuestionGoal}</span></div>
                  <input type="range" min={10} max={200} step={5} value={form.dailyQuestionGoal} onChange={(e: any) => setForm({ ...form, dailyQuestionGoal: Number(e.target.value) })} className="w-full accent-orange-500" />
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <button onClick={() => setStep(step - 1)} className="px-6 py-3 bg-white/5 rounded-xl font-medium hover:bg-white/10 transition-all flex items-center gap-2"><ArrowLeft className="w-4 h-4" />Geri</button>
              )}
              {step < 4 ? (
                <button onClick={() => setStep(step + 1)} className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all flex items-center justify-center gap-2">İleri<ArrowRight className="w-4 h-4" /></button>
              ) : (
                <button onClick={handleSave} disabled={loading} className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? 'Kaydediliyor...' : 'Başla!'}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
