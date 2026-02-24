"use client"

import { useState } from "react"
import {
    Building2,
    Users,
    Calendar,
    DollarSign,
    Bell,
    Zap,
    ShieldCheck,
    Database,
    ChevronRight,
    ChevronDown,
    Clock,
    Save,
    X,
    Check,
    AlertCircle,
    Hash,
    Info,
    CalendarDays,
    MoreVertical,
    Palette
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { UserManagement } from "./UserManagement"
import { MFASettings } from "./MFASettings"
import { BrandingSettings } from "./BrandingSettings"
import { DepartmentSettings } from "./DepartmentSettings"
import { Role } from "@/lib/rbac"

// --- Types ---
type SettingsCategory =
    | "Hospital Profile"
    | "Branding & Appearance"
    | "Departments"
    | "Users & Roles"
    | "Appointment Settings"
    | "Billing Configuration"
    | "Notification Preferences"
    | "Integrations"
    | "Security"
    | "Backup & Data"

interface NavItem {
    id: SettingsCategory
    icon: any
}

// --- Data ---
const NAV_ITEMS: NavItem[] = [
    { id: "Hospital Profile", icon: Building2 },
    { id: "Branding & Appearance", icon: Palette },
    { id: "Departments", icon: Database },
    { id: "Users & Roles", icon: Users },
    { id: "Appointment Settings", icon: Calendar },
    { id: "Billing Configuration", icon: DollarSign },
    { id: "Notification Preferences", icon: Bell },
    { id: "Integrations", icon: Zap },
    { id: "Security", icon: ShieldCheck },
    { id: "Backup & Data", icon: Database },
]

// --- Stylized Components ---

const Toggle = ({ active, onToggle, label }: { active: boolean, onToggle: () => void, label?: string }) => (
    <div className="flex items-center justify-between py-2">
        {label && <span className="text-sm font-bold text-charcoal">{label}</span>}
        <button
            onClick={onToggle}
            className={cn(
                "relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner hms-btn-interactive",
                active ? "bg-[#FFCDA2]" : "bg-[#B8A99A]/20"
            )}
        >
            <span
                className={cn(
                    "inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-md",
                    active ? "translate-x-6" : "translate-x-1"
                )}
            />
        </button>
    </div>
)

const SettingCard = ({ title, children, description }: { title: string, children: React.ReactNode, description?: string }) => (
    <div className="bg-white rounded-[32px] border border-[#B8A99A]/15 shadow-sm p-8 mb-8 transition-all hms-card-elevated">
        <div className="mb-6">
            <h3 className="text-lg font-serif font-black text-charcoal mb-1">{title}</h3>
            {description && <p className="text-xs text-[#8A7A6A] font-medium">{description}</p>}
        </div>
        <div className="space-y-6">
            {children}
        </div>
    </div>
)

const InputGroup = ({ label, placeholder, defaultValue, type = "text", help, status, suffix }: any) => (
    <div className="space-y-2">
        <div className="flex justify-between items-center">
            <label className="text-[10px] font-black tracking-widest text-[#8A7A6A]">{label}</label>
            {status === "success" && <Check size={14} className="text-green-500 hms-validation-check" />}
            {status === "warning" && <AlertCircle size={14} className="text-coral-500" />}
        </div>
        <div className="relative">
            <input
                type={type}
                defaultValue={defaultValue}
                placeholder={placeholder}
                className={cn(
                    "w-full h-12 px-5 bg-gray-50/50 rounded-2xl border border-transparent text-sm font-medium focus:bg-white focus:border-[#FFCDA2] focus:ring-4 focus:ring-[#FFCDA2]/10 transition-all outline-none hms-input-refined",
                    suffix && "pr-16",
                    status === "warning" && "border-coral-200 bg-coral-50/20 hms-input-error"
                )}
            />
            {suffix && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8A7A6A] pointer-events-none">{suffix}</span>
            )}
        </div>
        {help && <p className="text-[10px] text-[#8A7A6A] flex items-center gap-1.5"><Info size={10} /> {help}</p>}
    </div>
)

const SelectGroup = ({ label, options, defaultValue }: any) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-[#8A7A6A]">{label}</label>
        <div className="relative">
            <select
                defaultValue={defaultValue}
                className="w-full h-12 pl-5 pr-10 bg-gray-50/50 rounded-2xl border border-transparent text-sm font-bold appearance-none focus:bg-white focus:border-[#FFCDA2] transition-all outline-none cursor-pointer hms-input-refined"
            >
                {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B8A99A] pointer-events-none" />
        </div>
    </div>
)

// --- Secondary Pages ---

