'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import {
  ArrowRight, Wallet, TrendingUp, Target, Sparkles, ShieldCheck,
  Users, FileText, Calendar, BarChart3, Zap, Lock, Globe,
  CheckCircle2, Star, ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeroMockup } from '@/components/landing/hero-mockup';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export default function LandingPage() {
  const t = useTranslations('landing');
  const locale = useLocale();

  return (
    <div className="relative min-h-screen flex flex-col bg-background overflow-hidden">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 right-0 h-[600px] w-[600px] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute top-1/2 -left-40 h-[500px] w-[500px] rounded-full bg-info/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-accent/10 blur-3xl" />
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-xl"
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href={`/${locale}`} className="flex items-center gap-2 font-semibold">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.1 }}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-bold shadow-lg shadow-primary/30"
            >
              HP
            </motion.div>
            <span className="text-lg">HisobPro</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Imkoniyatlar</Link>
            <Link href={`/${locale}/pricing`} className="text-muted-foreground hover:text-foreground transition-colors">Tariflar</Link>
            <Link href="#faq" className="text-muted-foreground hover:text-foreground transition-colors">FAQ</Link>
          </nav>
          <div className="flex gap-2">
            <Button variant="ghost" asChild>
              <Link href={`/${locale}/dashboard`}>{t('viewDemo')}</Link>
            </Button>
            <Button asChild className="shadow-lg shadow-primary/20">
              <Link href={`/${locale}/dashboard`}>{t('startFree')}</Link>
            </Button>
          </div>
        </div>
      </motion.header>

      <main className="flex-1">
        {/* HERO */}
        <section className="container mx-auto max-w-6xl px-4 pt-16 md:pt-24 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border bg-card/80 backdrop-blur px-4 py-1.5 text-xs text-muted-foreground mb-6 shadow-sm"
          >
            <div className="flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-income animate-pulse" />
              <span className="font-medium text-foreground">Yangi</span>
            </div>
            <span className="text-border">·</span>
            <Sparkles className="h-3 w-3 text-primary" />
            <span>UZ / RU / EN · 3 til · 3 tema</span>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.05]"
          >
            {t('heroTitle')}
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
          >
            {t('heroSubtitle')}
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center mb-4"
          >
            <Button size="lg" asChild className="shadow-xl shadow-primary/25">
              <Link href={`/${locale}/dashboard`}>
                {t('startFree')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={`/${locale}/dashboard`}>{t('viewDemo')}</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-6 text-xs text-muted-foreground"
          >
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-income" /> Bepul boshlash</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-income" /> Karta yo'q</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-income" /> Mahalliy saqlash</div>
          </motion.div>

          <HeroMockup />
        </section>

        {/* FEATURES */}
        <section id="features" className="container mx-auto max-w-6xl px-4 py-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <Badge variant="outline" className="mb-4">IMKONIYATLAR</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Biznesingiz uchun to'liq moliyaviy arsenal
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Har bir so\'m nazorat ostida. Hisoblar, tranzaksiyalar, qarzdorlik, budjet — barchasi yagona joyda.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {[
              { icon: Wallet, title: 'Hisoblar boshqaruvi', desc: "Naqd, bank, karta, hamyon — barcha hisoblar bir joyda. Real vaqtda balans.", color: 'text-primary bg-primary/10' },
              { icon: TrendingUp, title: 'Daromad va xarajat', desc: "Har bir operatsiyani kategoriya bilan kuzatib boring. Chek va izohlar qo'shing.", color: 'text-income bg-income/10' },
              { icon: Target, title: 'Budjet rejalashtirish', desc: "Oylik, choraklik limitlar. Limitga yaqinlashganda ogohlantirish.", color: 'text-warning bg-warning/10' },
              { icon: Users, title: 'Debitorlar', desc: "Kim qancha qarzdor? Qisman to'lovlar, muddati o'tganlar — barchasi aniq.", color: 'text-info bg-info/10' },
              { icon: FileText, title: 'Hisobotlar', desc: "PDF, Excel, CSV formatlarida. Har bir tranzaksiya, hisob, qarzdorlik.", color: 'text-primary bg-primary/10' },
              { icon: BarChart3, title: 'Statistika', desc: "Daromad/xarajat dinamikasi. Oylik, choraklik, yillik tahlil.", color: 'text-accent bg-accent/10' },
              { icon: Calendar, title: 'Kalendar', desc: "To'lov muddatlari, tranzaksiyalar, qarzdorlik — vizual ko'rinishda.", color: 'text-info bg-info/10' },
              { icon: Zap, title: 'Tezkor kiritish', desc: "2 ta bosish bilan tranzaksiya. Klaviatura orqali tez boshqarish.", color: 'text-warning bg-warning/10' },
              { icon: Globe, title: '3 tilda', desc: "O'zbek, Rus, Ingliz tillarida. Bir bosish bilan o'zgartirish.", color: 'text-primary bg-primary/10' },
            ].map((f, i) => (
              <motion.div key={f.title} variants={fadeUp}>
                <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
                  <CardContent className="p-6">
                    <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg ${f.color}`}>
                      <f.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* HOW IT WORKS */}
        <section className="container mx-auto max-w-5xl px-4 py-24 border-t">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <Badge variant="outline" className="mb-4">QANDAY ISHLAYDI</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">3 qadamda boshlash</h2>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              { n: '01', title: 'Ish maydonini yarating', desc: "Biznes nomi, valyuta, hisoblaringizni kiriting. 2 daqiqada tayyor." },
              { n: '02', title: "Tranzaksiyalarni qayd eting", desc: "Daromad, xarajat, o'tkazma, qarzdorlik. Har bir operatsiya aniq." },
              { n: '03', title: "Hisobotlarni yuklab oling", desc: "PDF, Excel, CSV. Rahbariyatga yoki buxgalterga yuboring." },
            ].map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, ease: EASE_OUT }}
                className="relative"
              >
                <div className="text-5xl font-bold text-primary/20 mb-2">{step.n}</div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECURITY */}
        <section className="container mx-auto max-w-5xl px-4 py-24 border-t">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <Card className="bg-gradient-to-br from-primary/5 via-card to-info/5 border-primary/20">
              <CardContent className="p-12 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground mb-6 shadow-xl shadow-primary/30">
                  <Lock className="h-7 w-7" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-3">Ma'lumotlaringiz sizning brauzeringizda</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
                  HisobPro hech qanday serverga ma'lumot yubormaydi. Barcha moliyaviy yozuvlar IndexedDB'da mahalliy saqlanadi.
                  API kalitlari, karta raqamlari yoki bank parollari talab qilinmaydi.
                </p>
                <div className="flex flex-wrap justify-center gap-4 text-sm">
                  {['IndexedDB', 'LocalStorage', 'Browser-only', 'Open source'].map((tag) => (
                    <Badge key={tag} variant="outline" className="bg-card">
                      <ShieldCheck className="h-3 w-3 mr-1" /> {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* FAQ */}
        <section id="faq" className="container mx-auto max-w-3xl px-4 py-24 border-t">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-12"
          >
            <Badge variant="outline" className="mb-4">SAVOLLAR</Badge>
            <h2 className="text-3xl md:text-4xl font-bold">Ko'p so'raladigan savollar</h2>
          </motion.div>

          <div className="space-y-3">
            {[
              { q: "HisobPro bepulmi?", a: "Ha, asosiy funksiyalar to'liq bepul. 1 ish maydoni, cheksiz tranzaksiya, PDF/Excel hisobotlar. Karta talab qilinmaydi." },
              { q: "Internet kerakmi?", a: "Yo'q. Bir marta yuklab olgandan keyin barcha ma'lumotlar brauzerda ishlaydi. Internet faqat dastlabki yuklash uchun kerak." },
              { q: "Ma'lumotlarim xavfsizmi?", a: "Barcha ma'lumotlar faqat sizning brauzeringizda (IndexedDB) saqlanadi. Serverga hech narsa yuborilmaydi. Brauzeringizni tozalash ma'lumotlarni o'chirishi mumkin — muntazam zaxira oling." },
              { q: "Bank bilan bog'lanadimi?", a: "Yo'q. HisobPro mustaqil vositadir. Bank hisoblaringizni qo'lda kiritasiz. Kelajakda rasmiy integratsiya qo'shiladi." },
              { q: "Boshqa qurilmada ishlaydimi?", a: "Har bir qurilma o'z ma'lumotlariga ega. Sinxronizatsiya hozircha yo'q. Zaxira nusxani JSON orqali ko'chirish mumkin." },
              { q: "Buxgalterim bilan ishlata olamanmi?", a: "Ha. PDF va Excel hisobotlarini buxgalteringizga yuborishingiz mumkin. Ular ma'lumotni to'liq ko'radi." },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <details className="group rounded-lg border bg-card p-4 cursor-pointer">
                  <summary className="flex items-center justify-between font-medium">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
                </details>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto max-w-4xl px-4 py-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-accent p-12 text-center text-primary-foreground shadow-2xl shadow-primary/30"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="relative">
              <Star className="h-10 w-10 mx-auto mb-4 opacity-90" />
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Bugun boshlang</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
                HisobPro bilan har bir so\'m nazorat ostida. 2 daqiqada ish maydoningizni yarating.
              </p>
              <Button size="lg" variant="secondary" asChild className="shadow-xl">
                <Link href={`/${locale}/dashboard`}>
                  {t('startFree')} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="container mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 font-semibold mb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
                  HP
                </div>
                HisobPro
              </div>
              <p className="text-sm text-muted-foreground">Har bir so\'m nazorat ostida.</p>
            </div>
            <div>
              <div className="font-medium mb-3 text-sm">Mahsulot</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href={`/${locale}/dashboard`} className="hover:text-foreground">Dashboard</Link></li>
                <li><Link href={`/${locale}/pricing`} className="hover:text-foreground">Tariflar</Link></li>
                <li><Link href={`/${locale}/help`} className="hover:text-foreground">Yordam</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-medium mb-3 text-sm">Huquqiy</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><span>Maxfiylik</span></li>
                <li><span>Shartlar</span></li>
              </ul>
            </div>
            <div>
              <div className="font-medium mb-3 text-sm">Aloqa</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>support@hisobpro.app</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <span>© 2025 HisobPro. Barcha huquqlar himoyalangan.</span>
            <span>Startup Factory · 013/040</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
