import { usePathname } from "next/navigation"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

import { useTranslations } from "next-intl"
import { routing } from "@/i18n/routing"

export function Breadcrumbs() {
    const t = useTranslations("Navigation")
    const pathname = usePathname()
    // Skip the locale segment if present
    const segments = pathname.split("/").filter(Boolean).filter(s => !routing.locales.includes(s as any))

    // Helper to construct the href for a given segment index
    const getHref = (index: number) => {
        return "/" + segments.slice(0, index + 1).join("/")
    }

    // Helper to format the label
    const getLabel = (segment: string) => {
        // Check if key exists in Navigation to avoid console errors from next-intl
        if (t.has(segment)) {
            const translated = t(segment)
            if (translated && translated !== segment) return translated
        }

        // For dynamic IDs, just display a shortened version
        if (segment.match(/^P-\d+$/) || segment.match(/^D-\d+$/)) {
            return segment
        }

        // UUID segments — show shortened
        if (segment.match(/^[0-9a-f]{8}-/i)) {
            return segment.slice(0, 8) + '…'
        }

        // Default: capitalize
        return segment
            .replace(/-/g, " ")
            .replace(/\b\w/g, c => c.toUpperCase())
    }

    if (segments.length <= 1) return null

    return (
        <nav className="flex items-center gap-1.5 text-[11px] font-bold mb-6 text-[#B8A99A] tracking-wider uppercase">
            {segments.map((segment, index) => {
                const isLast = index === segments.length - 1
                return (
                    <div key={index} className="flex items-center gap-1.5">
                        {isLast ? (
                            <span className="text-[#2D2D2D]">{getLabel(segment)}</span>
                        ) : (
                            <Link
                                href={getHref(index)}
                                className="hover:text-[#2D2D2D] transition-colors"
                            >
                                {getLabel(segment)}
                            </Link>
                        )}
                        {!isLast && <ChevronRight size={12} />}
                    </div>
                )
            })}
        </nav>
    )
}
