'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Brain, Shield, Timer, Trophy, BarChart2, CheckSquare,
  ChevronDown, Star, Zap, ArrowRight, Flame
} from 'lucide-react';
import { YKS_DATE } from '@/lib/constants';

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const calc = () => {
      const now = new Date().getTime();
      const diff = YKS_DATE.getTime() - now;
      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      };
    };
    setTimeLeft(calc());
    const t = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(t);
  }, []);
  return timeLeft;
}

const features = [
  { icon: Brain, title: 'AI Koç', desc: 'Sürekli seni analiz eden, gerçek zamanlı öneri veren yapay zeka' },
  { icon: Shield, title: 'Disiplin Motoru', desc: 'Kaçırılan görevler otomatik cezalandırılır, yarın telafi edilir' },
  { icon: Timer, title: 'Pomodoro Timer', desc: 'Focus modu ile dikkat dağıtıcısız çalışma' },
  { icon: Zap, title: 'XP & Seviye Sistemi', desc: 'Her çalışma seni bir adım ileriye taşır' },
  { icon: BarChart2, title: 'Detaylı İstatistikler', desc: 'Hangi günler, hangi saatler daha verimli?' },
  { icon: CheckSquare, title: 'Görev Takibi', desc: 'Tüm ödevlerini, konularını ve hedeflerini yönet' },
];

const testimonials = [
  { name: 'Zeynep K.', text: 'ASCEND sayesinde günde 8 saat çalışmayı alışkanlık haline getirdim. Streak kaybetmemek için her gün çalışıyorum!', rank: 'Tıp Fakültesi hedefliyor' },
  { name: 'Ahmet Y.', text: 'Disiplin motoru harika. Kaçırdığım görevlerin XP düşürmesi beni motive ediyor. Artık ertelemiyorum.', rank: 'Bilgisayar Mühendisliği hedefliyor' },
  { name: 'Elif S.', text: 'AI Koç gerçekten fayda sağlıyor. Zayıf konularımı söylüyor ve program öneriyor. Tam bir koç!', rank: 'Hukuk Fakültesi hedefliyor' },
];

const faqs = [
  { q: 'ASCEND ücretli mi?', a: 'Hayır! ASCEND, YKS öğrencileri için tamamen ücretsizdir.' },
  { q: 'Verilerim güvende mi?', a: 'Evet. Tüm verileriniz şifreli olarak saklanır ve sadece sizin erişiminize açıktır.' },
  { q: 'AI Koç nasıl çalışıyor?', a: 'Çalışma verilerinizi analiz ederek size özel öneriler sunar. Zayıf konularınızı, çalışma alışkanlıklarınızı bilir.' },
  { q: 'Hangi cihazlarda çalışır?', a: 'Bilgisayar, tablet ve telefonda sorunsuz çalışır. Tamamen responsive bir tasarım.' },
  { q: 'Disiplin motoru nedir?', a: 'Belirlediğiniz görevleri kaçırırsanız XP cezası alırsınız. Bu sizi disiplinli tutmak için tasarlandı.' },
];

export default function LandingPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const countdown = useCountdown();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard');
  }, [status, router]);

  if (status === 'loading') return <div className="min-h-screen bg-[#0a0a0a]" />;
  if (status === 'authenticated') return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      {/* Header */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center font-bold text-sm">A</div>
            <span className="text-xl font-bold gradient-orange">ASCEND</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors">Giriş Yap</Link>
            <Link href="/register" className="px-5 py-2 text-sm bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20">Ücretsiz Başla</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-orange-600/10 rounded-full blur-[100px]" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <h1 className="text-5xl sm:text-7xl font-black mb-6 leading-tight">
              <span className="gradient-orange">Disiplin</span>, Motivasyonu Yener.
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
              YKS&apos;ye hazırlanırken seni disiplinli tutan, AI destekli çalışma sistemi.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/register" className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl font-bold text-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2">
              Ücretsiz Başla <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="px-8 py-4 glass-card rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              Nasıl Çalışır? <ChevronDown className="w-5 h-5" />
            </a>
          </motion.div>

          {/* YKS Countdown */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="inline-flex glass-card rounded-3xl p-6 sm:p-8 gap-6 sm:gap-10">
            {[{v: countdown.days, l: 'Gün'}, {v: countdown.hours, l: 'Saat'}, {v: countdown.minutes, l: 'Dakika'}, {v: countdown.seconds, l: 'Saniye'}].map((item: any, i: number) => (
              <div key={i} className="text-center">
                <div className="text-3xl sm:text-5xl font-black glow-orange text-orange-500">{String(item.v).padStart(2, '0')}</div>
                <div className="text-xs sm:text-sm text-gray-500 mt-1">{item.l}</div>
              </div>
            ))}
          </motion.div>
          <p className="text-sm text-gray-500 mt-4">YKS 2026&apos;ya kalan süre</p>
        </div>

        {/* Floating Cards */}
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }} className="absolute top-1/3 right-[10%] hidden lg:block glass-card rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2"><Flame className="w-5 h-5 text-orange-500" /><span className="font-bold">12 Gün Streak</span></div>
        </motion.div>
        <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute bottom-1/3 left-[8%] hidden lg:block glass-card rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-500" /><span className="font-bold">Level 23</span></div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-3xl sm:text-4xl font-bold text-center mb-4">Neden <span className="gradient-orange">ASCEND</span>?</motion.h2>
          <p className="text-gray-400 text-center mb-16 max-w-lg mx-auto">YKS hazırlığında ihtiyacın olan her şey, tek bir platformda.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f: any, i: number) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300 group cursor-default">
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center mb-4 group-hover:bg-orange-500/20 transition-colors">
                  <f.icon className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16">Öğrenci <span className="gradient-orange">Görüşleri</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t: any, i: number) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="glass-card rounded-2xl p-6">
                <div className="flex gap-1 mb-4">{[1,2,3,4,5].map((s: number) => <Star key={s} className="w-4 h-4 fill-orange-500 text-orange-500" />)}</div>
                <p className="text-gray-300 text-sm mb-4 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                <div className="border-t border-white/5 pt-4">
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.rank}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tamamen <span className="gradient-orange">Ücretsiz</span></h2>
          <p className="text-gray-400 mb-10">YKS öğrencileri için tüm özellikler ücretsiz.</p>
          <div className="glass-card rounded-3xl p-8 animate-pulse-glow">
            <div className="text-5xl font-black mb-2">₺0</div>
            <div className="text-gray-500 mb-6">Sonsuza kadar ücretsiz</div>
            <ul className="text-left space-y-3 mb-8">
              {['AI Koç — Sınırsız', 'Disiplin Motoru', 'Pomodoro Timer', 'Detaylı İstatistikler', 'Başarım Sistemi', 'Görev Yönetimi'].map((f: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-sm text-gray-300"><CheckSquare className="w-4 h-4 text-orange-500 flex-shrink-0" />{f}</li>
              ))}
            </ul>
            <Link href="/register" className="block w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all">Ücretsiz Başla</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16">Sık Sorulan <span className="gradient-orange">Sorular</span></h2>
          <div className="space-y-3">
            {faqs.map((faq: any, i: number) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left font-medium hover:bg-white/5 transition-colors">
                  {faq.q}
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-sm text-gray-400 leading-relaxed">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center font-bold text-xs">A</div>
            <span className="font-bold gradient-orange">ASCEND</span>
          </div>
          <p className="text-xs text-gray-500">© 2026 ASCEND. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
