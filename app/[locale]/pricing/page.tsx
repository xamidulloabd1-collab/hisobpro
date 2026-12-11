'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import { Check, Sparkles, Star, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

interface Plan {
  name: string;
  price: string;
  period: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  features: string[];
  cta: string;
  highlight: boolean;
  badge: string | null;
}

const PLANS: Plan[] = [
  {
    name: 'FREE',
    price: '0',
    period: 'abadiy',
    icon: Sparkles,
    description: 'Kichik biznes va frilanserlar uchun',
    features: [
      '1 ish maydoni',
      'Cheksiz tranzaksiya',
      'Hisoblar boshqaruvi',
      'Asosiy hisobotlar',
      'PDF/Excel/CSV eksport',
      'Mahalliy saqlash',
      '3 til, 3 tema',
    ],
    cta: 'Bepul boshlash',
    highlight: false,
    badge: null,
  },
  {
    name: 'PRO',
    price: '59 000',
    period: "so'm/oy",
    icon: Star,
    description: "O'sayotgan biznes uchun",
    features: [
      "Free'dagi barcha funksiyalar",
      'Kengaytirilgan budjetlar',
      'Debitor/kreditor boshqaruvi',
      'Takroriy tranzaksiyalar',
      'Cash flow prognozi',
      'Kengaytirilgan analitika',
      "Ko'p foydalanuvchi (kelajakda)",
    ],
    cta: 'Tez kunda',
    highlight: true,
    badge: 'Mashhur',
  },
  {
    name: 'BUSINESS',
    price: '149 000',
    period: "so'm/oy",
    icon: Building2,
    description: 'Jamoalar va yirik biznes uchun',
    features: [
      "Pro'dagi barcha funksiyalar",
      'Bulutli sinxronizatsiya',
      'Xodimlar hisoblari',
      'Bank integratsiyasi',
      'Kengaytirilgan xavfsizlik',
      'API kirish',
      "Ustuvor qo'llab-quvvatlash",
    ],
    cta: 'Tez kunda',
    highlight: false,
    badge: null,
  },
];

export default function PricingPage() {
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
          <Button asChild>
            <Link href={`/${locale}/dashboard`}>Boshlash</Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="text-center mb-12"
        >
          <Badge variant="outline" className="mb-4">TARIFLAR</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Har bir biznes uchun</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Frontend MVP&apos;da barcha funksiyalar ochiq. Quyidagi tariflar faqat kelajak uchun konsept.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <motion.div
              key={plan.name}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="relative"
            >
              {plan.highlight && (
                <div className="absolute -inset-0.5 bg-gradient-to-br from-primary to-accent rounded-lg blur opacity-30" />
              )}
              <Card className={`relative h-full ${plan.highlight ? 'border-primary' : ''}`}>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${plan.highlight ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                      <plan.icon className="h-5 w-5" />
                    </div>
                    {plan.badge && <Badge>{plan.badge}</Badge>}
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                  <div className="mt-4">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground ml-1">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-income shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlight ? 'default' : 'outline'}
                    asChild
                  >
                    <Link href={`/${locale}/dashboard`}>{plan.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
          <p className="mb-2">
            <strong className="text-foreground">Eslatma:</strong> Narxlar faqat taklif.
            Hozirgi frontend MVP&apos;da barcha funksiyalar to&apos;liq bepul va ochiq.
          </p>
          <p>To&apos;lov tizimi hozircha integratsiya qilinmagan.</p>
        </div>
      </main>
    </div>
  );
}
