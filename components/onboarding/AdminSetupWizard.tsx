"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
    CheckCircle2, ChevronRight, Users, BedDouble, Plus, Trash2,
    Loader2, ArrowRight, Sparkles, FlaskConical, Activity,
    Scan, Package, Building2, Mail, CreditCard, BadgeCheck,
    Zap, Radio,
} from "lucide-react"

// ─── Plan Config ─────────────────────────────────────────────────────────────
const PLAN_CONFIG: Record<string, { name: string; price: string; color: string; features: string[] }> = {
    starter: {
        name: "Clinic Starter", price: "$499/mo", color: "#7FB685",
        features: ["Up to 5 Doctors", "Basic EMR & Billing", "Standard Support", "Community Add-ons"],
    },
    professional: {
        name: "Professional", price: "$1,299/mo", color: "#FFCDA2",
        features: ["Up to 25 Doctors", "Advanced Analytics", "Priority 24/7 Support", "FHIR API Access"],
    },
    enterprise: {
        name: "Enterprise", price: "Custom", color: "#FF9B85",
        features: ["Unlimited Staff", "Custom Workflows", "Dedicated Account Manager", "White-labeling"],
    },
}

// ─── Static Data ──────────────────────────────────────────────────────────────
const WARD_TYPES = [
    "General", "ICU", "Emergency", "Paediatric", "Maternity",
    "Surgical", "Orthopaedic", "Psychiatric", "Oncology", "OT", "Other",
]

const QUICK_WARDS = [
    { name: "General Ward A", type: "General", bedCount: 20 },
    { name: "ICU", type: "ICU", bedCount: 10 },
    { name: "Emergency", type: "Emergency", bedCount: 8 },
]

const EQUIPMENT_CATEGORIES = [
    { key: "lab",        label: "Laboratory",  icon: FlaskConical, color: "#3B82F6" },
    { key: "radiology",  label: "Radiology",   icon: Radio,        color: "#8B5CF6" },
    { key: "monitoring", label: "Monitoring",  icon: Activity,     color: "#10B981" },
    { key: "surgical",   label: "Surgical",    icon: Scan,         color: "#EF4444" },
    { key: "other",      label: "Other",       icon: Package,      color: "#B8A99A" },
] as const

const EQUIPMENT_SUGGESTIONS = [
    { name: "Haematology Analyser",  category: "lab" },
    { name: "Biochemistry Analyser", category: "lab" },
    { name: "PCR Machine",           category: "lab" },
    { name: "X-Ray Machine",         category: "radiology" },
    { name: "CT Scanner",            category: "radiology" },
    { name: "MRI Machine",           category: "radiology" },
    { name: "Ultrasound Machine",    category: "radiology" },
    { name: "Patient Monitor",       category: "monitoring" },
    { name: "ECG Machine",           category: "monitoring" },
    { name: "Ventilator",            category: "monitoring" },
    { name: "Pulse Oximeter",        category: "monitoring" },
    { name: "Anaesthesia Machine",   category: "surgical" },
    { name: "Surgical Light",        category: "surgical" },
    { name: "Defibrillator",         category: "other" },
]

const ROLES = [
    "HOSPITAL_ADMIN", "DOCTOR", "NURSE", "RECEPTIONIST",
    "LAB_TECH", "PHARMACIST", "RADIOLOGIST", "BILLING", "SUPPORT",
]

const DEPARTMENTS = [
    "Administration", "General Medicine", "Surgery", "Paediatrics",
    "Cardiology", "Orthopaedics", "Obstetrics", "Neurology",
    "Emergency", "Radiology", "Pathology", "Pharmacy", "ICU",
]

// ─── Types ────────────────────────────────────────────────────────────────────
interface InviteRow  { name: string; email: string; role: string; department: string }
interface WardRow    { name: string; type: string; bedCount: number }
interface EquipRow   { name: string; category: string; model: string; quantity: number }

