'use client';
import { SettingJson } from '@/components/admin/SettingEditor';
export default function Settings() {
  return (<div className="max-w-3xl"><h1 className="font-display text-3xl tracking-tight">Settings</h1>
    <div className="mt-6 space-y-3"><SettingJson keyName="site" title="Company details" hint="name, email, phone, address, website. Used in the footer, contact page and structured data." /></div></div>);
}
