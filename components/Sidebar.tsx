"use client"

import { useCallback } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Users,
    Plus,
    Calendar,
    Stethoscope,
    Building2,
    Pill,
    TestTube2,
    CreditCard,
    BarChart3,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Dna,
    Briefcase,
    Scan,
    BedDouble,
    Shield,
    X,
    Workflow,
    GitBranch,
    CheckSquare,
    ListTodo,
    Layers,
    LayoutGrid,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useSidebar } from "@/context/SidebarContext"
import { useBranding } from "@/context/BrandingProvider"
import { hasModuleAccess } from "@/lib/rbac"

import { useTranslations } from "next-intl"

const sidebarItems = [
    { key: "dashboard", href: "/dashboard", icon: LayoutDashboard, module: "dashboard", group: "Overview" },
    { key: "patients", href: "/patients", icon: Users, module: "patients", group: "Clinical Ops" },
    { key: "registration", href: "/registration", icon: Plus, module: "patients", group: "Clinical Ops" },
    { key: "appointments", href: "/opd", icon: Calendar, module: "appointments", group: "Clinical Ops" },
    { key: "ipd", href: "/ipd", icon: BedDouble, module: "clinical", group: "Clinical Ops" },
    { key: "doctors", href: "/doctors", icon: Stethoscope, module: "clinical", group: "Clinical Ops" },
    { key: "pharmacy", href: "/pharmacy", icon: Pill, module: "pharmacy", group: "Clinical Ops" },
    { key: "lab", href: "/lab", icon: TestTube2, module: "lab", group: "Clinical Ops" },
    { key: "imaging", href: "/imaging", icon: Scan, module: "lab", group: "Clinical Ops" },
    { key: "departments", href: "/departments", icon: Building2, module: "administration", group: "Clinical Ops" },
    { key: "billing", href: "/billing", icon: CreditCard, module: "finance", group: "Admin & Finance" },
    { key: "reports", href: "/reports", icon: BarChart3, module: "finance", group: "Admin & Finance" },
    { key: "settings", href: "/settings", icon: Settings, module: "administration", group: "Admin & Finance" },
    { key: "hr", href: "/hr", icon: Briefcase, module: "hr", group: "Admin & Finance" },
    { key: "audit-logs", href: "/admin/audit-logs", icon: Shield, module: "administration", group: "Admin & Finance" },
    { key: "workflows",         href: "/workflows",              icon: Workflow,    module: "workflows",        group: "Workflows" },
    { key: "clinical-pathways", href: "/workflows/clinical",     icon: GitBranch,   module: "workflows",        group: "Workflows" },
    { key: "ward-map",          href: "/workflows/ward",         icon: LayoutGrid,  module: "workflows",        group: "Workflows" },
    { key: "procedures",        href: "/workflows/procedures",   icon: Stethoscope, module: "workflows",        group: "Workflows" },
    { key: "approvals",         href: "/workflows/approvals",    icon: CheckSquare, module: "workflows",        group: "Workflows" },
    { key: "my-tasks",          href: "/workflows/my-tasks",     icon: ListTodo,    module: "workflows",        group: "Workflows" },
    { key: "workflow-builder",  href: "/workflows/builder",      icon: Layers,      module: "workflow_builder", group: "Workflows" },
]

