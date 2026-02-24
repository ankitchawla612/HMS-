"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { Search, Bell, Plus, Calendar, Clock, ChevronRight, Command, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { CommandPalette } from "./CommandPalette"
import { Breadcrumbs } from "./ui/Breadcrumbs"

import { NotificationPopover } from "./ui/NotificationPopover"
import { useSidebar } from "@/context/SidebarContext"
import { LanguageSwitcher } from "./auth/LanguageSwitcher"
import { WorkflowNotificationBell } from "./workflows/shared/NotificationBell"

import { useTranslations, useLocale } from "next-intl"

export function Header() {
    const t = useTranslations("Dashboard")
    const pathname = usePathname()
    const { toggleMobileSidebar } = useSidebar()
    const [time, setTime] = useState("")
    const [date, setDate] = useState("")
    const [isPaletteOpen, setIsPaletteOpen] = useState(false)
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
    const [notifications, setNotifications] = useState([
        { id: '1', title: 'Critical Lab Result', message: 'HbA1c required attention for Patient P-1023.', time: '2m ago', type: 'error' as const, read: false },
        { id: '2', title: 'New Admission', message: 'John Doe admitted to Ward A-12.', time: '15m ago', type: 'warning' as const, read: false },
        { id: '3', title: 'Stock Alert', message: 'Paracetamol 500mg running low.', time: '1h ago', type: 'info' as const, read: true },
    ])

    const unreadCount = notifications.filter(n => !n.read).length

    const handleMarkAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    }

    const handleMarkAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }

    const locale = useLocale()

    useEffect(() => {
        const updateTime = () => {
            const now = new Date()
            setTime(now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }))
            setDate(now.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }))
        }
        updateTime()
        const timer = setInterval(updateTime, 60000)

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setIsPaletteOpen(true)
            }
        }
        window.addEventListener("keydown", handleKeyDown)

        return () => {
            clearInterval(timer)
            window.removeEventListener("keydown", handleKeyDown)
        }
    }, [])

    const segments = pathname.split("/").filter(Boolean)

    return (
        <header role="banner" className="flex h-16 w-full items-center justify-between border-b border-muted/10 bg-white px-4 md:px-8 shadow-[0_1px_3px_rgba(0,0,0,0.02)] z-10 sticky top-0 md:static">
            {/* Left: Breadcrumbs & Mobile Menu */}
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleMobileSidebar}
                    className="md:hidden h-11 w-11 flex items-center justify-center text-muted hover:text-[#2D2D2D] rounded-lg active:bg-muted/5"
                    aria-label="Open sidebar"
                >
                    <Menu size={24} />
                </button>
                <Breadcrumbs />
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 max-w-md px-4 md:px-8" role="search">
                <button
                    onClick={() => setIsPaletteOpen(true)}
                    className="w-full relative group cursor-pointer"
                    aria-label="Search patients, records, or tools (Command+K)"
                >
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted group-hover:text-[var(--color-primary)] transition-colors" />
                    <div className="h-10 w-full rounded-full bg-[#FDFCFB] border border-muted/10 pl-11 pr-4 flex items-center text-sm text-muted/50 hover:border-[var(--color-primary)] transition-all">
                        <span className="hidden md:inline">Search patients, records, or tools...</span>
                        <span className="md:hidden">Search...</span>
                        <div className="ml-auto flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 hidden md:flex">
                            <Command size={10} />
                            <span className="text-[10px] font-black">K</span>
                        </div>
                    </div>
                </button>
            </div>

            <CommandPalette
                isOpen={isPaletteOpen}
                onClose={() => setIsPaletteOpen(false)}
            />

            {/* Right: Actions & Stats */}
            <div className="flex items-center gap-6">
                {/* Date/Time */}
                <div className="hidden xl:flex items-center gap-4 px-4 py-1.5 rounded-xl bg-[#FDFCFB] border border-muted/10 text-[#2D2D2D]">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                        <Calendar size={14} className="text-[var(--color-primary)]" />
                        <span>{date}</span>
                    </div>
                    <div className="h-3 w-px bg-muted/20" />
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                        <Clock size={14} className="text-[var(--color-primary)]" />
                        <span>{time}</span>
                    </div>
                </div>

                <LanguageSwitcher />

                <div className="flex items-center gap-3">
                    {/* Quick Actions */}
                    <button
                        onClick={() => setIsPaletteOpen(true)}
                        className="hidden md:flex h-10 items-center gap-2 rounded-xl bg-[#2D2D2D] px-4 py-2 text-xs font-bold text-white hover:bg-black transition-all shadow-sm"
                        aria-label="Quick Actions"
                    >
                        <Plus size={16} className="text-[var(--color-primary)]" />
                        Quick Action
                    </button>

                    {/* Workflow Tasks Bell */}
                    <WorkflowNotificationBell />

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                            className="relative flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[#FFF8F0] transition-colors group"
                            aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
                            aria-expanded={isNotificationsOpen}
                            aria-haspopup="dialog"
                        >
                            <div className={cn(
                                "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                                isNotificationsOpen ? "bg-[var(--color-primary)] border-[var(--color-primary)]" : "bg-[var(--color-primary-light)] border-[var(--color-primary-light)] hover:bg-[var(--color-primary)]/40"
                            )}>
                                <Bell size={18} className={cn("transition-colors", isNotificationsOpen ? "text-white" : "text-[#2D2D2D]")} />
                            </div>
                            {unreadCount > 0 && (
                                <span aria-live="polite" className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E57373] text-[9px] font-bold text-white ring-2 ring-white">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        <NotificationPopover
                            isOpen={isNotificationsOpen}
                            onClose={() => setIsNotificationsOpen(false)}
                            notifications={notifications}
                            onMarkAsRead={handleMarkAsRead}
                            onMarkAllAsRead={handleMarkAllAsRead}
                        />
                    </div>
                </div>
            </div>
        </header>
    )
}