const STEPS = ["Plan Confirmed", "Invite Team", "Set Up Resources", "All Done"]

// ─── Input Component ──────────────────────────────────────────────────────────
function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            className={cn(
                "h-10 px-3 rounded-xl border border-[#B8A99A]/30 bg-[#FDFCFB] text-[#2D2D2D] text-sm",
                "focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all",
                "placeholder:text-[#B8A99A]",
                className
            )}
            {...props}
        />
    )
}

function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <select
            className={cn(
                "h-10 px-3 rounded-xl border border-[#B8A99A]/30 bg-[#FDFCFB] text-[#2D2D2D] text-sm",
                "focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none appearance-none transition-all",
                className
            )}
            {...props}
        />
    )
}

// ─── Main Wizard ──────────────────────────────────────────────────────────────
export function AdminSetupWizard() {
    const { user } = useAuth()
    const router = useRouter()

    const [step, setStep] = useState(0)
    const [busy, setBusy] = useState(false)

    // Hospital data fetched on mount
    const [hospital, setHospital] = useState<{
        id: string; name: string; subscription_tier: string
    } | null>(null)

    // Step 1 — invites
    const [invites, setInvites] = useState<InviteRow[]>([
        { name: "", email: "", role: "DOCTOR", department: "General Medicine" },
    ])

    // Step 2 — resources
    const [wards, setWards] = useState<WardRow[]>([
        { name: "General Ward A", type: "General", bedCount: 20 },
    ])
    const [equipment, setEquipment] = useState<EquipRow[]>([])
    const [eqFilter, setEqFilter] = useState<string>("all")

    // Completion stats
    const [stats, setStats] = useState({ invited: 0, wards: 0, beds: 0, equipment: 0 })

    // ── Fetch hospital on mount ──
    useEffect(() => {
        if (!user?.hospital_id) return
        supabase
            .from("hospitals")
            .select("id, name, subscription_tier")
            .eq("id", user.hospital_id)
            .single()
            .then(({ data }) => {
                if (data) setHospital(data as { id: string; name: string; subscription_tier: string })
            })
    }, [user?.hospital_id])

    // ─── Step 1: Invite helpers ──────────────────────────────────────────────
    const addInvite = () =>
        setInvites(p => [...p, { name: "", email: "", role: "DOCTOR", department: "General Medicine" }])

    const removeInvite = (i: number) =>
        setInvites(p => p.filter((_, idx) => idx !== i))

    const updateInvite = (i: number, field: keyof InviteRow, val: string) =>
        setInvites(p => p.map((row, idx) => idx === i ? { ...row, [field]: val } : row))

    const sendInvites = useCallback(async (): Promise<number> => {
        const valid = invites.filter(r => r.email.trim() && r.role)
        if (valid.length === 0) return 0

        let sent = 0
        for (const inv of valid) {
            try {
                const res = await fetch("/api/admin/invite", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...inv, hospital_id: hospital?.id }),
                })
                if (res.ok) sent++
            } catch { /* individual failures don't block the wizard */ }
        }
        return sent
    }, [invites, hospital?.id])

    // ─── Step 2: Ward helpers ────────────────────────────────────────────────
    const addWard = () =>
        setWards(p => [...p, { name: "", type: "General", bedCount: 10 }])

    const removeWard = (i: number) =>
        setWards(p => p.filter((_, idx) => idx !== i))

    const updateWard = (i: number, field: keyof WardRow, val: string | number) =>
        setWards(p => p.map((row, idx) => idx === i ? { ...row, [field]: val } : row))

    const quickAddWard = (template: WardRow) =>
        setWards(p => [...p, { ...template }])

    // ─── Step 2: Equipment helpers ───────────────────────────────────────────
    const addEquipSuggestion = (s: { name: string; category: string }) => {
        if (equipment.some(e => e.name === s.name)) return
        setEquipment(p => [...p, { name: s.name, category: s.category, model: "", quantity: 1 }])
    }

    const addEquipCustom = () =>
        setEquipment(p => [...p, { name: "", category: "other", model: "", quantity: 1 }])

    const removeEquip = (i: number) =>
        setEquipment(p => p.filter((_, idx) => idx !== i))

    const updateEquip = (i: number, field: keyof EquipRow, val: string | number) =>
        setEquipment(p => p.map((row, idx) => idx === i ? { ...row, [field]: val } : row))

    // ─── Persist resources ───────────────────────────────────────────────────
    const saveResources = useCallback(async () => {
        if (!hospital?.id) return { wardsCreated: 0, bedsCreated: 0, equipCreated: 0 }

        let wardsCreated = 0
        let bedsCreated = 0

        // Insert wards + beds
        for (const w of wards.filter(r => r.name.trim())) {
            const { data: wardRow, error } = await supabase
                .from("wards")
                .insert({ hospital_id: hospital.id, name: w.name, type: w.type, capacity: w.bedCount })
                .select("id")
                .single()

            if (error || !wardRow) continue
            wardsCreated++

            // Create individual bed records
            const bedRows = Array.from({ length: w.bedCount }, (_, i) => ({
                hospital_id: hospital.id,
                ward_id: wardRow.id,
                bed_number: `${w.name.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
                status: "Available",
            }))
            const { data: insertedBeds } = await supabase.from("beds").insert(bedRows).select("id")
            bedsCreated += insertedBeds?.length ?? 0
        }

        // Insert equipment
        const validEquip = equipment.filter(e => e.name.trim())
        let equipCreated = 0
        if (validEquip.length > 0) {
            const { data: eq } = await supabase
                .from("hospital_equipment")
                .insert(validEquip.map(e => ({
                    hospital_id: hospital.id,
                    name: e.name,
                    category: e.category,
                    model: e.model || null,
                    quantity: e.quantity,
                })))
                .select("id")
            equipCreated = eq?.length ?? 0
        }

        return { wardsCreated, bedsCreated, equipCreated }
    }, [hospital?.id, wards, equipment])

    // ─── Navigation ──────────────────────────────────────────────────────────
    const next = async () => {
        if (step === 1) {
            // Send invitations
            setBusy(true)
            const sent = await sendInvites()
            setBusy(false)
            if (sent > 0) toast.success(`${sent} invitation${sent > 1 ? "s" : ""} sent`)
            setStats(p => ({ ...p, invited: sent }))
            setStep(2)
            return
        }

        if (step === 2) {
            // Persist resources + mark complete
            setBusy(true)
            const { wardsCreated, bedsCreated, equipCreated } = await saveResources()

            // Mark hospital setup as done
            if (hospital?.id) {
                await supabase
                    .from("hospitals")
                    .update({ setup_completed: true })
                    .eq("id", hospital.id)
            }

            setBusy(false)
            setStats(p => ({ ...p, wards: wardsCreated, beds: bedsCreated, equipment: equipCreated }))
            setStep(3)
            return
        }

        setStep(s => s + 1)
    }

    const planKey = (hospital?.subscription_tier ?? "professional").toLowerCase().replace(/\s+/g, "_")
    const plan = PLAN_CONFIG[planKey] ?? PLAN_CONFIG.professional

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-[#B8A99A]/10 text-[#FFCDA2] mb-4">
                    <Zap size={28} />
                </div>
                <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Let's set up your hospital</h1>
                <p className="text-[#B8A99A] mt-2 text-sm">A few quick steps and you'll be live in minutes.</p>
            </div>

            <div className="bg-white rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 overflow-hidden">
                {/* Progress bar */}
                <div className="flex border-b border-[#B8A99A]/10">
                    {STEPS.map((label, i) => (
                        <div
                            key={i}
                            className={cn(
                                "flex-1 py-4 text-center transition-all duration-300",
                                i === step ? "bg-[#FFF8F0]" : "bg-white"
                            )}
                        >
                            <div className={cn(
                                "h-1 w-full mb-2 transition-all duration-500",
                                i < step ? "bg-[#7FB685]" : i === step ? "bg-[#FFCDA2]" : "bg-[#B8A99A]/15"
                            )} />
                            <span className={cn(
                                "text-[9px] font-black uppercase tracking-widest",
                                i === step ? "text-[#FFCDA2]" : i < step ? "text-[#7FB685]" : "text-[#B8A99A]/40"
                            )}>
                                {i < step ? "✓ " : ""}{label}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="p-8">
                    {/* ── Step 0: Plan Confirmation ── */}
                    {step === 0 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div>
                                <h2 className="text-xl font-bold text-[#2D2D2D]">Purchase Confirmed</h2>
                                <p className="text-sm text-[#B8A99A] mt-1">Your workspace is live. Here's what you've got.</p>
                            </div>

                            <div className="rounded-[24px] border-2 p-6 relative overflow-hidden"
                                style={{ borderColor: plan.color + "40", background: plan.color + "08" }}>
                                {/* Plan badge */}
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-3"
                                            style={{ background: plan.color + "20", color: plan.color }}>
                                            <Sparkles size={10} />
                                            {plan.name}
                                        </div>
                                        <p className="text-3xl font-serif font-black text-[#2D2D2D]">{plan.price}</p>
                                        <p className="text-xs text-[#B8A99A] mt-0.5">billed monthly · cancel anytime</p>
                                    </div>
                                    <div className="h-14 w-14 rounded-2xl flex items-center justify-center"
                                        style={{ background: plan.color + "20" }}>
                                        <CreditCard size={24} style={{ color: plan.color }} />
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-2">
                                    {plan.features.map((f, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <CheckCircle2 size={14} style={{ color: plan.color }} className="shrink-0" />
                                            <span className="text-xs font-semibold text-[#2D2D2D]">{f}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Hospital info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-2xl border border-[#B8A99A]/15 bg-[#FDFCFB] p-4">
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Hospital</p>
                                    <div className="flex items-center gap-2">
                                        <Building2 size={16} className="text-[#FFCDA2] shrink-0" />
                                        <p className="font-bold text-[#2D2D2D] text-sm truncate">
                                            {hospital?.name ?? "—"}
                                        </p>
                                    </div>
                                </div>
                                <div className="rounded-2xl border border-[#B8A99A]/15 bg-[#FDFCFB] p-4">
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Workspace ID</p>
                                    <div className="flex items-center gap-2">
                                        <BadgeCheck size={16} className="text-[#7FB685] shrink-0" />
                                        <p className="font-mono font-bold text-[#2D2D2D] text-xs truncate">
                                            {hospital?.id?.slice(0, 18) ?? "—"}…
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#7FB685]/8 border border-[#7FB685]/20">
                                <CheckCircle2 size={20} className="text-[#7FB685] shrink-0" />
                                <p className="text-sm text-[#2D2D2D] font-medium">
                                    Your secure, isolated tenant database is provisioned and ready.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ── Step 1: Invite Team ── */}
                    {step === 1 && (
                        <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div>
                                <h2 className="text-xl font-bold text-[#2D2D2D]">Invite your team</h2>
                                <p className="text-sm text-[#B8A99A] mt-1">
                                    They'll receive a setup email. You can add more from Settings later.
                                </p>
                            </div>

                            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                                {/* Column headers */}
                                <div className="grid grid-cols-[1fr_1.2fr_0.8fr_0.8fr_auto] gap-2 px-2">
                                    {["Name", "Email", "Role", "Department", ""].map((h, i) => (
                                        <p key={i} className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">{h}</p>
                                    ))}
                                </div>

                                {invites.map((row, i) => (
                                    <div key={i} className="grid grid-cols-[1fr_1.2fr_0.8fr_0.8fr_auto] gap-2 items-center p-2 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10">
                                        <Input
                                            placeholder="Full name"
                                            value={row.name}
                                            onChange={e => updateInvite(i, "name", e.target.value)}
                                        />
                                        <Input
                                            type="email"
                                            placeholder="email@hospital.com"
                                            value={row.email}
                                            onChange={e => updateInvite(i, "email", e.target.value)}
                                        />
                                        <Select
                                            value={row.role}
                                            onChange={e => updateInvite(i, "role", e.target.value)}
                                        >
                                            {ROLES.map(r => (
                                                <option key={r} value={r}>{r.replace("_", " ")}</option>
                                            ))}
                                        </Select>
                                        <Select
                                            value={row.department}
                                            onChange={e => updateInvite(i, "department", e.target.value)}
                                        >
                                            {DEPARTMENTS.map(d => (
                                                <option key={d} value={d}>{d}</option>
                                            ))}
                                        </Select>
                                        <button
                                            onClick={() => removeInvite(i)}
                                            className="p-1.5 rounded-lg text-[#B8A99A] hover:text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={addInvite}
                                className="flex items-center gap-2 text-sm font-bold text-[#B8A99A] hover:text-[#FFCDA2] transition-colors"
                            >
                                <Plus size={16} /> Add another member
                            </button>

                            <div className="flex items-center gap-2 text-xs text-[#B8A99A] pt-1">
                                <Mail size={13} />
                                Each invitee receives a secure magic-link to set their password.
                            </div>
                        </div>
                    )}

                    {/* ── Step 2: Hospital Resources ── */}
                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div>
                                <h2 className="text-xl font-bold text-[#2D2D2D]">Set up your resources</h2>
                                <p className="text-sm text-[#B8A99A] mt-1">Add wards, beds and equipment to get started.</p>
                            </div>

                            {/* Wards section */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <BedDouble size={16} className="text-[#FFCDA2]" />
                                        <h3 className="font-bold text-[#2D2D2D] text-sm">Wards & Beds</h3>
                                    </div>
                                    {/* Quick-add templates */}
                                    <div className="flex gap-1.5">
                                        {QUICK_WARDS.map(qw => (
                                            <button
                                                key={qw.name}
                                                onClick={() => quickAddWard(qw)}
                                                className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[#FDFCFB] border border-[#B8A99A]/20 text-[#B8A99A] hover:border-[#FFCDA2] hover:text-[#FFCDA2] transition-colors"
                                            >
                                                + {qw.type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Ward header */}
                                <div className="grid grid-cols-[1.4fr_0.9fr_0.5fr_auto] gap-2 px-2">
                                    {["Ward Name", "Type", "Beds", ""].map((h, i) => (
                                        <p key={i} className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">{h}</p>
                                    ))}
                                </div>

                                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                                    {wards.map((w, i) => (
                                        <div key={i} className="grid grid-cols-[1.4fr_0.9fr_0.5fr_auto] gap-2 items-center p-2 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10">
                                            <Input
                                                placeholder="e.g. General Ward A"
                                                value={w.name}
                                                onChange={e => updateWard(i, "name", e.target.value)}
                                            />
                                            <Select
                                                value={w.type}
                                                onChange={e => updateWard(i, "type", e.target.value)}
                                            >
                                                {WARD_TYPES.map(t => (
                                                    <option key={t} value={t}>{t}</option>
                                                ))}
                                            </Select>
                                            <Input
                                                type="number"
                                                min={1}
                                                max={500}
                                                value={w.bedCount}
                                                onChange={e => updateWard(i, "bedCount", parseInt(e.target.value) || 1)}
                                                className="text-center"
                                            />
                                            <button
                                                onClick={() => removeWard(i)}
                                                className="p-1.5 rounded-lg text-[#B8A99A] hover:text-red-500 hover:bg-red-50 transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={addWard}
                                    className="flex items-center gap-2 text-sm font-bold text-[#B8A99A] hover:text-[#FFCDA2] transition-colors"
                                >
                                    <Plus size={16} /> Add ward
                                </button>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-[#B8A99A]/10" />

                            {/* Equipment section */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <FlaskConical size={16} className="text-[#3B82F6]" />
                                    <h3 className="font-bold text-[#2D2D2D] text-sm">Equipment</h3>
                                </div>

                                {/* Category filter + suggestions */}
                                <div className="space-y-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        <button
                                            onClick={() => setEqFilter("all")}
                                            className={cn(
                                                "text-[10px] font-black uppercase tracking-wide px-3 py-1 rounded-full transition-colors",
                                                eqFilter === "all"
                                                    ? "bg-[#2D2D2D] text-white"
                                                    : "bg-[#FDFCFB] border border-[#B8A99A]/20 text-[#B8A99A]"
                                            )}
                                        >All</button>
                                        {EQUIPMENT_CATEGORIES.map(cat => (
                                            <button
                                                key={cat.key}
                                                onClick={() => setEqFilter(cat.key)}
                                                className={cn(
                                                    "text-[10px] font-black uppercase tracking-wide px-3 py-1 rounded-full transition-colors flex items-center gap-1",
                                                    eqFilter === cat.key
                                                        ? "text-white"
                                                        : "bg-[#FDFCFB] border border-[#B8A99A]/20 text-[#B8A99A]"
                                                )}
                                                style={eqFilter === cat.key ? { background: cat.color } : {}}
                                            >
                                                <cat.icon size={9} /> {cat.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Suggestion chips */}
                                    <div className="flex flex-wrap gap-1.5">
                                        {EQUIPMENT_SUGGESTIONS
                                            .filter(s => eqFilter === "all" || s.category === eqFilter)
                                            .map(s => {
                                                const added = equipment.some(e => e.name === s.name)
                                                return (
                                                    <button
                                                        key={s.name}
                                                        onClick={() => addEquipSuggestion(s)}
                                                        disabled={added}
                                                        className={cn(
                                                            "text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-colors",
                                                            added
                                                                ? "bg-[#7FB685]/10 border-[#7FB685]/30 text-[#7FB685] cursor-default"
                                                                : "bg-white border-[#B8A99A]/20 text-[#2D2D2D] hover:border-[#FFCDA2] hover:text-[#FFCDA2]"
                                                        )}
                                                    >
                                                        {added ? "✓ " : "+ "}{s.name}
                                                    </button>
                                                )
                                            })}
                                    </div>
                                </div>

                                {/* Added equipment rows */}
                                {equipment.length > 0 && (
                                    <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                                        <div className="grid grid-cols-[1.6fr_0.8fr_1fr_0.4fr_auto] gap-2 px-2">
                                            {["Name", "Category", "Model (opt.)", "Qty", ""].map((h, i) => (
                                                <p key={i} className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">{h}</p>
                                            ))}
                                        </div>
                                        {equipment.map((eq, i) => (
                                            <div key={i} className="grid grid-cols-[1.6fr_0.8fr_1fr_0.4fr_auto] gap-2 items-center p-2 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10">
                                                <Input
                                                    placeholder="Equipment name"
                                                    value={eq.name}
                                                    onChange={e => updateEquip(i, "name", e.target.value)}
                                                />
                                                <Select
                                                    value={eq.category}
                                                    onChange={e => updateEquip(i, "category", e.target.value)}
                                                >
                                                    {EQUIPMENT_CATEGORIES.map(c => (
                                                        <option key={c.key} value={c.key}>{c.label}</option>
                                                    ))}
                                                </Select>
                                                <Input
                                                    placeholder="Optional"
                                                    value={eq.model}
                                                    onChange={e => updateEquip(i, "model", e.target.value)}
                                                />
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={eq.quantity}
                                                    onChange={e => updateEquip(i, "quantity", parseInt(e.target.value) || 1)}
                                                    className="text-center"
                                                />
                                                <button
                                                    onClick={() => removeEquip(i)}
                                                    className="p-1.5 rounded-lg text-[#B8A99A] hover:text-red-500 hover:bg-red-50 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    onClick={addEquipCustom}
                                    className="flex items-center gap-2 text-sm font-bold text-[#B8A99A] hover:text-[#FFCDA2] transition-colors"
                                >
                                    <Plus size={16} /> Add custom equipment
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: Done ── */}
                    {step === 3 && (
                        <div className="py-6 text-center space-y-6 animate-in fade-in zoom-in-95 duration-700">
                            {/* Celebration */}
                            <div className="relative flex justify-center">
                                <div className="absolute inset-0 blur-3xl bg-[#FFCDA2]/20 rounded-full" />
                                <div className="relative h-24 w-24 rounded-full bg-[#7FB685]/10 border-2 border-[#7FB685]/30 flex items-center justify-center">
                                    <CheckCircle2 size={48} className="text-[#7FB685]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-3xl font-serif font-bold text-[#2D2D2D]">
                                    {hospital?.name ?? "Your hospital"} is ready!
                                </h2>
                                <p className="text-[#B8A99A] text-sm max-w-sm mx-auto">
                                    Everything's set up. Your clinical team will receive invites shortly.
                                </p>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                                {[
                                    { label: "Invited",    value: stats.invited,   icon: Users     },
                                    { label: "Wards",      value: stats.wards,     icon: Building2 },
                                    { label: "Beds",       value: stats.beds,      icon: BedDouble },
                                    { label: "Equipment",  value: stats.equipment, icon: FlaskConical },
                                ].map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10 p-3 text-center">
                                        <Icon size={16} className="mx-auto mb-1 text-[#FFCDA2]" />
                                        <p className="text-xl font-serif font-black text-[#2D2D2D]">{value}</p>
                                        <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">{label}</p>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => router.push("/dashboard")}
                                className="inline-flex items-center gap-3 h-14 px-10 bg-[#2D2D2D] text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg shadow-black/10"
                            >
                                Launch Dashboard <ArrowRight size={20} />
                            </button>
                        </div>
                    )}

                    {/* ── Footer Nav (steps 0–2) ── */}
                    {step < 3 && (
                        <div className="flex items-center justify-between pt-8 mt-6 border-t border-[#B8A99A]/10">
                            <button
                                onClick={() => step > 0 && setStep(s => s - 1)}
                                className={cn(
                                    "text-sm font-bold transition-colors",
                                    step > 0 ? "text-[#B8A99A] hover:text-[#2D2D2D]" : "invisible"
                                )}
                            >
                                Back
                            </button>

                            <div className="flex items-center gap-3">
                                {step === 1 && (
                                    <button
                                        onClick={() => setStep(2)}
                                        className="text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors"
                                    >
                                        Skip for now
                                    </button>
                                )}
                                {step === 2 && (
                                    <button
                                        onClick={async () => {
                                            if (!hospital?.id) return
                                            await supabase.from("hospitals")
                                                .update({ setup_completed: true })
                                                .eq("id", hospital.id)
                                            router.push("/dashboard")
                                        }}
                                        className="text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors"
                                    >
                                        Skip for now
                                    </button>
                                )}

                                <button
                                    onClick={next}
                                    disabled={busy}
                                    className="h-11 px-7 bg-[#FFCDA2] text-white text-sm font-bold rounded-full hover:bg-[#FFB070] transition-colors shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2 disabled:opacity-60"
                                >
                                    {busy ? (
                                        <><Loader2 size={16} className="animate-spin" /> Saving…</>
                                    ) : step === 0 ? (
                                        <>Let's go <ChevronRight size={16} /></>
                                    ) : step === 1 ? (
                                        <>Send Invitations <ChevronRight size={16} /></>
                                    ) : (
                                        <>Finish Setup <ChevronRight size={16} /></>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
