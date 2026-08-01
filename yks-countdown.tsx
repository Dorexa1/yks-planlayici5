'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

// YKS 2027 tarihleri (yaklaşık - Haziran 2. haftası)
const TYT_DATE = new Date('2027-06-13T10:15:00');
const AYT_DATE = new Date('2027-06-14T10:15:00');

function getCountdown(targetDate: Date) {
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds, passed: false };
}

export default function YksCountdown() {
  const [tyt, setTyt] = useState(getCountdown(TYT_DATE));
  const [ayt, setAyt] = useState(getCountdown(AYT_DATE));

  useEffect(() => {
    const interval = setInterval(() => {
      setTyt(getCountdown(TYT_DATE));
      setAyt(getCountdown(AYT_DATE));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const Box = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="bg-orange-500/20 border border-orange-500/30 rounded-xl px-3 py-2 min-w-[52px] text-center">
        <span className="text-xl font-black text-orange-400 tabular-nums">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="text-[10px] text-gray-500 mt-1">{label}</span>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-orange-500" />
        <h3 className="text-sm font-bold text-gray-400">YKS Geri Sayım</h3>
      </div>

      <div className="space-y-4">
        {/* TYT */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white/80">📝 TYT</span>
            <span className="text-[10px] text-gray-500">13 Haziran 2027</span>
          </div>
          {tyt.passed ? (
            <p className="text-xs text-green-400 font-bold">✅ Tamamlandı!</p>
          ) : (
            <div className="flex items-center gap-2">
              <Box value={tyt.days} label="Gün" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={tyt.hours} label="Saat" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={tyt.minutes} label="Dak" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={tyt.seconds} label="Sn" />
            </div>
          )}
        </div>

        <div className="border-t border-white/5" />

        {/* AYT */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white/80">📚 AYT</span>
            <span className="text-[10px] text-gray-500">14 Haziran 2027</span>
          </div>
          {ayt.passed ? (
            <p className="text-xs text-green-400 font-bold">✅ Tamamlandı!</p>
          ) : (
            <div className="flex items-center gap-2">
              <Box value={ayt.days} label="Gün" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={ayt.hours} label="Saat" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={ayt.minutes} label="Dak" />
              <span className="text-orange-500 font-black mb-3">:</span>
              <Box value={ayt.seconds} label="Sn" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
