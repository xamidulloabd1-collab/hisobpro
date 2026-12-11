'use client';

import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard';

export default function OnboardingPage() {
  const router = useRouter();
  const locale = useLocale();
  return (
    <OnboardingWizard onComplete={() => router.push(`/${locale}/dashboard`)} />
  );
}
