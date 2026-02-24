
"use client"

import { useLocale } from 'next-intl';
import { usePathname, useRouter, routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();

    function onSelectChange(nextLocale: string) {
        router.replace(pathname, { locale: nextLocale });
    }

    return (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDFCFB] border border-muted/10">
            <Globe size={14} className="text-[#FFCDA2]" />
            <select
                defaultValue={locale}
                onChange={(e) => onSelectChange(e.target.value)}
                className="bg-transparent text-[10px] font-bold uppercase tracking-wider focus:outline-none cursor-pointer"
                aria-label="Change language"
            >
                {routing.locales.map((loc) => (
                    <option key={loc} value={loc}>
                        {loc === 'en' ? 'English' : loc === 'ar' ? 'العربية' : 'Español'}
                    </option>
                ))}
            </select>
        </div>
    );
}
