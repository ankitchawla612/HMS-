"use client"

import { useState, useEffect, useCallback, ElementType } from "react"
import { useRouter } from "next/navigation"
import {
    Search,
    User,
    Plus,
    Calendar,
    Stethoscope,
    Users,
    Settings,
    ChevronRight,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

interface CommandPaletteProps {
    isOpen: boolean
    onClose: () => void
}

interface SearchResult {
    id: string
    name: string
    type: 'patient' | 'doctor'
    icon: ElementType
    category: string
    specialty?: string
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
    const router = useRouter()
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<SearchResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)

    const handleSelect = useCallback(() => {
        const item = results[selectedIndex]
        if (item) {
            if (item.type === 'patient') router.push(`/patients/${item.id}/chart`)
            if (item.type === 'doctor') router.push(`/doctors/${item.id}`)
            onClose()
        }
    }, [results, selectedIndex, router, onClose])

    // Keyboard controls
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                if (isOpen) onClose()
            }

            if (!isOpen) return

            if (e.key === "Escape") onClose()
            if (e.key === "ArrowDown") {
                e.preventDefault()
                setSelectedIndex(prev => (prev + 1) % (results.length + 4))
            }
            if (e.key === "ArrowUp") {
                e.preventDefault()
                setSelectedIndex(prev => (prev - 1 + (results.length + 4)) % (results.length + 4))
            }
            if (e.key === "Enter") {
                e.preventDefault()
                handleSelect()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, results, selectedIndex, onClose, handleSelect])

    // Search logic
    useEffect(() => {
        if (!query.trim()) {
            setResults([])
            return
        }

        const fetchResults = async () => {
            setIsLoading(true)
            try {
                // Search Patients
                const { data: patients } = await supabase
                    .from('patients')
                    .select('id, full_name')
                    .ilike('full_name', `%${query}%`)
                    .limit(3)

                // Search Doctors
                const { data: doctors } = await supabase
                    .from('doctors')
                    .select('id, name, specialty')
                    .ilike('name', `%${query}%`)
                    .limit(3)

                const combined: SearchResult[] = [
                    ...(patients || []).map((p: any) => ({
                        id: p.id,
                        name: p.full_name,
                        type: 'patient' as const,
                        icon: User,
                        category: 'Patients'
                    })),
                    ...(doctors || []).map((d: { id: string, name: string, specialty: string }) => ({
                        id: d.id,
                        name: d.name,
                        specialty: d.specialty,
                        type: 'doctor' as const,
                        icon: Stethoscope,
                        category: 'Clinical Staff'
                    }))
                ]
                setResults(combined)
            } catch (err) {
                console.error("Search failed:", err)
            } finally {
                setIsLoading(false)
            }
        }

        const timer = setTimeout(fetchResults, 300)
        return () => clearTimeout(timer)
    }, [query])

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-4 md:pt-[15vh] px-4 animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-[#B8A99A]/15 overflow-hidden flex flex-col animate-in slide-in-from-top-4 duration-300">
                {/* Search Header */}
                <div className="p-6 border-b border-[#B8A99A]/10 flex items-center gap-4">
                    <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gray-50 text-[#B8A99A]">
                        {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Search size={20} />}
                    </div>
                    <input
                        autoFocus
                        type="text"
                        placeholder="Search patients, doctors, or commands..."
                        className="flex-1 bg-transparent border-none outline-none text-lg font-bold text-charcoal placeholder:text-[#B8A99A]/40"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-100 border border-gray-200">
                        <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">ESC</span>
                    </div>
                </div>

                {/* Results Area */}
                <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
                    {query.trim() === "" ? (
                        <div className="p-4">
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-[#B8A99A] mb-4 px-2">Quick Shortcuts</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <ShortcutItem icon={Plus} label="New Registration" sub="Patient Intake" onClick={() => { router.push('/registration'); onClose(); }} />
                                <ShortcutItem icon={Calendar} label="Schedule Appointment" sub="Doctor Calendar" onClick={() => { router.push('/opd'); onClose(); }} />
                                <ShortcutItem icon={Users} label="Personnel Directory" sub="Staff Management" onClick={() => { router.push('/hr'); onClose(); }} />
                                <ShortcutItem icon={Settings} label="System Settings" sub="Admin Access" onClick={() => { router.push('/settings'); onClose(); }} />
                            </div>
                        </div>
                    ) : results.length > 0 ? (
                        <>
                            {results.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSelect()}
                                    className={cn(
                                        "w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left group",
                                        selectedIndex === idx ? "bg-[#FFCDA2]/10 border border-[#FFCDA2]" : "hover:bg-gray-50 border border-transparent"
                                    )}
                                >
                                    <div className={cn(
                                        "h-12 w-12 rounded-xl flex items-center justify-center shadow-sm",
                                        selectedIndex === idx ? "bg-[#FFCDA2] text-white" : "bg-gray-50 text-[#B8A99A]"
                                    )}>
                                        <item.icon size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-black text-charcoal">{item.name}</span>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-[#B8A99A] bg-gray-100 px-2 py-0.5 rounded-full">{item.category}</span>
                                        </div>
                                        <p className="text-[11px] font-medium text-[#B8A99A]">{item.specialty || "Patient File"}</p>
                                    </div>
                                    <ChevronRight size={16} className={cn("transition-transform", selectedIndex === idx ? "translate-x-1 text-[#FFCDA2]" : "text-[#B8A99A]/20")} />
                                </button>
                            ))}
                        </>
                    ) : (
                        <div className="p-12 text-center">
                            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-[#B8A99A] mb-4">
                                <Search size={32} strokeWidth={1} />
                            </div>
                            <p className="text-sm font-black text-charcoal">No results found for &quot;{query}&quot;</p>
                            <p className="text-[11px] font-medium text-[#B8A99A] mt-1">Try searching for a different name or category.</p>
                        </div>
                    )}
                </div>

                {/* Footer Info */}
                <div className="hidden md:flex p-4 border-t border-[#B8A99A]/10 bg-gray-50/50 items-center gap-8 justify-center">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">
                        <span className="bg-white px-2 py-0.5 rounded border border-gray-200 text-charcoal">↑↓</span> Navigate
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">
                        <span className="bg-white px-2 py-0.5 rounded border border-gray-200 text-charcoal">Enter</span> Select
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">
                        <span className="bg-white px-2 py-0.5 rounded border border-gray-200 text-charcoal">Esc</span> Close
                    </div>
                </div>
            </div>
        </div>
    )
}

function ShortcutItem({ icon: Icon, label, sub, onClick }: { icon: ElementType, label: string, sub: string, onClick: () => void }) {
    return (
        <button onClick={onClick} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#B8A99A]/10 hover:border-[#FFCDA2] hover:shadow-sm transition-all text-left">
            <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-[#B8A99A]">
                <Icon size={20} />
            </div>
            <div>
                <p className="text-sm font-black text-charcoal">{label}</p>
                <p className="text-[10px] font-medium text-[#B8A99A]">{sub}</p>
            </div>
        </button>
    )
}
