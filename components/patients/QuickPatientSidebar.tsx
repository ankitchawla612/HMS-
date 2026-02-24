"use client"

import { useState, useEffect, useCallback } from "react"
import {
    Search,
    Users,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Eye,
    Plus,
    FileText
} from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export function QuickPatientSidebar() {
    const [isOpen, setIsOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [patients, setPatients] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const fetchPatients = useCallback(async (query: string) => {
        try {
            setLoading(true)
            let sbQuery = supabase
                .from('patients' as any)
                .select('*')
                .order('full_name', { ascending: true })
                .limit(10)

            if (query) {
                sbQuery = sbQuery.or(`full_name.ilike.%${query}%,phone.ilike.%${query}%`)
            }

            const { data, error } = await sbQuery
            if (error) throw error
            setPatients(data || [])
        } catch (err) {
            console.error("Error fetching patients:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        if (isOpen) {
            fetchPatients(searchQuery)
        }
    }, [isOpen, searchQuery, fetchPatients])

    return (
        <div className={cn(
            "fixed left-0 top-0 h-full z-[60] transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
            isOpen ? "w-[400px]" : "w-0"
        )}>
            {/* The Tab Handle on the Left - Sits outside the sidebar */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "absolute right-[-48px] top-[15%] h-48 w-12 bg-[#FFCDA2] text-white rounded-r-[24px] shadow-2xl flex flex-col items-center justify-center gap-6 group hover:bg-[#FFB070] transition-all z-10",
                    !isOpen && "right-[-40px] opacity-90 hover:right-[-48px] hover:opacity-100"
                )}
            >
                <div className="flex flex-col items-center gap-1">
                    <div className={cn("transition-transform duration-500", isOpen ? "rotate-180" : "")}>
                        <ChevronRight size={20} />
                    </div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] [writing-mode:vertical-lr]">
                    Patients
                </span>
                <Users size={16} className="text-white/80" />
            </button>

            {/* Sidebar Content */}
            <div className="w-[400px] h-full bg-[#FDFCFB] border-r border-[#B8A99A]/10 shadow-[20px_0_40px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col">

                {/* Header */}
                <div className="p-8 bg-white border-b border-[#B8A99A]/10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-[#FFCDA2] text-white flex items-center justify-center shadow-lg shadow-[#FFCDA2]/20">
                                <Users size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-serif font-bold text-[#2D2D2D]">Quick Access</h2>
                                <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Patient Directory</p>
                            </div>
                        </div>
                        <Link
                            href="/registration"
                            onClick={() => setIsOpen(false)}
                            className="h-8 w-8 rounded-full bg-[#FFCDA2]/10 text-[#FF9B85] flex items-center justify-center hover:bg-[#FFCDA2] hover:text-white transition-all shadow-sm"
                            title="Register Patient"
                        >
                            <Plus size={16} />
                        </Link>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={16} />
                        <input
                            type="text"
                            placeholder="Search patients..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-11 pl-11 pr-4 bg-[#FDFCFB] border border-[#B8A99A]/15 rounded-xl text-sm outline-none focus:border-[#FFCDA2] transition-all"
                        />
                    </div>
                </div>

                {/* Results List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
                            <Loader2 className="animate-spin text-[#FFCDA2]" size={32} />
                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Searching Records...</p>
                        </div>
                    ) : (
                        <>
                            {patients.length > 0 ? (
                                patients.map((p) => (
                                    <Link
                                        key={p.id}
                                        href={`/patients/${p.id}/chart`}
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-between p-4 rounded-2xl bg-white border border-transparent hover:border-[#FFCDA2]/20 hover:shadow-sm transition-all group"
                                    >
                                        <div className="flex items-center gap-3 pr-4">
                                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FFB070] flex items-center justify-center text-white text-xs font-serif font-bold shadow-sm shrink-0">
                                                {p.full_name?.split(' ').map((n: string) => n[0]).join('')}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-[#2D2D2D] truncate">{p.full_name}</p>
                                                <p className="text-[10px] font-medium text-[#B8A99A] uppercase tracking-widest truncate">{p.type} • ID: {p.id.slice(0, 8)}</p>
                                            </div>
                                        </div>
                                        <div className="h-8 w-8 rounded-full border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A] group-hover:bg-[#FFCDA2] group-hover:text-white transition-all shrink-0">
                                            <ChevronRight size={16} />
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="text-center py-20 opacity-50">
                                    <EmptyState
                                        icon={FileText}
                                        title="No Records Found"
                                        description="This patient has no history records yet."
                                        className="border-none bg-transparent p-0 min-h-0"
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-[#B8A99A]/10 bg-white">
                    <Link
                        href="/patients"
                        onClick={() => setIsOpen(false)}
                        className="h-12 w-full rounded-xl bg-white border border-[#B8A99A]/20 text-[#2D2D2D] text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#FDFCFB] hover:border-[#FFCDA2] transition-all"
                    >
                        View Full Directory
                        <Eye size={16} />
                    </Link>
                </div>
            </div>
        </div>
    )
}
