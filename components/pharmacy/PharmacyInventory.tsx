"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
    Search,
    Plus,
    Filter,
    AlertCircle,
    Box,
    Calendar,
    ShoppingCart,
    ArrowUpRight,
    ArrowDownRight,
    MoreVertical,
    Edit2,
    History,
    ScanLine,
    ChevronRight,
    TrendingUp,
    Package,
    Clock,
    ExternalLink,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"
import { useScopedData } from "@/hooks/useScopedData"
import { toast } from "sonner"
import { createInventoryTransaction } from "@/lib/data/supabase-queries"
import { useAuth } from "@/context/AuthContext"

// --- Small Components ---

const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-[28px] border border-[#B8A99A]/10 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
        <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110", color)}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{title}</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-black text-[#2D2D2D]">{value}</h3>
                {sub && <span className="text-[10px] font-bold text-red-500">{sub}</span>}
            </div>
        </div>
    </div>
)

const StockProgress = ({ current, total, status }: { current: number, total: number, status: string }) => {
    const percentage = Math.min((current / total) * 100, 100)
    const barColor = status === "Low" ? "bg-coral-500" : status === "Out" ? "bg-red-500" : "bg-[#FFCDA2]"

    return (
        <div className="w-24">
            <div className="flex justify-between text-[8px] font-black text-[#B8A99A] uppercase mb-1">
                <span>{current} pcs</span>
                <span>{total}</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-50">
                <div
                    className={cn("h-full rounded-full transition-all duration-1000", barColor)}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    )
}

// --- Main Dashboard ---

