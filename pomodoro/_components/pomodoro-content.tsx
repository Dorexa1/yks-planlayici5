'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Brain, Maximize, X, Settings } from 'lucide-react';

type Mode = 'work' | 'shortBreak' | 'longBreak';

export default function PomodoroContent() {
  const [settings, setSettings] = useState({ work: 25, shortBreak: 5, longBreak: 15, longBreakAfter: 4 });
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalTime = mode === 'work' ? settings.work * 60 : mode === 'shortBreak' ? settings.shortBreak * 60 : settings.longBreak * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev: number) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerEnd();
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, timeLeft]);

  const handleTimerEnd = async () => {
    setIsRunning(false);
    if (mode === 'work') {
      const newCount = sessionsCompleted + 1;
      setSessionsCompleted(newCount);
      try {
        await fetch('/api/pomodoro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duration: settings.work, completed: true }),
        });
      } catch {}
      if (newCount % settings.longBreakAfter === 0) {
        setMode('longBreak');
        setTimeLeft(settings.longBreak * 60);
      } else {
        setMode('shortBreak');
        setTimeLeft(settings.shortBreak * 60);
      }
    } else {
      setMode('work');
      setTimeLeft(settings.work * 60);
    }
    try { if (typeof Notification !== 'undefined' && Notification?.permission === 'granted') new Notification('ASCEND Pomodoro', { body: mode === 'work' ? 'Mola zamanı! İyi çalıştın.' : 'Çalışma zamanı! Haydi devam.' }); } catch {}
  };

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'work' ? settings.work * 60 : mode === 'shortBreak' ? settings.shortBreak * 60 : settings.longBreak * 60);
  };

  const switchMode = (m: Mode) => {
    setIsRunning(false);
    setMode(m);
    setTimeLeft(m === 'work' ? settings.work * 60 : m === 'shortBreak' ? settings.shortBreak * 60 : settings.longBreak * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setFocusMode(false); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    try { if (typeof Notification !== 'undefined' && Notification?.permission === 'default') Notification?.requestPermission?.(); } catch {}
  }, []);

  const timerDisplay = (
    <div className="relative">
      <svg className="w-64 h-64 sm:w-80 sm:h-80 -rotate-90" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle cx="100" cy="100" r="90" fill="none" stroke={mode === 'work' ? '#f97316' : '#22c55e'} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 90}`} strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`} className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-6xl sm:text-7xl font-black tabular-nums" style={{ color: mode === 'work' ? '#f97316' : '#22c55e' }}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
        <span className="text-sm text-gray-400 mt-2">{mode === 'work' ? 'Çalışma' : mode === 'shortBreak' ? 'Kısa Mola' : 'Uzun Mola'}</span>
      </div>
    </div>
  );

  // Focus Mode
  if (focusMode) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center">
        <button onClick={() => setFocusMode(false)} className="absolute top-6 right-6 p-2 rounded-xl hover:bg-white/10 text-gray-500"><X className="w-6 h-6" /></button>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-gradient-radial from-orange-500/10 to-transparent animate-pulse" style={{ animationDuration: '4s' }} />
        </div>
        <div className="relative z-10">
          {timerDisplay}
          <div className="flex gap-4 mt-8 justify-center">
            <button onClick={() => setIsRunning(!isRunning)} className="p-4 rounded-2xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-500 transition-all">
              {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>
            <button onClick={reset} className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all">
              <RotateCcw className="w-6 h-6 text-gray-400" />
            </button>
          </div>
        </div>
        <p className="absolute bottom-6 text-xs text-gray-600">ESC tuşuna basıp çıkabilirsin</p>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Pomodoro Timer</h1>
        <p className="text-sm text-gray-400">Odaklı çalışma için</p>
      </div>

      {/* Mode Tabs */}
      <div className="flex gap-2 justify-center">
        {[
          { key: 'work' as Mode, label: 'Çalışma', icon: Brain },
          { key: 'shortBreak' as Mode, label: 'Kısa Mola', icon: Coffee },
          { key: 'longBreak' as Mode, label: 'Uzun Mola', icon: Coffee },
        ].map((m: any) => (
          <button key={m.key} onClick={() => switchMode(m.key)} className={`px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${mode === m.key ? 'bg-orange-500/20 text-orange-500' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            <m.icon className="w-4 h-4" />{m.label}
          </button>
        ))}
      </div>

      {/* Timer */}
      <div className="flex flex-col items-center">
        {timerDisplay}
        <div className="flex gap-4 mt-8">
          <button onClick={() => setIsRunning(!isRunning)} className="px-8 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 font-bold flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20">
            {isRunning ? <><Pause className="w-5 h-5" />Duraklat</> : <><Play className="w-5 h-5" />Başlat</>}
          </button>
          <button onClick={reset} className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-all"><RotateCcw className="w-5 h-5 text-gray-400" /></button>
          <button onClick={() => setFocusMode(true)} className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-all"><Maximize className="w-5 h-5 text-gray-400" /></button>
          <button onClick={() => setShowSettings(!showSettings)} className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-all"><Settings className="w-5 h-5 text-gray-400" /></button>
        </div>
      </div>

      {/* Sessions Counter */}
      <div className="text-center glass-card rounded-2xl p-4">
        <span className="text-sm text-gray-400">Bugün </span>
        <span className="text-lg font-bold text-orange-500">{sessionsCompleted}</span>
        <span className="text-sm text-gray-400"> pomodoro tamamlandı</span>
      </div>

      {/* Settings */}
      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-sm">Ayarlar</h3>
            {[
              { key: 'work', label: 'Çalışma (dk)', min: 5, max: 60 },
              { key: 'shortBreak', label: 'Kısa Mola (dk)', min: 1, max: 30 },
              { key: 'longBreak', label: 'Uzun Mola (dk)', min: 5, max: 60 },
            ].map((s: any) => (
              <div key={s.key}>
                <div className="flex justify-between text-sm mb-1"><span className="text-gray-400">{s.label}</span><span className="text-orange-500 font-bold">{(settings as any)[s.key]}</span></div>
                <input type="range" min={s.min} max={s.max} value={(settings as any)[s.key]} onChange={(e: any) => { const v = Number(e.target.value); setSettings((prev: any) => ({ ...prev, [s.key]: v })); if (!isRunning) setTimeLeft(s.key === mode ? v * 60 : timeLeft); }} className="w-full accent-orange-500" />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
