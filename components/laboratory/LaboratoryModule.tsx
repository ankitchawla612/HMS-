"use client"

import { useState, useMemo, useCallback } from "react"
import { toast } from "sonner"
import {
    Search,
    FlaskConical,
    Clock,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    ChevronDown,
    Filter,
    Plus,
    FileText,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
    Printer,
    Download,
    Share2,
    X,
    User,
    History
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useLabData } from "@/hooks/useLabData"

// --- Types ---

interface Test {
    id: string
    name: string
    category: string
    price: number
}

interface LabResult {
    id: string
    patientName: string
    testName: string
    date: string
    status: "Pending" | "Processing" | "Ready" | "Delivered"
    value?: number
    unit?: string
    refRange?: string
    trend?: "up" | "down" | "stable"
    isCritical?: boolean
    isAbnormal?: "High" | "Low" | "Normal"
}

// --- Small Components ---
function StatusPill({ status }: { status: LabResult["status"] }) {
    const styles: Record<string, string> = {
        Pending: "bg-[#FFCDA2]/10 text-[#2D2D2D]",
        Processing: "bg-blue-50 text-blue-600",
        Ready: "bg-[#7FB685]/10 text-[#7FB685]",
        Delivered: "bg-[#B8A99A]/10 text-[#B8A99A]"
    }
    return (
        <span className={cn(
            "text-[9px] font-black uppercase tracking-[0.15em] px-3 py-1 rounded-full",
            styles[status] || "bg-gray-100 text-gray-500"
        )}>
            {status}
        </span>
    )
}

