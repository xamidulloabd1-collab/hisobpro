'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import {
  BookOpen, FileText, Database,
  Wallet, TrendingUp, ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

interface QuickLink {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  href: string;
  desc: string;
}

interface FaqItem {
  q: string;
  a: string;
}

const QUICK_LINKS: QuickLink[] = [
  { icon: Wallet, title: 'Birinchi ish maydonini yaratish', href: '/onboarding', desc: '2 daqiqada boshlang' },
  { icon: TrendingUp, title: 'Birinchi tranzaksiyani qayd etish', href: '/transactions/new', desc: 'Daromad yoki xarajat' },
  { icon: FileText, title: 'PDF hisobot yaratish', href: '/reports', desc: 'Buxgalterga yuboring' },
  { icon: Database, title: 'Zaxira nusxa olish', href: '/settings', desc: "Ma'lumotlarni saqlang" },
];

const FAQS: FaqItem[] = [
  {
    q: "Ma'lumotlarim qayerda saqlanadi?",
    a: "Barcha ma'lumotlar sizning brauzeringizda IndexedDB va LocalStorage'da saqlanadi. Hech qanday serverga yuborilmaydi. Brauzeringizni tozalasangiz, ma'lumotlar o'chadi — muntazam JSON zaxira oling.",
  },
  {
    q: "Boshqa qurilmaga qanday ko'chiraman?",
    a: "Sozlamalar → Zaxira nusxasini yuklab olish → JSON faylni boshqa qurilmada tiklash. Bu hozircha yagona sinxronizatsiya usuli.",
  },
  {
    q: "Bank hisobimni qanday qo'shaman?",
    a: "Hisoblar bo'limida 'Yangi hisob' tugmasini bosing. Hisob turi: Bank. Nomi, valyutasi va boshlang'ich balansini kiriting. HisobPro bankingizga ulanmaydi — siz balansni qo'lda yangilaysiz.",
  },
  {
    q: "Cash-basis va accrual-basis farqi nima?",
    a: "Cash-basis — pul kelganda/ketganda hisoblanadi. Accrual-basis — operatsiya sodir bo'lganda hisoblanadi (masalan, qarzdorlik yaratilganda). Ikkalasi ham Dashboard'da alohida ko'rsatiladi.",
  },
  {
    q: "Nima uchun PDF yuklab olish ishlamayapti?",
    a: "Brauzeringizda popup bloklanganini tekshiring. Ba'zan fayl yuklab olinmaydi, faqat yangi tabda ochiladi. Brauzer sozlamalarini tekshiring.",
  },
  {
    q: "Hisobni o'chirsam, tranzaksiyalar ham o'chadimi?",
    a: "Yo'q. Hisobni faqat arxivlash mumkin. Arxivlangan hisob tranzaksiyalarni saqlaydi, lekin yangi tranzaksiyalar qo'shilmaydi. Balans hisob-kitobda ishtirok etadi.",
  },
  {
    q: "Xato tranzaksiyani qanday bekor qilaman?",
    a: "Tranzaksiyalar bo'limida 'Bekor qilish' tugmasi. Lekin tasdiqlangan (posted) tranzaksiya o'chirilmaydi — 'voided' holatiga o'tadi. Bu audit uchun kerak.",
  },
  {
    q: "Ma'lumotlarim shifrlanganmi?",
    a: "Yo'q. Ma'lumotlar ochiq IndexedDB'da. Agar kompyuteringiz boshqalar bilan bo'lishilsa, ular sizning brauzeringizdagi moliyaviy ma'lumotlarni ko'rishlari mumkin. Shaxsiy kompyuterda ishlatishni tavsiya qilamiz.",
  },
];

export default function HelpPage() {
  const locale = useLocale();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/70 backdrop-blur-xl sticky top-0 z-40">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href={`/${locale}`} className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-bold">
              HP
            </div>
            HisobPro
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="text-center mb-12"
        >
          <Badge variant="outline" className="mb-4">YORDAM MARKAZI</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Qanday yordam kerak?</h1>
          <p className="text-lg text-muted-foreground">
            Boshlash uchun qo&apos;llanmalar va tez-tez so&apos;raladigan savollar
          </p>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2 mb-12">
          {QUICK_LINKS.map((item, i) => (
            <motion.div
              key={item.title}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={`/${locale}${item.href}`}>
                <Card className="hover:shadow-md transition-shadow h-full">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{item.title}</div>
                      <div className="text-sm text-muted-foreground">{item.desc}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="space-y-4"
        >
          <h2 className="text-2xl font-bold mb-6">Tez-tez so&apos;raladigan savollar</h2>

          {FAQS.map((item, i) => (
            <details key={i} className="group rounded-lg border bg-card p-4 cursor-pointer">
              <summary className="flex items-center justify-between font-medium">
                <span>{item.q}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-open:rotate-90 transition-transform" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
            </details>
          ))}
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-12 rounded-lg border bg-card p-6 text-center"
        >
          <BookOpen className="h-8 w-8 mx-auto mb-3 text-primary" />
          <h3 className="font-semibold mb-2">Qo&apos;shimcha yordam kerakmi?</h3>
          <p className="text-sm text-muted-foreground">
            Hozircha faqat o&apos;z-o&apos;ziga xizmat ko&apos;rsatish mavjud. Kelajakda qo&apos;llab-quvvatlash qo&apos;shiladi.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
