"use client"

import { useState } from "react"
import {
    Phone,
    Mail,
    MapPin,
    Copy,
    MoreVertical,
    Plus,
    FileText,
    Calendar,
    Eye,
    AlertCircle,
    ShieldCheck,
    ChevronDown,
    ChevronUp,
    Edit2,
    Printer,
    Share2,
    Archive,
    ShieldAlert
} from "lucide-react"
import { cn } from "@/lib/utils"

import { useAuth } from "@/context/AuthContext"
import { getFieldAccess } from "@/lib/rbac"

interface PatientProfileHeaderProps {
    patient: {
        id: string
        firstName: string
        lastName: string
        photo?: string
        age: number
        gender: string
        bloodType: string
        phone: string
        email: string
        address: string
        lastVisit: string
        totalVisits: number
        outstandingBalance: string
        allergies?: string[]
        insurance: {
            provider: string
            status: "Active" | "Expired" | "Pending"
        }
    }
}

export function PatientProfileHeader({ patient }: PatientProfileHeaderProps) {
    const [isAddressExpanded, setIsAddressExpanded] = useState(false)
    const [showMenu, setShowMenu] = useState(false)
    const { role } = useAuth()

    const initials = `${patient.firstName[0]}${patient.lastName[0]}`

    // Masking logic
    const maskData = (data: string, field: string) => {
        const access = getFieldAccess(role, field)
        if (access === "X") return "••••••••"
        if (access === "L") {
            if (field === "phone") return data.replace(/(\d{3})\d{4}(\d{3})/, "$1-••••-$2")
            if (field === "email") return data.replace(/(.{2})(.*)(?=@)/, "$1••••")
            if (field === "address") return data.split(',')[0] + ", ••••••••"
            return "••••••••"
        }
        return data
    }

    const canView = (field: string) => getFieldAccess(role, field) !== "X"

    return (
        <div className="w-full rounded-[20px] bg-white shadow-[0_4px_25px_rgba(0,0,0,0.04)] overflow-hidden">
            {/* Top Gradient Overlay */}
            <div className="h-2 w-full bg-gradient-to-r from-[#FFCDA2]/20 via-transparent to-[#FFCDA2]/10" />

            <div className="flex flex-col md:flex-row p-8 gap-8">
                {/* Left Section: Photo & ID */}
                <div className="flex flex-col items-center gap-4 w-[200px] shrink-0">
                    <div className="relative">
                        <div className="h-[120px] w-[120px] rounded-full border-[3px] border-[#FFCDA2] p-1">
                            {patient.photo ? (
                                <img
                                    src={patient.photo}
                                    alt={patient.firstName}
                                    className="h-full w-full rounded-full object-cover"
                                />
                            ) : (
                                <div className="h-full w-full rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-3xl font-bold">
                                    {initials}
                                </div>
                            )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-green-500 h-4 w-4 rounded-full border-2 border-white shadow-sm" />
                    </div>
                    <div className="px-3 py-1 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-full">
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-tighter">ID: {patient.id}</span>
                    </div>
                </div>

                {/* Center Section: Info */}
                <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-4 flex-wrap">
                        <h1 className="text-[28px] font-serif font-bold text-[#2D2D2D]">
                            {patient.firstName} {patient.lastName}
                        </h1>
                        <div className="flex gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 text-xs font-bold text-[#2D2D2D]">
                                <Calendar size={12} className="text-[#B8A99A]" /> {patient.age} Yrs
                            </span>
                            {canView("gender") && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 text-xs font-bold text-[#2D2D2D]">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", patient.gender === "Male" ? "bg-blue-400" : "bg-pink-400")} />
                                    {patient.gender}
                                </span>
                            )}
                            {canView("bloodGroup") && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/30 text-xs font-bold text-[#2D2D2D]">
                                    <AlertCircle size={12} className="text-[#FF9B85]" /> {patient.bloodType}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                        <div className="flex items-center justify-between group">
                            <div className="flex items-center gap-3 text-sm text-[#B8A99A]">
                                <Phone size={16} />
                                <span className="text-[#2D2D2D] font-medium">{maskData(patient.phone, "phone")}</span>
                            </div>
                            {getFieldAccess(role, "phone") === "E" && (
                                <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-100 rounded transition-all">
                                    <Copy size={12} className="text-[#B8A99A]" />
                                </button>
                            )}
                        </div>
                        <div className="flex items-center justify-between group">
                            <div className="flex items-center gap-3 text-sm text-[#B8A99A]">
                                <Mail size={16} />
                                <span className="text-[#2D2D2D] font-medium">{maskData(patient.email, "email")}</span>
                            </div>
                            {getFieldAccess(role, "email") === "E" && (
                                <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-100 rounded transition-all">
                                    <Copy size={12} className="text-[#B8A99A]" />
                                </button>
                            )}
                        </div>
                        <div className="col-span-full">
                            <div className="flex items-start gap-3 text-sm">
                                <MapPin size={16} className="text-[#B8A99A] mt-0.5 shrink-0" />
                                <div className="flex-1">
                                    <span className={cn(
                                        "text-[#2D2D2D] font-medium transition-all",
                                        !isAddressExpanded && "line-clamp-1"
                                    )}>
                                        {canView("address") ? patient.address : "••••••••••••••••"}
                                    </span>
                                    {canView("address") && (
                                        <button
                                            onClick={() => setIsAddressExpanded(!isAddressExpanded)}
                                            className="text-[10px] font-bold text-[#FF9B85] uppercase tracking-widest mt-1 hover:underline underline-offset-4"
                                        >
                                            {isAddressExpanded ? "View Less" : "View Full Address"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Section: Actions */}
                <div className="w-full md:w-auto flex md:flex-col gap-3 shrink-0">
                    <button className="flex-1 md:flex-none h-11 px-6 rounded-full bg-[#FFCDA2] text-white text-sm font-bold shadow-md shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-2">
                        <Plus size={18} /> New Appointment
                    </button>
                    <button className="flex-1 md:flex-none h-11 px-6 rounded-full border border-[#2D2D2D] text-[#2D2D2D] text-sm font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <FileText size={18} /> Medical Records
                    </button>
                    <button className="flex-1 md:flex-none h-11 px-6 rounded-full border border-red-200 bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-all flex items-center justify-center gap-2">
                        <ShieldAlert size={16} /> Emergency Access
                    </button>

                    <div className="relative ml-auto md:ml-0">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="h-11 w-11 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/20 flex items-center justify-center text-[#2D2D2D] hover:bg-gray-50 transition-all"
                        >
                            <MoreVertical size={20} />
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 top-12 w-48 bg-white border border-[#B8A99A]/20 rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                                <button className="w-full px-4 py-2.5 text-left text-sm font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-3">
                                    <Edit2 size={16} className="text-[#B8A99A]" /> Edit Profile
                                </button>
                                <button className="w-full px-4 py-2.5 text-left text-sm font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-3">
                                    <Printer size={16} className="text-[#B8A99A]" /> Print Records
                                </button>
                                <button className="w-full px-4 py-2.5 text-left text-sm font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-3">
                                    <Share2 size={16} className="text-[#B8A99A]" /> Share Profile
                                </button>
                                <div className="h-px bg-[#B8A99A]/10 my-1" />
                                <button className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-red-50 flex items-center gap-3">
                                    <Archive size={16} /> Archive Patient
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Ribbon */}
            <div className="bg-[#FDFCFB] border-t border-[#B8A99A]/10 px-8 py-4 flex flex-wrap items-center justify-between gap-6">
                <div className="flex gap-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Last Visit</span>
                        <span className="text-sm font-bold text-[#2D2D2D]">{patient.lastVisit}</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Total Visits</span>
                        <span className="text-sm font-bold text-[#2D2D2D]">{patient.totalVisits}</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Balance</span>
                        <span className="text-sm font-bold text-red-500">{patient.outstandingBalance}</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {patient.allergies && patient.allergies.length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
                            <AlertCircle size={14} />
                            <span className="text-xs font-bold uppercase tracking-tight">
                                {patient.allergies.length} Allergies: {patient.allergies[0]}
                                {patient.allergies.length > 1 && ` +${patient.allergies.length - 1}`}
                            </span>
                        </div>
                    )}

                    <div className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-lg border",
                        patient.insurance.status === "Active" ? "bg-green-50 text-green-600 border-green-100" : "bg-yellow-50 text-yellow-600 border-yellow-100"
                    )}>
                        <ShieldCheck size={14} />
                        <span className="text-xs font-bold uppercase tracking-tight">
                            {patient.insurance.provider} · {patient.insurance.status}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}
