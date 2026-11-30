'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { configs } from '@/features/adminConfigs';

export default function Resource({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = use(params);
  const cfg = configs[resource];
  if (!cfg) notFound();
  return <ResourceManager key={resource} cfg={cfg} />;
}
