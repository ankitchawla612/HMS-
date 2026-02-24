"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
    Search,
    Plus,
    Filter,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    Eye,
    Phone,
    ChevronDown,
    ChevronUp,
    Calendar,
    Loader2,
    Users,
    Edit,
    Archive,
    Trash2,
    ArrowUpDown
} from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { getFieldAccess } from "@/lib/rbac"
import { supabase } from "@/lib/supabase"

const ITEMS_PER_PAGE = 20

export function PatientDirectory() {
    const { role } = useAuth()
    const router = useRouter()
    const [activeFilter, setActiveFilter] = useState("All")
    const [searchQuery, setSearchQuery] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [patients, setPatients] = useState<any[]>([])
    const [totalCount, setTotalCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [sortColumn, setSortColumn] = useState<string>('full_name')
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
    const [showFilters, setShowFilters] = useState(false)
    const [dateRange, setDateRange] = useState('last_30')
    const [department, setDepartment] = useState('All')
    const [showDateDropdown, setShowDateDropdown] = useState(false)
    const [showDeptDropdown, setShowDeptDropdown] = useState(false)
    const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null)
    const rowMenuRef = useRef<HTMLDivElement>(null)

    const filters = ["All", "Inpatient", "Outpatient", "Emergency"]

    // Close row action menu on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (rowMenuRef.current && !rowMenuRef.current.contains(e.target as Node)) {
                setActiveRowMenu(null)
            }
            // Also close dropdowns
            setShowDateDropdown(false)
            setShowDeptDropdown(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const toggleSort = (column: string) => {
        if (sortColumn === column) {
            setSortDirection(d => d === 'asc' ? 'desc' : 'asc')
        } else {
            setSortColumn(column)
            setSortDirection('asc')
        }
        setCurrentPage(1)
    }

    const dateRangeOptions = [
        { value: 'last_7', label: 'Last 7 Days' },
        { value: 'last_30', label: 'Last 30 Days' },
        { value: 'last_90', label: 'Last 90 Days' },
        { value: 'all', label: 'All Time' },
    ]

    const departmentOptions = ['All', 'General', 'Cardiology', 'Orthopedics', 'Neurology', 'Pediatrics', 'Emergency']

    const fetchPatients = useCallback(async () => {
        try {
            setLoading(true)
            let query = supabase
                .from('patients')
                .select('*', { count: 'exact' })
                .order(sortColumn, { ascending: sortDirection === 'asc' })

            // Apply Type Filter
            if (activeFilter !== "All") {
                query = query.eq('type', activeFilter)
            }

            // Apply Department Filter
            if (department !== 'All') {
                query = query.eq('department', department)
            }

            // Apply Date Range Filter
            if (dateRange !== 'all') {
                const days = dateRange === 'last_7' ? 7 : dateRange === 'last_30' ? 30 : 90
                const since = new Date()
                since.setDate(since.getDate() - days)
                query = query.gte('created_at', since.toISOString())
            }

            // Apply Search Query
            if (searchQuery) {
                query = query.or(`full_name.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`)
            }

            // Apply Pagination
            const from = (currentPage - 1) * ITEMS_PER_PAGE
            const to = from + ITEMS_PER_PAGE - 1
            query = query.range(from, to)

            const { data, count, error } = await query

            if (error) throw error
            setPatients(data || [])
            setTotalCount(count || 0)
        } catch (err) {
            console.error("Error fetching patients:", err)
        } finally {
            setLoading(false)
        }
    }, [currentPage, activeFilter, searchQuery, sortColumn, sortDirection, dateRange, department])

    useEffect(() => {
        fetchPatients()
    }, [fetchPatients])

    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE + 1
    const endIdx = Math.min(currentPage * ITEMS_PER_PAGE, totalCount)

    // Masking logic
    const maskData = (data: string, field: string) => {
        const access = getFieldAccess(role, field)
        if (access === "X") return "••••••••"
        if (access === "L") {
            if (field === "phone") return data.replace(/(\+?1?)\s?\((\d{3})\)\s?(\d{3})-(\d{4})/, "$1 ($2) •••-••••")
            return "••••••••"
        }
        return data
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return "N/A"
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const calculateAge = (dob: string) => {
        if (!dob) return "N/A"
        const birthDate = new Date(dob)
        const ageDifMs = Date.now() - birthDate.getTime()
        const ageDate = new Date(ageDifMs)
        return Math.abs(ageDate.getUTCFullYear() - 1970)
    }

    return (
        <div className="w-full space-y-6">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-[#2D2D2D]">Patient Directory</h1>
                    <p className="text-sm text-[#8A7A6A]">Manage and monitor system-wide patient records.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/registration')}
                        className="h-11 px-6 rounded-full bg-[#FFCDA2] text-white text-sm font-bold shadow-md shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center gap-2"
                    >
                        <Plus size={18} /> Add Patient
                    </button>
                    {loading && <Loader2 className="animate-spin text-[#FFCDA2] h-5 w-5" />}
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-[20px] shadow-[0_4px_25px_rgba(0,0,0,0.04)] overflow-hidden border border-[#B8A99A]/10">

                {/* Filter & Search Bar */}
                <div className="p-6 border-b border-[#B8A99A]/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 p-1 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-full">
                            {filters.map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => {
                                        setActiveFilter(filter)
                                        setCurrentPage(1)
                                    }}
                                    className={cn(
                                        "px-5 py-2 rounded-full text-xs font-bold transition-all",
                                        activeFilter === filter
                                            ? "bg-[#FFCDA2] text-white shadow-sm"
                                            : "text-[#B8A99A] hover:text-[#2D2D2D]"
                                    )}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-1 md:max-w-md items-center gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by name or phone..."
                                    className="w-full h-11 pl-11 pr-4 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-full text-sm outline-none focus:border-[#FFCDA2] transition-all"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value)
                                        setCurrentPage(1)
                                    }}
                                />
                            </div>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={cn(
                                    "h-11 px-4 rounded-full border flex items-center gap-2 text-[#2D2D2D] hover:bg-gray-50 transition-all",
                                    showFilters ? "border-[#FFCDA2] bg-[#FFF8F0]" : "border-[#B8A99A]/20"
                                )}
                            >
                                <Filter size={18} className={showFilters ? "text-[#FFCDA2]" : "text-[#B8A99A]"} />
                                <span className="text-sm font-bold">Filters</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-[#B8A99A]">
                        {/* Date Range Dropdown */}
                        <div className="relative">
                            <div
                                onClick={(e) => { e.stopPropagation(); setShowDateDropdown(!showDateDropdown); setShowDeptDropdown(false) }}
                                className="flex items-center gap-2 px-3 py-1.5 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-lg cursor-pointer hover:border-[#FFCDA2] transition-all"
                            >
                                <Calendar size={14} /> Date Range: {dateRangeOptions.find(o => o.value === dateRange)?.label} <ChevronDown size={14} />
                            </div>
                            {showDateDropdown && (
                                <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-[#B8A99A]/20 rounded-xl shadow-lg z-20 py-1 normal-case">
                                    {dateRangeOptions.map(opt => (
                                        <button
                                            key={opt.value}
                                            onClick={(e) => { e.stopPropagation(); setDateRange(opt.value); setShowDateDropdown(false); setCurrentPage(1) }}
                                            className={cn(
                                                "w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-[#FFF8F0] transition-colors",
                                                dateRange === opt.value ? "text-[#FFCDA2] bg-[#FFF8F0]" : "text-[#2D2D2D]"
                                            )}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/* Department Dropdown */}
                        <div className="relative">
                            <div
                                onClick={(e) => { e.stopPropagation(); setShowDeptDropdown(!showDeptDropdown); setShowDateDropdown(false) }}
                                className="flex items-center gap-2 px-3 py-1.5 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-lg cursor-pointer hover:border-[#FFCDA2] transition-all"
                            >
                                Department: {department} <ChevronDown size={14} />
                            </div>
                            {showDeptDropdown && (
                                <div className="absolute top-full left-0 mt-1 w-44 bg-white border border-[#B8A99A]/20 rounded-xl shadow-lg z-20 py-1 normal-case">
                                    {departmentOptions.map(dept => (
                                        <button
                                            key={dept}
                                            onClick={(e) => { e.stopPropagation(); setDepartment(dept); setShowDeptDropdown(false); setCurrentPage(1) }}
                                            className={cn(
                                                "w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-[#FFF8F0] transition-colors",
                                                department === dept ? "text-[#FFCDA2] bg-[#FFF8F0]" : "text-[#2D2D2D]"
                                            )}
                                        >
                                            {dept}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                {/* Table Section */}
                <div className="min-h-[400px] relative">
                    {loading && (
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                            <Loader2 className="animate-spin text-[#FFCDA2] h-8 w-8" />
                        </div>
                    )}

                    <ResponsiveTable
                        data={patients}
                        keyField="id"
                        columns={[
                            {
                                header: "Patient",
                                className: "w-[30%]",
                                cell: (p: any) => (
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-sm font-serif font-bold shadow-sm">
                                            {p.full_name?.split(' ').map((n: string) => n[0]).join('')}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#2D2D2D]">{p.full_name}</p>
                                            <p className="text-[10px] font-medium text-[#B8A99A] uppercase tracking-widest">ID: {p.id.slice(0, 8)}</p>
                                        </div>
                                    </div>
                                )
                            },
                            {
                                header: "Age/Gender",
                                cell: (p: any) => (
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-[#2D2D2D]">{calculateAge(p.dob)}y</span>
                                        <span className="text-[10px] text-[#B8A99A] font-black uppercase tracking-tighter">/ {p.gender}</span>
                                    </div>
                                )
                            },
                            {
                                header: "Contact",
                                cell: (p: any) => (
                                    <div className="flex items-center gap-2 text-sm text-[#2D2D2D] font-medium">
                                        <Phone size={14} className="text-[#B8A99A]" />
                                        {maskData(p.phone || "N/A", "phone")}
                                    </div>
                                )
                            },
                            {
                                header: "Registration",
                                cell: (p: any) => (
                                    <span className="text-sm text-[#2D2D2D] font-medium">{formatDate(p.created_at)}</span>
                                )
                            },
                            {
                                header: "Status",
                                cell: (p: any) => (
                                    <span className={cn(
                                        "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                        p.status === "Active" ? "bg-green-50 text-green-600" :
                                            p.status === "Discharged" ? "bg-gray-100 text-gray-500" : "bg-yellow-50 text-yellow-600"
                                    )}>
                                        {p.status}
                                    </span>
                                )
                            },
                            {
                                header: "Actions",
                                className: "text-right",
                                cell: (p: any) => (
                                    <div className="flex items-center justify-end gap-2 relative" ref={activeRowMenu === p.id ? rowMenuRef : undefined}>
                                        <Link
                                            href={`/patients/${p.id}/chart`}
                                            className="h-10 w-10 rounded-full border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-[#FFCDA2] hover:text-white hover:border-[#FFCDA2] transition-all"
                                        >
                                            <Eye size={16} />
                                        </Link>
                                        <button
                                            onClick={() => setActiveRowMenu(activeRowMenu === p.id ? null : p.id)}
                                            className="h-10 w-10 rounded-full border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-[#2D2D2D] hover:text-white hover:border-[#2D2D2D] transition-all"
                                        >
                                            <MoreVertical size={16} />
                                        </button>
                                        {activeRowMenu === p.id && (
                                            <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-[#B8A99A]/20 rounded-xl shadow-lg z-30 py-1">
                                                <button
                                                    onClick={() => { router.push(`/patients/${p.id}/chart`); setActiveRowMenu(null) }}
                                                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-2 transition-colors"
                                                >
                                                    <Edit size={14} /> Edit Patient
                                                </button>
                                                <button
                                                    onClick={() => { setActiveRowMenu(null) }}
                                                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#2D2D2D] hover:bg-[#FFF8F0] flex items-center gap-2 transition-colors"
                                                >
                                                    <Archive size={14} /> Archive
                                                </button>
                                                <button
                                                    onClick={() => { setActiveRowMenu(null) }}
                                                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-red-500 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                                >
                                                    <Trash2 size={14} /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )
                            }
                        ]}
                        renderMobileItem={(p: any) => (
                            <div className="bg-white p-5 rounded-2xl border border-[#B8A99A]/10 shadow-sm space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white font-serif font-bold shadow-sm">
                                            {p.full_name?.split(' ').map((n: string) => n[0]).join('')}
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#2D2D2D] text-lg">{p.full_name}</p>
                                            <p className="text-xs text-[#B8A99A] uppercase tracking-widest">ID: {p.id.slice(0, 8)}</p>
                                        </div>
                                    </div>
                                    <span className={cn(
                                        "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                        p.status === "Active" ? "bg-green-50 text-green-600" :
                                            p.status === "Discharged" ? "bg-gray-100 text-gray-500" : "bg-yellow-50 text-yellow-600"
                                    )}>
                                        {p.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4 py-3 border-y border-dashed border-[#B8A99A]/10">
                                    <div>
                                        <p className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest mb-1">Age / Gender</p>
                                        <p className="text-sm font-medium text-[#2D2D2D]">{calculateAge(p.dob)}y / {p.gender}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest mb-1">Registration</p>
                                        <p className="text-sm font-medium text-[#2D2D2D]">{formatDate(p.created_at)}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest mb-1">Contact</p>
                                        <div className="flex items-center gap-2 text-sm font-medium text-[#2D2D2D]">
                                            <Phone size={14} className="text-[#B8A99A]" />
                                            {maskData(p.phone || "N/A", "phone")}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <Link
                                        href={`/patients/${p.id}/chart`}
                                        className="flex-1 h-10 rounded-xl bg-[#FFCDA2] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#FFB070] transition-all"
                                    >
                                        <Eye size={16} /> View Chart
                                    </Link>
                                    <button className="h-10 w-10 rounded-xl border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-gray-50 transition-all">
                                        <MoreVertical size={18} />
                                    </button>
                                </div>
                            </div>
                        )}
                    />
                </div>

                {/* Pagination */}
                <div className="p-6 bg-[#FDFCFB] flex items-center justify-between border-t border-[#B8A99A]/10">
                    <p className="text-xs text-[#B8A99A] font-medium">
                        Showing <span className="text-[#2D2D2D] font-bold">{startIdx}-{endIdx}</span> of <span className="text-[#2D2D2D] font-bold">{totalCount}</span> Results
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            disabled={currentPage === 1 || loading}
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-white transition-all disabled:opacity-30"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let page: number
                            if (totalPages <= 5) {
                                page = i + 1
                            } else if (currentPage <= 3) {
                                page = i + 1
                            } else if (currentPage >= totalPages - 2) {
                                page = totalPages - 4 + i
                            } else {
                                page = currentPage - 2 + i
                            }

                            if (page < 1 || page > totalPages) return null
                            return (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={cn(
                                        "h-8 w-8 rounded-lg text-xs font-bold transition-all",
                                        currentPage === page
                                            ? "bg-[#FFCDA2] text-white shadow-sm shadow-[#FFCDA2]/20"
                                            : "border border-[#B8A99A]/20 text-[#B8A99A] hover:bg-white"
                                    )}
                                >
                                    {page}
                                </button>
                            )
                        })}
                        <button
                            disabled={currentPage === totalPages || totalPages === 0 || loading}
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-white transition-all disabled:opacity-30"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
