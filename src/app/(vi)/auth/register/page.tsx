import type { Metadata } from 'next';
import { RegistrationForm } from '@/components/auth/registration-form';
import { viAuthCopy } from '@/i18n/locales/vi/auth';
import { siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viAuthCopy.metadataTitle,
  description: viAuthCopy.introduction,
  alternates: { canonical: '/auth/register' },
  robots: { index: false, follow: false, nocache: true },
};

export default function RegistrationPage() {
  return <RegistrationForm />;
}