export function Sidebar() {
    const t = useTranslations("Navigation")
    const pathname = usePathname()
    const router = useRouter()
    const { isCollapsed, toggleCollapse, isMobileOpen, closeMobileSidebar } = useSidebar()
    const { role, user, signOut } = useAuth()
    const { config } = useBranding()

    const primaryColor = config?.primaryColor || "#FFCDA2"
    const logoUrl = config?.logoUrl || ""
    const hospitalName = config?.hospitalName || "Kognith"

    const handleSignOut = useCallback(async () => {
        try {
            await signOut()
            router.push('/dashboard')
        } catch (err) {
            console.error('Sign out failed:', err)
        }
    }, [signOut, router])

    const filteredItems = sidebarItems.filter(item => hasModuleAccess(role, item.module))

    const groupedItems = filteredItems.reduce((acc, item) => {
        if (!acc[item.group]) acc[item.group] = []
        acc[item.group].push(item)
        return acc
    }, {} as Record<string, typeof sidebarItems>)

    return (
        <>
            {/* Mobile Overlay Backdrop */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
                    onClick={closeMobileSidebar}
                    aria-hidden="true"
                />
            )}

            <div
                className={cn(
                    "fixed md:relative z-50 flex h-screen flex-col border-r border-muted-light/20 bg-[#FDFCFB] transition-all duration-300 ease-in-out md:translate-x-0",
                    isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0",
                    isCollapsed ? "w-[72px]" : "w-[280px]"
                )}
            >
                {/* Mobile Close Button */}
                <button
                    onClick={closeMobileSidebar}
                    className="absolute right-4 top-4 md:hidden text-muted hover:text-[#2D2D2D]"
                    aria-label="Close sidebar"
                >
                    <X size={20} />
                </button>

                {/* Desktop Collapse Toggle */}
                <button
                    onClick={toggleCollapse}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="absolute -right-3 top-20 hidden md:flex h-6 w-6 items-center justify-center rounded-full border border-muted-light/20 bg-white text-muted shadow-sm hover:text-[#2D2D2D] transition-colors z-50"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                {/* Top Section: Logo */}
                <div className={cn("p-4 md:p-6 mb-2", isCollapsed ? "flex justify-center px-0" : "")}>
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#2D2D2D] shadow-sm overflow-hidden p-1"
                            style={{ backgroundColor: primaryColor }}
                        >
                            {logoUrl ? (
                                <img src={logoUrl} alt={hospitalName} className="max-w-full max-h-full object-contain" />
                            ) : (
                                <Dna className="h-6 w-6" />
                            )}
                        </div>
                        {!isCollapsed && (
                            <div>
                                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#2D2D2D] truncate max-w-[160px]">{hospitalName}</h1>
                                <p className="text-[10px] font-medium text-muted tracking-[2px] uppercase">Clinical OS</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation Section */}
                <nav className="flex-1 space-y-6 px-4 overflow-y-auto custom-scrollbar pt-2">
                    {Object.entries(groupedItems).map(([group, items]) => (
                        <div key={group}>
                            {!isCollapsed && (
                                <h3 className="px-3 mb-2 text-[10px] font-black text-muted uppercase tracking-widest bg-gradient-to-r from-[#FDFCFB] to-transparent">
                                    {t(`groups.${group}`)}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {items.map((item) => {
                                    const isActive = pathname.endsWith(item.href) || (item.href !== "/dashboard" && pathname.includes(item.href))
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => closeMobileSidebar()}
                                            title={isCollapsed ? t(item.key) : ""}
                                            className={cn(
                                                "group relative flex items-center rounded-xl px-3 h-[44px] transition-all duration-200 ease-in-out",
                                                isActive
                                                    ? "text-[#2D2D2D] shadow-sm"
                                                    : "text-muted hover:bg-[#FFF8F0] hover:text-[#2D2D2D]"
                                            )}
                                            style={isActive ? { backgroundColor: primaryColor } : {}}
                                        >
                                            {isActive && (
                                                <div className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#2D2D2D]/30" />
                                            )}
                                            <div
                                                className={cn(
                                                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                                                    isActive ? "bg-white/20" : ""
                                                )}
                                                style={!isActive ? { backgroundColor: `${primaryColor}40` } : {}}
                                            >
                                                <item.icon className={cn("h-4 w-4", isActive ? "text-[#2D2D2D]" : "text-[#2D2D2D]/70")} />
                                            </div>
                                            {!isCollapsed && (
                                                <span className={cn(
                                                    "ml-3 text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300",
                                                    isActive ? "font-bold" : "font-normal"
                                                )}>
                                                    {t(item.key)}
                                                </span>
                                            )}
                                        </Link>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </nav >

                {/* Bottom Section: Profile */}
                <div className={cn("p-4 border-t border-muted-light/10 mt-auto", isCollapsed ? "px-2" : "px-4")}>
                    <div className={cn("flex items-center justify-between group", isCollapsed ? "flex-col gap-4" : "")}>
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="h-10 w-10 shrink-0 rounded-full bg-[#FFCDA2]/20 border border-[#FFCDA2]/40 flex items-center justify-center font-serif font-bold text-[#2D2D2D]">
                                {user?.name.split(' ').map(n => n[0]).join('') || '??'}
                            </div>
                            {!isCollapsed && (
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold text-[#2D2D2D] truncate">{user?.name || 'Loading...'}</p>
                                    <p className="text-[10px] text-muted uppercase tracking-wider truncate">{role.replace('_', ' ')}</p>
                                </div>
                            )}
                        </div>
                        {!isCollapsed && (
                            <button
                                onClick={handleSignOut}
                                className="text-muted hover:text-[#E57373] transition-colors p-2"
                                title="Logout"
                                aria-label="Sign out"
                            >
                                <LogOut size={18} />
                            </button>
                        )}
                    </div>
                </div>

                <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(184, 169, 154, 0.1);
                    border-radius: 2px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(184, 169, 154, 0.2);
                }
            `}</style>
            </div>
        </>
    )
}