// --- Main Module ---
export function LaboratoryModule() {
    const { labResults: rawLabResults, isLoading } = useLabData()

    // Map Supabase lab results to component shape
    const labResults: LabResult[] = (rawLabResults || []).slice(0, 20).map((r: any) => ({
        id: r.id,
        patientName: r.patient_name || 'Patient',
        testName: r.test_name,
        date: r.created_at?.split('T')[0] || '',
        status: r.status || 'Pending',
        value: r.value,
        unit: r.unit,
        refRange: r.ref_range,
        trend: r.trend?.toLowerCase() as any,
        isCritical: r.is_critical,
        isAbnormal: r.is_abnormal as any,
    }))

    // Generate test catalog from unique categories in lab results
    const testCategories = [...new Set(rawLabResults.map((r: any) => r.category).filter(Boolean))]
    const TEST_CATALOG: Record<string, Test[]> = {}
    testCategories.forEach((cat, i) => {
        TEST_CATALOG[cat as string] = [
            { id: `TC-${i}-1`, name: `Basic ${cat} Panel`, category: cat as string, price: 500 },
            { id: `TC-${i}-2`, name: `Comprehensive ${cat} Panel`, category: cat as string, price: 1200 },
        ]
    })
    const [activeTab, setActiveTab] = useState<"Order" | "Results">("Order")
    const [search, setSearch] = useState("")
    const [selectedTests, setSelectedTests] = useState<Test[]>([])
    const [isUrgent, setIsUrgent] = useState(false)
    const [selectedResult, setSelectedResult] = useState<LabResult | null>(null)
    const [showFilters, setShowFilters] = useState(false)
    const [resultTimeFilter, setResultTimeFilter] = useState<'30d' | 'all'>('30d')
    const [selectedPatient, setSelectedPatient] = useState<string>("")

    const toggleTest = (test: Test) => {
        if (selectedTests.find(t => t.id === test.id)) {
            setSelectedTests(selectedTests.filter(t => t.id !== test.id))
        } else {
            setSelectedTests([...selectedTests, test])
        }
    }

    const toggleCategory = useCallback((tests: Test[]) => {
        const allSelected = tests.every(t => selectedTests.find(s => s.id === t.id))
        if (allSelected) {
            setSelectedTests(prev => prev.filter(s => !tests.find(t => t.id === s.id)))
        } else {
            setSelectedTests(prev => {
                const newTests = tests.filter(t => !prev.find(s => s.id === t.id))
                return [...prev, ...newTests]
            })
        }
    }, [selectedTests])

    const handleSubmitOrder = useCallback(() => {
        toast.success('Lab order submitted!', {
            description: `${selectedTests.length} test(s) ordered${isUrgent ? ' (URGENT)' : ''}. Total: $${totalPrice}`
        })
        setSelectedTests([])
        setIsUrgent(false)
    }, [selectedTests, isUrgent])

    const totalPrice = selectedTests.reduce((sum, t) => sum + t.price, 0)

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB]">

            {/* Header & Tabs */}
            <div className="bg-white px-8 pt-8 border-b border-[#B8A99A]/10">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">Laboratory Module</h1>
                        <p className="text-xs text-[#8A7A6A]">Order clinical tests and track patient diagnostics.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={16} />
                            <input
                                type="text"
                                placeholder="Find patient..."
                                value={selectedPatient}
                                onChange={(e) => setSelectedPatient(e.target.value)}
                                className={cn(
                                    "h-10 pl-10 pr-4 rounded-xl border bg-gray-50/50 text-sm focus:border-[#FFCDA2] outline-none transition-all w-64",
                                    selectedPatient ? "border-[#FFCDA2] bg-[#FFF8F0]" : "border-[#B8A99A]/20"
                                )}
                            />
                        </div>
                        <button className="h-10 w-10 rounded-xl bg-white border border-[#B8A99A]/20 flex items-center justify-center text-[#2D2D2D] hover:bg-gray-50 transition-all">
                            <History size={18} />
                        </button>
                    </div>
                </div>

                <div className="flex gap-8">
                    {["Order", "Results"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={cn(
                                "pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all relative",
                                activeTab === tab ? "text-[#FF9B85]" : "text-[#B8A99A] hover:text-[#2D2D2D]"
                            )}
                        >
                            {tab} {tab === "Order" ? "Tests" : "History"}
                            {activeTab === tab && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF9B85] rounded-full" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Patient Selection Banner */}
                {activeTab === "Order" && !selectedPatient && (
                    <div className="mx-8 mt-6 p-4 rounded-2xl bg-[#FFF8F0] border border-[#FFCDA2]/30 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#FFCDA2]/20 flex items-center justify-center flex-shrink-0">
                            <User size={20} className="text-[#FF9B85]" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-[#2D2D2D]">Select a patient first</p>
                            <p className="text-[10px] text-[#8A7A6A] font-medium">Use the search bar above to find and select a patient before ordering tests.</p>
                        </div>
                    </div>
                )}

                {activeTab === "Order" && selectedPatient && (
                    <div className="mx-8 mt-6 p-3 rounded-2xl bg-green-50 border border-green-100 flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                            <CheckCircle2 size={16} className="text-green-600" />
                        </div>
                        <p className="text-xs font-bold text-green-700">Ordering for: <span className="font-black">{selectedPatient}</span></p>
                        <button onClick={() => setSelectedPatient("")} className="ml-auto text-green-500 hover:text-green-700">
                            <X size={14} />
                        </button>
                    </div>
                )}

                <div className="flex-1 flex overflow-hidden">

                    {activeTab === "Order" ? (
                        <>
                            {/* --- Order View: Left (Catalog) --- */}
                            <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
                                <div className="max-w-4xl mx-auto space-y-8">

                                    {/* Search & Filter */}
                                    <div className="flex gap-4">
                                        <div className="relative flex-1 max-w-xl">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                            <input
                                                type="text"
                                                placeholder="Search test catalog (e.g. CBC, Lipid, Blood...)"
                                                className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#B8A99A]/15 shadow-sm outline-none focus:border-[#FFCDA2] transition-colors text-sm font-medium"
                                            />
                                        </div>
                                        <button
                                            onClick={() => setShowFilters(!showFilters)}
                                            className={cn(
                                                "h-14 px-6 rounded-2xl bg-white border text-[#2D2D2D] flex items-center gap-3 transition-all",
                                                showFilters ? "border-[#FFCDA2] bg-[#FFF8F0]" : "border-[#B8A99A]/15 hover:bg-gray-50"
                                            )}
                                        >
                                            <Filter size={18} />
                                            <span className="text-xs font-bold">Filters</span>
                                        </button>
                                    </div>

                                    {/* Categories */}
                                    {Object.entries(TEST_CATALOG).map(([category, tests]) => (
                                        <div key={category} className="space-y-4">
                                            <div className="flex items-center justify-between border-b border-[#B8A99A]/10 pb-2">
                                                <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">{category} Tests</h3>
                                                <button
                                                    onClick={() => toggleCategory(tests)}
                                                    className="text-[10px] font-bold text-[#FF9B85] hover:text-[#FFB070] transition-colors"
                                                >
                                                    {tests.every(t => selectedTests.find(s => s.id === t.id)) ? 'Deselect All' : 'Select All'}
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                {tests.map(test => (
                                                    <div
                                                        key={test.id}
                                                        onClick={() => toggleTest(test)}
                                                        className={cn(
                                                            "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group",
                                                            selectedTests.find(t => t.id === test.id)
                                                                ? "bg-[#FFCDA2]/5 border-[#FFCDA2] shadow-sm"
                                                                : "bg-white border-[#B8A99A]/10 hover:border-[#B8A99A]/30"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "h-5 w-5 rounded-md border-2 flex items-center justify-center transition-all",
                                                            selectedTests.find(t => t.id === test.id)
                                                                ? "bg-[#FFCDA2] border-[#FFCDA2]"
                                                                : "bg-white border-[#B8A99A]/20"
                                                        )}>
                                                            {selectedTests.find(t => t.id === test.id) && <CheckCircle2 size={12} className="text-white" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-bold text-[#2D2D2D]">{test.name}</p>
                                                            <p className="text-[10px] text-[#8A7A6A] font-medium">Results in 24-48 hrs</p>
                                                        </div>
                                                        <p className="text-xs font-black text-[#2D2D2D]">${test.price}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* --- Order View: Right (Summary Sidebar) --- */}
                            <div className="w-[360px] bg-white border-l border-[#B8A99A]/10 p-8 flex flex-col">
                                <h2 className="text-lg font-serif font-bold text-[#2D2D2D] mb-6 flex items-center gap-3">
                                    <FileText size={20} className="text-[#FF9B85]" />
                                    Order Summary
                                </h2>

                                <div className="flex-1 overflow-y-auto space-y-4 scrollbar-hide pb-4">
                                    {selectedTests.map(test => (
                                        <div key={test.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FDFCFB] border border-[#B8A99A]/10 animate-in slide-in-from-right-2 duration-300">
                                            <div>
                                                <p className="text-xs font-bold text-[#2D2D2D]">{test.name}</p>
                                                <p className="text-[9px] text-[#B8A99A]">{test.category}</p>
                                            </div>
                                            <button onClick={() => toggleTest(test)} className="h-6 w-6 rounded-md hover:bg-red-50 hover:text-red-500 text-[#B8A99A] flex items-center justify-center transition-colors">
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    {selectedTests.length === 0 && (
                                        <div className="h-32 rounded-2xl border-2 border-dashed border-[#B8A99A]/10 flex flex-col items-center justify-center text-[#B8A99A]">
                                            <FlaskConical size={24} className="mb-2 opacity-30" />
                                            <p className="text-[10px] font-black uppercase tracking-widest opacity-50">No Tests Selected</p>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-6 border-t border-[#B8A99A]/10 space-y-6">

                                    {/* Priority */}
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                                        <div className="flex gap-2 items-center">
                                            <Clock size={16} className="text-[#B8A99A]" />
                                            <span className="text-xs font-bold text-[#2D2D2D]">Priority Level</span>
                                        </div>
                                        <button
                                            onClick={() => setIsUrgent(!isUrgent)}
                                            className={cn(
                                                "flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase transition-all",
                                                isUrgent ? "bg-red-50 text-red-500 border border-red-100" : "bg-white text-[#B8A99A] border border-[#B8A99A]/20"
                                            )}
                                        >
                                            {isUrgent ? <AlertCircle size={10} /> : null}
                                            {isUrgent ? "Urgent" : "Normal"}
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center px-1">
                                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Selected Items</span>
                                            <span className="text-xs font-bold text-[#2D2D2D]">{selectedTests.length}</span>
                                        </div>
                                        <div className="flex justify-between items-center px-1">
                                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Total Estimated</span>
                                            <span className="text-lg font-black text-[#FF9B85]">${totalPrice}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleSubmitOrder}
                                        className="h-14 w-full rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                                        disabled={selectedTests.length === 0}
                                    >
                                        Submit Lab Order
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        /* --- Results View: Timeline List --- */
                        <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
                            <div className="max-w-4xl mx-auto space-y-6">
                                <div className="flex items-center justify-between border-b border-[#B8A99A]/10 pb-4">
                                    <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Recent Diagnostic Reports</h3>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setResultTimeFilter('30d')}
                                            className={cn("px-3 py-1 text-[10px] font-bold rounded-lg", resultTimeFilter === '30d' ? "text-[#FF9B85] bg-[#FFCDA2]/10" : "text-[#B8A99A]")}
                                        >
                                            Last 30 Days
                                        </button>
                                        <button
                                            onClick={() => setResultTimeFilter('all')}
                                            className={cn("px-3 py-1 text-[10px] font-bold rounded-lg", resultTimeFilter === 'all' ? "text-[#FF9B85] bg-[#FFCDA2]/10" : "text-[#B8A99A]")}
                                        >
                                            All
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-4">
                                    {labResults.map((result) => (
                                        <div
                                            key={result.id}
                                            className="group relative p-6 bg-white rounded-3xl border border-[#B8A99A]/10 hover:border-[#FFCDA2] transition-all flex items-center shadow-sm hover:shadow-md"
                                        >
                                            <div className={cn(
                                                "h-12 w-12 rounded-2xl flex items-center justify-center mr-6",
                                                result.status === "Ready" ? "bg-[#FFCDA2]/10 text-[#FF9B85]" : "bg-gray-50 text-gray-400"
                                            )}>
                                                <FlaskConical size={24} />
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h4 className="font-serif font-bold text-[#2D2D2D]">{result.testName}</h4>
                                                    {result.isCritical && (
                                                        <span className="animate-pulse flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 uppercase text-[9px] font-black text-red-500">
                                                            <AlertCircle size={10} /> Critical
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex gap-4 items-center">
                                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#B8A99A]">
                                                        <User size={12} /> {result.patientName}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#B8A99A]">
                                                        <Clock size={12} /> Ordered: {result.date}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-8 pr-4">
                                                <StatusPill status={result.status} />
                                                {result.status === "Ready" && (
                                                    <div className="text-right min-w-[100px]">
                                                        <p className={cn(
                                                            "text-sm font-black transition-colors",
                                                            result.isAbnormal === "High" ? "text-coral-500" : result.isAbnormal === "Low" ? "text-blue-500" : "text-[#FF9B85]"
                                                        )}>
                                                            {result.value} {result.unit}
                                                        </p>
                                                        <p className="text-[9px] font-bold text-[#B8A99A] uppercase tracking-tighter">Normal: {result.refRange}</p>
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => result.status === "Ready" && setSelectedResult(result)}
                                                className={cn(
                                                    "h-10 px-6 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                                                    result.status === "Ready"
                                                        ? "bg-[#FFCDA2] text-white hover:bg-[#FFB070] shadow-lg shadow-[#FFCDA2]/20"
                                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                )}
                                            >
                                                View Report <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* --- Detailed Result Modal --- */}
            {selectedResult && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#2D2D2D]/60 backdrop-blur-sm animate-in fade-in" onClick={() => setSelectedResult(null)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">

                        {/* Modal Header */}
                        <div className="p-8 pb-0 flex justify-between items-start">
                            <div className="flex items-center gap-6">
                                <div className="h-16 w-16 rounded-[24px] bg-[#FFCDA2]/10 text-[#FF9B85] flex items-center justify-center">
                                    <FlaskConical size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">{selectedResult.testName}</h2>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-[#8A7A6A] uppercase tracking-widest">{selectedResult.patientName}</span>
                                        <span className="w-1 h-1 rounded-full bg-[#B8A99A]/30" />
                                        <span className="text-[10px] font-black text-[#8A7A6A] uppercase tracking-widest">{selectedResult.date}</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setSelectedResult(null)} className="h-10 w-10 text-[#B8A99A] hover:text-[#2D2D2D]">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-10 space-y-10">

                            {/* Main Value Display */}
                            <div className="relative p-10 rounded-[32px] bg-white border border-[#B8A99A]/15 overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-charcoal scale-150 rotate-12 transition-transform group-hover:rotate-0 duration-700">
                                    <FlaskConical size={120} />
                                </div>

                                <div className="flex items-end gap-6 relative z-10">
                                    <div>
                                        <p className="text-[10px] font-black text-[#8A7A6A] uppercase tracking-[0.2em] mb-3">Measured Result</p>
                                        <div className="flex items-baseline gap-4">
                                            <span className={cn(
                                                "text-6xl font-black transition-colors leading-none",
                                                selectedResult.isAbnormal === "High" ? "text-[#FF9B85]" : selectedResult.isAbnormal === "Low" ? "text-blue-500" : "text-[#2D2D2D]"
                                            )}>{selectedResult.value}</span>
                                            <span className="text-xl font-bold text-[#8A7A6A]">{selectedResult.unit}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 pb-2">
                                        {selectedResult.isAbnormal === "High" && (
                                            <div className="flex items-center gap-2 text-coral-500 font-bold bg-coral-50 px-3 py-1 rounded-full text-xs">
                                                <ArrowUpRight size={16} /> Above Normal
                                            </div>
                                        )}
                                        {selectedResult.isAbnormal === "Low" && (
                                            <div className="flex items-center gap-2 text-blue-500 font-bold bg-blue-50 px-3 py-1 rounded-full text-xs">
                                                <ArrowDownRight size={16} /> Below Normal
                                            </div>
                                        )}
                                        {selectedResult.isAbnormal === "Normal" && (
                                            <div className="flex items-center gap-2 text-green-500 font-bold bg-green-50 px-3 py-1 rounded-full text-xs">
                                                <CheckCircle2 size={16} /> Within Range
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-between items-center pt-8 border-t border-[#B8A99A]/10">
                                    <div className="space-y-1">
                                        <p className="text-[9px] font-black text-[#8A7A6A] uppercase tracking-widest">Reference Interval</p>
                                        <p className="text-sm font-bold text-[#2D2D2D]">{selectedResult.refRange} {selectedResult.unit}</p>
                                    </div>
                                    {selectedResult.trend && (
                                        <div className="text-right">
                                            <p className="text-[9px] font-black text-[#8A7A6A] uppercase tracking-widest">7D Trend</p>
                                            <p className="text-sm font-bold text-[#FF9B85] flex items-center justify-end gap-1">
                                                {selectedResult.trend === "up" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                                Increasing
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Mock Trend Chart */}
                            <div className="space-y-4">
                                <h4 className="text-[10px] font-black text-[#8A7A6A] uppercase tracking-[0.2em] flex items-center gap-2">
                                    <BarChart3 size={14} /> Historical Trends
                                </h4>
                                <div className="h-24 w-full flex items-end gap-1 px-2 relative">
                                    <div className="absolute inset-0 flex flex-col justify-between py-2 border-l border-[#B8A99A]/20 pointer-events-none">
                                        <div className="w-full border-t border-dashed border-[#B8A99A]/10" />
                                        <div className="w-full border-t border-dashed border-[#B8A99A]/10" />
                                        <div className="w-full border-t border-dashed border-[#B8A99A]/10" />
                                    </div>
                                    {[45, 62, 58, 70, 85, 92, 88, 105, 126].map((h, i) => (
                                        <div key={i} className="flex-1 bg-gradient-to-t from-[#FFCDA2]/30 to-[#FFCDA2] rounded-t-sm transition-all hover:opacity-80 cursor-pointer" style={{ height: `${h}%` }} />
                                    ))}
                                </div>
                                <div className="flex justify-between px-2 text-[8px] font-bold text-[#8A7A6A] uppercase tracking-widest">
                                    <span>Oct 2025</span>
                                    <span>Recent (Feb 2026)</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-3 gap-4">
                                <button
                                    onClick={() => window.print()}
                                    className="h-14 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] font-bold text-xs flex items-center justify-center gap-3 hover:bg-white hover:text-[#2D2D2D] transition-all"
                                >
                                    <Printer size={18} /> Print
                                </button>
                                <button
                                    onClick={() => {
                                        const content = `Lab Report\n${selectedResult.testName}\nPatient: ${selectedResult.patientName}\nDate: ${selectedResult.date}\nResult: ${selectedResult.value} ${selectedResult.unit}\nRef: ${selectedResult.refRange}\nStatus: ${selectedResult.isAbnormal}`
                                        const blob = new Blob([content], { type: 'text/plain' })
                                        const url = URL.createObjectURL(blob)
                                        const a = document.createElement('a')
                                        a.href = url
                                        a.download = `lab_report_${selectedResult.id}.txt`
                                        a.click()
                                        URL.revokeObjectURL(url)
                                        toast.success('Report downloaded')
                                    }}
                                    className="h-14 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] font-bold text-xs flex items-center justify-center gap-3 hover:bg-white hover:text-[#2D2D2D] transition-all"
                                >
                                    <Download size={18} /> Download
                                </button>
                                <button
                                    onClick={() => toast.success('Sent to EMR', { description: `Report for ${selectedResult.patientName} shared with Electronic Medical Records.` })}
                                    className="h-14 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] font-bold text-xs flex items-center justify-center gap-3 hover:bg-white hover:text-[#2D2D2D] transition-all"
                                >
                                    <Share2 size={18} /> Send to EMR
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function Pill(props: any) {
    return <Clock {...props} />
}
