"use client"

import { useState, useEffect, useRef } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
    Search,
    Star,
    Clock,
    Users,
    Activity,
    ChevronRight,
    Calendar,
    Filter,
    MoreVertical,
    MapPin,
    Loader2,
    Mail,
    User
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"

interface Doctor {
    id: string
    name: string
    specialty: string
    department: string
    hospital_affiliation: string
    price_cash: string
    accepts_insurance: boolean
    rating: number
    experience: number
    appointments_today: number
    avg_wait_time: string
    satisfaction: number
    photo: string | null
    online: boolean
    email: string
    phone: string
    license: string
}

export function DoctorDirectory() {
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [activeDept, setActiveDept] = useState("All")
    const [searchQuery, setSearchQuery] = useState("")
    const [showFilters, setShowFilters] = useState(false)
    const [activeDocMenu, setActiveDocMenu] = useState<string | null>(null)
    const menuRef = useRef<HTMLDivElement>(null)
    const router = useRouter()

    // Close menus on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setActiveDocMenu(null)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    useEffect(() => {
        async function fetchDoctors() {
            try {
                const { data, error } = await supabase
                    .from('doctors')
                    .select('*')
                    .order('name');

                if (error) throw error;

                if (error) throw error;

                const mappedDoctors: Doctor[] = ((data || []) as any[]).map(d => ({
                    id: d.id,
                    name: d.name,
                    specialty: d.specialty,
                    department: d.department || 'General',
                    hospital_affiliation: d.hospital_affiliation || 'Kognith Health',
                    price_cash: d.price_cash || '$100',
                    accepts_insurance: d.accepts_insurance ?? true,
                    rating: d.rating || 4.5,
                    experience: d.experience || 5,
                    appointments_today: d.appointments_today || 0,
                    avg_wait_time: d.avg_wait_time || '15 min',
                    satisfaction: d.satisfaction || 95,
                    photo: d.photo,
                    online: d.online ?? false,
                    email: d.email || '',
                    phone: d.phone || '',
                    license: d.license || 'N/A'
                }));

                setDoctors(mappedDoctors);
            } catch (err) {
                console.error("Error fetching doctors:", err);
            } finally {
                setIsLoading(false);
            }
        }

        fetchDoctors();
    }, []);

    const departments = ["All", ...Array.from(new Set(doctors.map(d => d.department))).sort()]

    const filteredDoctors = doctors.filter(doc => {
        const matchesDept = activeDept === "All" || doc.department === activeDept
        const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.specialty.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesDept && matchesSearch
    })

    return (
        <div className="w-full space-y-8 p-8 bg-[#FDFCFB]/50 min-h-screen">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <p className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.4em]">Medical Staff</p>
                    <h1 className="text-4xl font-serif font-bold text-[#2D2D2D]">Our Doctors</h1>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name or specialty..."
                            className="w-full h-12 pl-12 pr-4 bg-white border border-[#B8A99A]/20 rounded-full text-sm outline-none focus:border-[#FFCDA2] shadow-sm transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "h-12 px-6 rounded-full border bg-white flex items-center gap-2 text-[#2D2D2D] transition-all font-bold text-sm",
                            showFilters ? "border-[#FFCDA2] bg-[#FFF8F0]" : "border-[#B8A99A]/20 hover:bg-gray-50"
                        )}
                    >
                        <Filter size={18} className={showFilters ? "text-[#FFCDA2]" : "text-[#B8A99A]"} />
                        Filters
                    </button>
                </div>
            </div>

            {/* Department Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pb-2">
                {departments.map(dept => (
                    <button
                        key={dept}
                        onClick={() => setActiveDept(dept)}
                        className={cn(
                            "px-6 py-2 rounded-full text-xs font-bold transition-all border",
                            activeDept === dept
                                ? "bg-[#FFCDA2] border-[#FFCDA2] text-white shadow-md shadow-[#FFCDA2]/20"
                                : "bg-white border-[#B8A99A]/10 text-[#B8A99A] hover:border-[#FFCDA2]/50 hover:text-[#2D2D2D]"
                        )}
                    >
                        {dept}
                    </button>
                ))}
            </div>

            {/* Doctors Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-40 gap-4">
                    <Loader2 className="animate-spin text-[#FF9B85]" size={40} />
                    <p className="text-xs font-black text-[#B8A99A] uppercase tracking-[0.2em]">Synchronizing Medical Staff...</p>
                </div>
            ) : filteredDoctors.length > 0 ? (

                <ResponsiveTable
                    data={filteredDoctors}
                    keyField="id"
                    columns={[
                        {
                            header: "Doctor Profile",
                            className: "p-4 w-[30%]",
                            cell: (doc: any) => (
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/20 flex items-center justify-center text-xs font-bold text-[#FF9B85]">
                                        {doc.name.split(' ').map((n: string) => n.replace('Dr.', '').trim()[0]).join('')}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-bold text-[#2D2D2D]">{doc.name}</p>
                                            <div className={cn("h-2 w-2 rounded-full", doc.online ? "bg-green-500" : "bg-gray-300")} />
                                        </div>
                                        <p className="text-[10px] text-[#B8A99A] font-medium">{doc.specialty}</p>
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: "Department",
                            className: "p-4",
                            cell: (doc: any) => (
                                <span className="px-2.5 py-1 rounded-full bg-gray-50 border border-gray-100 text-[9px] font-black text-[#B8A99A] uppercase">
                                    {doc.department}
                                </span>
                            )
                        },
                        {
                            header: "Stats",
                            className: "p-4",
                            cell: (doc: any) => (
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-1">
                                        <Star size={12} className="fill-[#FFCDA2] text-[#FFCDA2]" />
                                        <span className="text-xs font-bold text-[#2D2D2D]">{doc.rating}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Activity size={12} className="text-[#B8A99A]" />
                                        <span className="text-xs font-bold text-[#2D2D2D]">{doc.experience}y</span>
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: "Actions",
                            className: "p-4 text-right",
                            cell: (doc: any) => (
                                <div className="flex justify-end gap-2 relative" ref={activeDocMenu === doc.id ? menuRef : undefined}>
                                    <button
                                        onClick={() => toast.success('Booking initiated', { description: `Redirecting to book with ${doc.name}...` })}
                                        className="h-8 px-4 bg-[#FFCDA2] text-white rounded-lg text-[10px] font-bold shadow-sm hover:bg-[#FFB070] transition-all flex items-center gap-1"
                                    >
                                        <Calendar size={12} /> Book
                                    </button>
                                    <button
                                        onClick={() => setActiveDocMenu(activeDocMenu === doc.id ? null : doc.id)}
                                        className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-gray-50 transition-all"
                                    >
                                        <MoreVertical size={14} />
                                    </button>
                                    {activeDocMenu === doc.id && (
                                        <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-[#B8A99A]/20 rounded-xl shadow-lg z-30 py-1">
                                            <button
                                                onClick={() => { toast.info(`Viewing ${doc.name}'s profile`); setActiveDocMenu(null) }}
                                                className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-2 transition-colors"
                                            >
                                                <User size={14} /> View Profile
                                            </button>
                                            <button
                                                onClick={() => { toast.info(`Opening message to ${doc.name}`); setActiveDocMenu(null) }}
                                                className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-2 transition-colors"
                                            >
                                                <Mail size={14} /> Send Message
                                            </button>
                                            <button
                                                onClick={() => { toast.info(`Viewing ${doc.name}'s schedule`); setActiveDocMenu(null) }}
                                                className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-2 transition-colors"
                                            >
                                                <Calendar size={14} /> View Schedule
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )
                        }
                    ]}
                    renderMobileItem={(doc: any) => (
                        <div
                            key={doc.id}
                            className="group bg-white rounded-[20px] shadow-[0_4px_25px_rgba(0,0,0,0.04)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] transition-all overflow-hidden border border-[#B8A99A]/10 flex flex-col items-center p-6 text-center transform hover:-translate-y-1"
                        >
                            {/* Top Gradient Header */}
                            <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#FFCDA2]/10 to-transparent pointer-events-none" />

                            <div className="relative mb-6">
                                <div className="h-24 w-24 rounded-full bg-[#FFF8F0] border-2 border-[#FFCDA2] p-1 shadow-inner">
                                    <div className="h-full w-full rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-2xl font-serif font-bold">
                                        {doc.name.split(' ').map((n: string) => n.replace('Dr.', '').trim()[0]).join('')}
                                    </div>
                                </div>
                                <div className={cn(
                                    "absolute bottom-1 right-1 h-5 w-5 rounded-full border-4 border-white",
                                    doc.online ? "bg-green-500" : "bg-gray-300"
                                )} />
                            </div>

                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-1">{doc.name}</h3>

                            <div className="flex flex-col items-center gap-2 mb-4">
                                <span className="px-4 py-1 rounded-full bg-[#FFF8F0] text-[10px] font-bold text-[#FF9B85] uppercase tracking-wider">
                                    {doc.specialty}
                                </span>
                                <span className="text-xs text-[#B8A99A] font-medium flex items-center gap-1.5">
                                    <MapPin size={12} /> {doc.department} Dept.
                                </span>
                            </div>

                            <div className="flex items-center gap-1 mb-2">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        size={14}
                                        className={cn(i < doc.rating ? "text-[#FFCDA2] fill-[#FFCDA2]" : "text-gray-200")}
                                    />
                                ))}
                                <span className="text-[10px] font-bold text-[#2D2D2D] ml-1">{doc.rating}</span>
                            </div>

                            <div className="mb-6">
                                <span className="px-3 py-1 rounded-lg bg-gray-50 border border-gray-100 text-[10px] font-bold text-[#B8A99A] uppercase">
                                    {doc.experience} Years Exp.
                                </span>
                            </div>

                            {/* Quick Stats Row */}
                            <div className="w-full grid grid-cols-3 gap-2 py-4 border-y border-[#B8A99A]/10 mb-6">
                                <div className="flex flex-col items-center">
                                    <span className="text-sm font-bold text-[#2D2D2D]">{doc.appointments_today}</span>
                                    <span className="text-[9px] text-[#B8A99A] uppercase font-bold tracking-tighter">Appts Today</span>
                                </div>
                                <div className="flex flex-col items-center border-x border-[#B8A99A]/10 px-2">
                                    <span className="text-sm font-bold text-[#2D2D2D]">{doc.avg_wait_time}</span>
                                    <span className="text-[9px] text-[#B8A99A] uppercase font-bold tracking-tighter">Wait Time</span>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-sm font-bold text-[#2D2D2D]">{doc.satisfaction}%</span>
                                    <span className="text-[9px] text-[#B8A99A] uppercase font-bold tracking-tighter">Patient Sat.</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="w-full flex flex-col gap-3">
                                <button
                                    onClick={() => toast.info('View Schedule', { description: `Viewing ${doc.name}'s schedule` })}
                                    className="w-full h-11 bg-[#FFCDA2] text-white rounded-xl text-xs font-bold shadow-lg shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-2"
                                >
                                    <Calendar size={16} /> View Schedule
                                </button>
                                <button
                                    onClick={() => toast.success('Booking initiated', { description: `Booking appointment with ${doc.name}` })}
                                    className="w-full h-11 bg-white text-[#FF9B85] border-2 border-[#FFCDA2]/30 rounded-xl text-xs font-bold hover:bg-[#FFF8F0] transition-all"
                                >
                                    Book Appointment
                                </button>
                            </div>
                        </div>
                    )}
                />
            ) : (
                <div className="flex flex-col items-center justify-center py-40 text-center">
                    <Users size={48} className="text-[#B8A99A]/20 mb-4" />
                    <h3 className="text-lg font-serif font-bold text-[#2D2D2D]">No Doctors Found</h3>
                    <p className="text-sm text-[#B8A99A]">Adjust your filters or search query to find staff.</p>
                </div>
            )}
        </div>
    )
}