const AppointmentSettings = () => {
    const [reminders, setReminders] = useState({ sms: true, email: true, push: false })

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-10">
                <h2 className="text-4xl font-serif font-black text-charcoal mb-4">Appointment Intelligence</h2>
                <p className="text-[#8A7A6A] font-medium">Configure scheduling logic, clinician availability, and patient booking constraints.</p>
            </div>

            <div className="grid grid-cols-12 gap-8">
                <div className="col-span-8">
                    <SettingCard title="General Constraints" description="Fundamental visit parameters for all departments.">
                        <div className="grid grid-cols-2 gap-8">
                            <InputGroup
                                label="Default Duration"
                                defaultValue="15"
                                type="number"
                                help="Duration in minutes per patient"
                                status="success"
                                suffix="min"
                            />
                            <InputGroup
                                label="Buffer Time"
                                defaultValue="5"
                                type="number"
                                help="Time between slots for cleanup/prep"
                                suffix="min"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <InputGroup
                                label="Advance Booking Limit"
                                defaultValue="30"
                                type="number"
                                help="How many days in advance can a patient book?"
                                suffix="days"
                            />
                            <SelectGroup
                                label="Cancellation Window"
                                options={["24 Hours", "48 Hours", "6 Hours"]}
                                defaultValue="24 Hours"
                            />
                        </div>
                    </SettingCard>

                    <SettingCard title="Notification & Reminders" description="Control when and how patients are alerted about upcoming visits.">
                        <div className="space-y-4">
                            <Toggle
                                label="SMS Alerts"
                                active={reminders.sms}
                                onToggle={() => setReminders({ ...reminders, sms: !reminders.sms })}
                            />
                            <Toggle
                                label="Email Notifications"
                                active={reminders.email}
                                onToggle={() => setReminders({ ...reminders, email: !reminders.email })}
                            />
                            <Toggle
                                label="Push Notifications"
                                active={reminders.push}
                                onToggle={() => setReminders({ ...reminders, push: !reminders.push })}
                            />
                        </div>
                        <div className="pt-6 border-t border-[#B8A99A]/10 mt-6 grid grid-cols-2 gap-8">
                            <SelectGroup
                                label="First Reminder Timing"
                                options={["1 Day Before", "2 Days Before"]}
                                defaultValue="1 Day Before"
                            />
                            <SelectGroup
                                label="Final Reminder Timing"
                                options={["2 Hours Before", "4 Hours Before", "None"]}
                                defaultValue="2 Hours Before"
                            />
                        </div>
                    </SettingCard>

                    <SettingCard title="Working Hours & Capacity" description="Define clinical hours and global holiday schedules.">
                        <div className="space-y-4">
                            {["Emergency", "Cardiology", "Pediatrics"].map(dept => (
                                <div key={dept} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl group hover:bg-white border border-transparent hover:border-[#FFCDA2]/20 transition-all hms-card-elevated">
                                    <div className="flex items-center gap-4">
                                        <CalendarDays size={18} className="text-[#B8A99A]" />
                                        <div>
                                            <p className="text-xs font-black text-charcoal uppercase tracking-wider">{dept}</p>
                                            <p className="text-[10px] text-[#B8A99A]">Mon-Sat | 08:00 AM - 08:00 PM</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => toast.info(`${dept} Working Hours`, { description: 'Mon-Sat | 08:00 AM - 08:00 PM' })}
                                        className="text-[#B8A99A] hover:text-[#FFCDA2] p-2 hms-btn-interactive"
                                    >
                                        <MoreVertical size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => toast.info('Holiday Calendar', { description: 'Manage public holidays and department-specific closures.' })}
                            className="w-full h-12 rounded-2xl border border-dashed border-[#B8A99A]/30 text-[#B8A99A] text-[10px] font-black uppercase tracking-widest hover:border-[#FFCDA2] hover:text-[#FFCDA2] transition-all mt-6 hms-btn-interactive"
                        >
                            Manage Holiday Calendar
                        </button>
                    </SettingCard>
                </div>

                <div className="col-span-4 space-y-8">
                    <div className="bg-charcoal p-10 rounded-[48px] text-white shadow-xl shadow-black/10 transition-all hms-card-elevated">
                        <Zap size={32} className="text-[#FFCDA2] mb-6 animate-pulse" />
                        <h4 className="text-xl font-serif font-black mb-4">Quick Audit</h4>
                        <p className="text-xs text-white/60 leading-relaxed mb-8">System reflects values matching national clinical safety standards for OPD scheduling.</p>
                        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4">
                            <Check size={20} className="text-green-400" />
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest mb-0.5">Configuration Valid</p>
                                <p className="text-[10px] text-white/70">Last updated today, 06:12 AM</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#FFCDA2]/5 border border-[#FFCDA2]/20 p-8 rounded-[40px] transition-all hms-card-elevated">
                        <div className="flex items-center gap-3 mb-4 text-[#FFCDA2]">
                            <AlertCircle size={20} className="animate-bounce" />
                            <h5 className="text-sm font-black text-charcoal">Security Warning</h5>
                        </div>
                        <p className="text-xs text-[#B8A99A] leading-relaxed">Changes to appointment limits will trigger a global recalculation for all unconfirmed bookings.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

// --- Main Pages ---

export function SettingsPanel() {
    const [activeCategory, setActiveCategory] = useState<SettingsCategory>("Appointment Settings")

    return (
        <div className="flex h-full bg-[#FDFCFB] overflow-hidden">

            {/* Sidebar Navigation */}
            <div className="w-[320px] bg-white border-r border-[#B8A99A]/15 flex flex-col p-10 pt-16">
                <div className="mb-12">
                    <h1 className="text-2xl font-serif font-black text-charcoal">System Control</h1>
                    <p className="text-[11px] font-medium text-[#B8A99A]">Core configuration environment.</p>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto pr-2 scrollbar-hide">
                    {NAV_ITEMS.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveCategory(item.id)}
                            className={cn(
                                "w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group hms-btn-interactive",
                                activeCategory === item.id
                                    ? "bg-[#FFCDA2] text-white shadow-lg shadow-[#FFCDA2]/20"
                                    : "text-[#B8A99A] hover:bg-gray-50 hover:text-charcoal"
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <item.icon size={18} className={cn(activeCategory === item.id ? "text-white" : "text-[#B8A99A] group-hover:text-[#FFCDA2]")} />
                                <span className="text-xs font-bold">{item.id}</span>
                            </div>
                            {activeCategory === item.id && <ChevronRight size={14} className="animate-in slide-in-from-left-2" />}
                        </button>
                    ))}
                </div>

                <div className="mt-8 pt-8 border-t border-[#B8A99A]/10">
                    <div className="flex items-center gap-4 p-4 grayscale hover:grayscale-0 transition-all cursor-pointer">
                        <div className="h-10 w-10 rounded-full bg-charcoal flex items-center justify-center text-white font-serif font-black">A</div>
                        <div>
                            <p className="text-xs font-black text-charcoal">System Root</p>
                            <p className="text-[10px] text-[#B8A99A]">Admin Access Level</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Content Area */}
            <div className="flex-1 flex flex-col relative overflow-hidden">
                <div className="flex-1 overflow-y-auto p-16 pb-40 scrollbar-hide">
                    {activeCategory === "Appointment Settings" ? (
                        <AppointmentSettings />
                    ) : activeCategory === "Users & Roles" ? (
                        <UserManagement />
                    ) : activeCategory === "Security" ? (
                        <MFASettings />
                    ) : activeCategory === "Branding & Appearance" ? (
                        <BrandingSettings />
                    ) : activeCategory === "Departments" ? (
                        <DepartmentSettings />
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-20 animate-in fade-in zoom-in-95 duration-500">
                            <div className="h-20 w-20 rounded-[30px] bg-gray-50 flex items-center justify-center text-[#B8A99A]/20 mb-6 hms-card-elevated">
                                <SettingsIcon size={40} />
                            </div>
                            <h2 className="text-3xl font-serif font-black text-charcoal mb-4">{activeCategory}</h2>
                            <p className="text-[#B8A99A] font-medium max-w-md">The {activeCategory.toLowerCase()} module is being provisioned in the current environment scope.</p>
                        </div>
                    )}
                </div>

                {/* Sticky Footer */}
                <div className="absolute bottom-0 left-0 right-0 p-10 bg-gradient-to-t from-[#FDFCFB] via-[#FDFCFB]/90 to-transparent pointer-events-none">
                    <div className="max-w-[1200px] bg-white rounded-3xl border border-[#B8A99A]/15 shadow-2xl p-6 flex justify-between items-center pointer-events-auto animate-in slide-in-from-bottom-8 duration-700">
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Unsaved Changes Detected</span>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => { toast.info('Changes discarded'); window.location.reload() }}
                                className="h-14 px-10 rounded-2xl bg-white border border-[#B8A99A]/20 text-charcoal text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-gray-50 transition-all hms-btn-interactive"
                            >
                                <X size={18} /> Discard
                            </button>
                            <button
                                onClick={() => toast.success('Settings saved', { description: 'All configuration changes have been applied system-wide.' })}
                                className="h-14 px-10 rounded-2xl bg-[#FFCDA2] text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#FFB17D] transition-all shadow-xl shadow-[#FFCDA2]/20 hms-btn-interactive"
                            >
                                <Save size={18} /> Apply Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    )
}

function SettingsIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}