export function PharmacyInventory() {
    const { user } = useAuth()
    const { scopedInventory: inventory, isLoading: loading, refresh } = useScopedData()
    const [search, setSearch] = useState("")
    const [selectedCategory, setSelectedCategory] = useState("All Categories")

    const handleQuickAction = async (item: any, type: string, qty: number) => {
        if (!user) return
        try {
            await createInventoryTransaction({
                hospital_id: user.hospital_id,
                item_id: item.id,
                type: type,
                quantity: qty,
                reason: `${type} via Quick Action`,
                updated_by: user.id
            })
            toast.success(`Stock level updated for ${item.name}`)
            refresh()
        } catch (error) {
            toast.error("Failed to update stock")
        }
    }

    const categories = useMemo(() => {
        return Array.from(new Set(inventory.map(i => i.category))).sort()
    }, [inventory])

    const filteredInventory = useMemo(() => {
        return inventory.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                item.generic_name?.toLowerCase().includes(search.toLowerCase()) ||
                item.id.toLowerCase().includes(search.toLowerCase())
            const matchesCategory = selectedCategory === "All Categories" || item.category === selectedCategory
            return matchesSearch && matchesCategory
        })
    }, [inventory, search, selectedCategory])

    const stats = useMemo(() => {
        const totalItems = inventory.length
        const lowStock = inventory.filter(i => i.status === 'Low').length
        const outOfStock = inventory.filter(i => i.status === 'Out').length
        const expiringSoon = inventory.filter(i => {
            if (!i.expiry_date) return false
            const expiry = new Date(i.expiry_date)
            const thirtyDaysFromNow = new Date()
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
            return expiry <= thirtyDaysFromNow && expiry > new Date()
        }).length

        return {
            totalItems,
            lowStock: lowStock + outOfStock,
            expiringSoon,
            todayDispensed: 142 // Mocked for now until dispensing logs exist
        }
    }, [inventory])

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB] p-8 space-y-8 overflow-hidden">

            {/* Header Row */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D] mb-2">Pharmacy Inventory</h1>
                    <p className="text-sm text-[#B8A99A]">Manage drug stock levels, track expiries, and automate restocks.</p>
                </div>
                <div className="flex gap-4">
                    <button className="h-14 px-8 rounded-2xl bg-white border border-[#B8A99A]/15 text-[#2D2D2D] flex items-center gap-3 hover:bg-gray-50 transition-all font-bold text-sm shadow-sm">
                        <History size={18} /> Movement Logs
                    </button>
                    <button className="h-14 px-8 rounded-2xl bg-[#FFCDA2] text-white flex items-center gap-3 hover:bg-[#FFB070] transition-all font-bold text-sm shadow-xl shadow-[#FFCDA2]/20">
                        <Plus size={20} /> Add New Item
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-6">
                <StatCard title="Total SKU Count" value={stats.totalItems.toLocaleString()} icon={Box} color="bg-blue-50 text-blue-500" />
                <StatCard title="Alerts (Low/Out)" value={String(stats.lowStock)} sub="Action Required" icon={AlertCircle} color="bg-coral-50 text-coral-500" />
                <StatCard title="Expiring Soon" value={String(stats.expiringSoon)} sub="30 Days" icon={Clock} color="bg-amber-50 text-amber-500" />
                <StatCard title="Today Dispensed" value={String(stats.todayDispensed)} icon={Package} color="bg-[#FFCDA2]/10 text-[#FF9B85]" />
            </div>

            {/* Main Grid */}
            <div className="flex-1 flex gap-8 min-h-0">

                {/* Left Section: Inventory Table (65%) */}
                <div className="flex-[0.65] bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-sm flex flex-col overflow-hidden">

                    {/* Table Header / Filters */}
                    <div className="p-6 border-b border-[#B8A99A]/10 flex justify-between items-center bg-[#FDFCFB]/50">
                        <div className="flex gap-4 flex-1 max-w-lg">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by name, generic or SKU..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full h-11 pl-12 pr-12 rounded-xl border border-[#B8A99A]/20 bg-white text-sm outline-none focus:border-[#FFCDA2] transition-all"
                                />
                                <ScanLine className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B8A99A] cursor-pointer hover:text-[#2D2D2D]" size={18} />
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button className="h-11 px-4 rounded-xl border border-[#B8A99A]/20 bg-white text-[#B8A99A] hover:text-[#2D2D2D] transition-all">
                                <Filter size={18} />
                            </button>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="h-11 px-4 rounded-xl border border-[#B8A99A]/20 bg-white text-xs font-bold text-[#2D2D2D] outline-none"
                            >
                                <option>All Categories</option>
                                {categories.map(cat => (
                                    <option key={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Table Body */}
                    <div className="flex-1 overflow-y-auto scrollbar-hide relative">
                        {loading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px] z-20">
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="h-10 w-10 animate-spin text-[#FFCDA2]" />
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Auditing Stock...</p>
                                </div>
                            </div>
                        )}

                        <ResponsiveTable
                            data={filteredInventory}
                            keyField="id"
                            columns={[
                                {
                                    header: "Medication",
                                    className: "px-8 py-5",
                                    cell: (item: any) => (
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-[#2D2D2D]">{item.name}</span>
                                            <span className="text-[10px] text-[#B8A99A] font-medium">{item.genericName}</span>
                                        </div>
                                    )
                                },
                                {
                                    header: "Category",
                                    className: "px-6 py-5",
                                    cell: (item: any) => (
                                        <span className="px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-100 text-[9px] font-black text-[#B8A99A] uppercase">
                                            {item.category}
                                        </span>
                                    )
                                },
                                {
                                    header: "Stock Status",
                                    className: "px-6 py-5",
                                    cell: (item: any) => (
                                        <div className="flex items-center gap-4">
                                            <StockProgress current={item.stockLevel} total={item.stockLevel + 10} status={item.status} />
                                            {item.stockLevel <= item.reorderLevel && item.stockLevel > 0 && (
                                                <span className="h-2 w-2 rounded-full bg-coral-500 animate-pulse" />
                                            )}
                                        </div>
                                    )
                                },
                                {
                                    header: "Expiry",
                                    className: "px-6 py-5",
                                    cell: (item: any) => (
                                        <div className="flex flex-col">
                                            <span className={cn(
                                                "text-[11px] font-black",
                                                item.status === "Expiring" ? "text-amber-500" : "text-[#2D2D2D]"
                                            )}>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}</span>
                                            <span className="text-[9px] text-[#B8A99A] font-medium">PKR {item.unitPrice}</span>
                                        </div>
                                    )
                                },
                                {
                                    header: "Actions",
                                    className: "px-8 py-5 text-right",
                                    cell: (item: any) => (
                                        <div className="flex gap-2 justify-end">
                                            <button
                                                onClick={() => handleQuickAction(item, 'Stock In', 10)}
                                                className="h-8 px-3 rounded-lg bg-[#FFCDA2]/10 text-[#FF9B85] hover:bg-[#FFCDA2] hover:text-white transition-all text-[10px] font-bold"
                                            >
                                                Restock
                                            </button>
                                            <button className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D]"><Edit2 size={14} /></button>
                                        </div>
                                    )
                                }
                            ]}
                            renderMobileItem={(item: any) => (
                                <div className={cn(
                                    "bg-white p-4 rounded-2xl border border-[#B8A99A]/10 space-y-3 mb-3",
                                    item.status === "Out" && "bg-red-50/10 border-red-100"
                                )}>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-bold text-[#2D2D2D]">{item.name}</p>
                                            <p className="text-[10px] text-[#B8A99A]">{item.generic_name}</p>
                                        </div>
                                        <span className="px-2 py-1 rounded bg-gray-50 text-[9px] font-bold text-[#B8A99A] uppercase">{item.category}</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest mb-1.5">Stock Check</p>
                                            <StockProgress current={item.stock} total={item.total_stock} status={item.status} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest mb-1.5">Expiry</p>
                                            <span className={cn(
                                                "text-xs font-bold",
                                                item.status === "Expiring" ? "text-amber-500" : "text-[#2D2D2D]"
                                            )}>{item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : 'N/A'}</span>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-[#B8A99A]/10 flex justify-end gap-2">
                                        <button className="flex-1 h-9 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-xs"><Edit2 size={14} className="mr-2" /> Edit</button>
                                        <button className="flex-1 h-9 rounded-lg bg-[#FFCDA2] text-white hover:bg-[#FFB070] transition-all text-xs font-bold">Reorder Stock</button>
                                    </div>
                                </div>
                            )}
                        />
                    </div>
                </div>

                {/* Right Section: Sidebar (35%) */}
                <div className="flex-[0.35] space-y-6 overflow-y-auto scrollbar-hide pb-12">

                    {/* Low Stock Alerts */}
                    <div className="bg-white p-8 rounded-[32px] border border-[#B8A99A]/10 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Critical Alerts</h3>
                            <span className="h-5 px-2 rounded-full bg-red-50 text-red-500 text-[9px] font-black flex items-center justify-center">{inventory.filter(i => i.status !== "Normal").length} Actionable</span>
                        </div>
                        <div className="space-y-3">
                            {inventory.filter(i => i.status !== "Normal").slice(0, 5).map(item => (
                                <div key={item.id} className={cn(
                                    "p-4 rounded-2xl border-l-4 flex items-center justify-between group",
                                    item.status === "Low" ? "bg-coral-50/30 border-coral-500" :
                                        item.status === "Expiring" ? "bg-amber-50/30 border-amber-500" :
                                            "bg-red-50 border-red-500"
                                )}>
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-[#2D2D2D]">{item.name}</p>
                                        <p className="text-[10px] text-[#B8A99A] font-medium">{item.status === "Out" ? "Needs urgent refill" : "Threshold reached"}</p>
                                    </div>
                                    <button className="h-8 w-8 rounded-full bg-white shadow-sm flex items-center justify-center text-[#B8A99A] hover:text-[#FF9B85] transition-all scale-0 group-hover:scale-100">
                                        <ShoppingCart size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Reorder Panel */}
                    <div className="bg-[#2D2D2D] p-8 rounded-[32px] text-white space-y-6 shadow-xl shadow-charcoal/20">
                        <div>
                            <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-4">Quick Reorder</h3>
                            <div className="grid grid-cols-1 gap-3">
                                {inventory.filter(i => i.status === 'Out' || i.status === 'Low').slice(0, 3).map(item => (
                                    <div key={item.id} className="h-12 px-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all">
                                        <span className="text-xs font-bold">{item.name}</span>
                                        <Plus size={16} />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <button className="h-14 w-full rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all">
                            Procure Selected Items
                        </button>
                    </div>

                    {/* Stock Movement Trends */}
                    <div className="bg-white p-8 rounded-[32px] border border-[#B8A99A]/10 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Dispensing Velocity</h3>
                            <TrendingUp size={16} className="text-[#B8A99A]" />
                        </div>
                        <div className="h-32 flex items-end gap-2 px-2">
                            {[30, 45, 35, 60, 85, 70, 95].map((h, i) => (
                                <div key={i} className="flex-1 bg-gradient-to-t from-[#FFCDA2]/20 to-[#FFCDA2] rounded-t-lg relative group transition-all hover:scale-105">
                                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[8px] font-black text-[#2D2D2D] opacity-0 group-hover:opacity-100 transition-opacity">{h}%</div>
                                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between text-[8px] font-bold text-[#B8A99A] uppercase tracking-widest px-2">
                            <span>Mon</span>
                            <span>Sun</span>
                        </div>
                        <div className="flex items-center justify-center gap-4 pt-4 border-t border-[#B8A99A]/5">
                            <div className="flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#FFCDA2]" />
                                <span className="text-[9px] font-bold text-[#B8A99A]">IN</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                <span className="text-[9px] font-bold text-[#B8A99A]">OUT</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
