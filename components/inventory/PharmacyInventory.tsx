"use client"

import {
    Search,
    AlertCircle,
    TrendingDown,
    Package,
    Filter,
    Download,
    Clock,
    Plus,
    Activity
} from "lucide-react"
import { cn } from "@/lib/utils"
import { usePharmacyData } from "@/hooks/usePharmacyData"

export default function PharmacyInventory() {
    const { inventory: rawInventory, isLoading } = usePharmacyData()

    // Map Supabase inventory to component shape
    const INVENTORY = rawInventory.map((item: any) => ({
        id: item.id,
        name: item.name,
        stock: item.stock || 0,
        unit: item.category === 'IV Fluid' ? 'Bot' : 'Tabs',
        doc: item.reorder_level ? Math.round((item.stock || 0) / Math.max(item.reorder_level / 30, 1)) : 30,
        status: item.status === 'Critical' ? 'Emergency' : item.status === 'Low Stock' ? 'Low Stock' : item.stock && item.stock > 500 ? 'Optimal' : 'Normal',
        class: item.category || 'General',
    })).slice(0, 20)

    if (isLoading) {
        return (
            <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-[0_4px_40px_rgba(0,0,0,0.03)] p-16 flex items-center justify-center">
                <div className="animate-pulse text-[#B8A99A] text-sm">Loading inventory...</div>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-[0_4px_40px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="p-8 border-b border-[#B8A99A]/10 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#FDFCFB]/50">
                <div>
                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Stock Intelligence</h2>
                    <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">FEFO Managed Inventory & Narcotics Ledger</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder="Search Inventory..."
                            className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        />
                    </div>
                    <button className="h-12 w-12 flex items-center justify-center bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-2xl text-[#2D2D2D] hover:bg-white transition-all">
                        <Filter size={18} />
                    </button>
                    <button className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95">
                        <Plus size={18} />
                        <span className="text-sm font-bold">Add Item</span>
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-[#FDFCFB] border-b border-[#B8A99A]/5">
                        <tr>
                            <th className="px-8 py-5 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">DRUG NAME</th>
                            <th className="px-8 py-5 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">CLASS</th>
                            <th className="px-8 py-5 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">STOCK</th>
                            <th className="px-8 py-5 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">DAYS OF COVER</th>
                            <th className="px-8 py-5 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-right">STATUS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#B8A99A]/5">
                        {INVENTORY.map((item) => (
                            <tr key={item.id} className="group hover:bg-[#FFF8F0]/30 transition-all cursor-pointer">
                                <td className="px-8 py-5">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-[#2D2D2D] group-hover:text-[#FF9B85] transition-colors">{item.name}</span>
                                        <span className="text-[10px] text-[#B8A99A] font-medium mt-0.5">{item.id}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <span className={cn(
                                        "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                                        item.class === "Narcotic" ? "bg-purple-50 text-purple-600 border border-purple-100" :
                                            item.class === "High-Alert" ? "bg-[#FF9B85]/10 text-[#FF9B85]" : "bg-[#B8A99A]/10 text-[#B8A99A]"
                                    )}>
                                        {item.class}
                                    </span>
                                </td>
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-serif font-black text-[#2D2D2D]">{item.stock}</span>
                                        <span className="text-[10px] font-bold text-[#B8A99A]">{item.unit}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="h-2 w-24 bg-[#B8A99A]/10 rounded-full overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-1000",
                                                    item.doc < 5 ? "bg-[#FF9B85]" : item.doc < 15 ? "bg-[#FFCDA2]" : "bg-[#7FB685]"
                                                )}
                                                style={{ width: `${Math.min((item.doc / 30) * 100, 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-xs font-black text-[#2D2D2D]">{item.doc}d</span>
                                    </div>
                                </td>
                                <td className="px-8 py-5 text-right">
                                    <span className={cn(
                                        "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                                        item.status === "Optimal" ? "bg-[#7FB685]/10 text-[#7FB685]" :
                                            item.status === "Emergency" || item.status === "Critical" ? "bg-[#FF9B85]/10 text-[#FF9B85] animate-pulse" :
                                                item.status === "Strict Control" ? "bg-purple-100 text-purple-700 font-bold" : "bg-[#FFCDA2]/10 text-[#2D2D2D]"
                                    )}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-8 bg-[#FDFCFB] border-t border-[#B8A99A]/10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Activity size={18} className="text-[#FF9B85]" />
                    <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Predictive Auto-Reorder at DoC &lt; 5d</span>
                </div>
                <button className="flex items-center gap-2 text-xs font-black text-[#2D2D2D] uppercase tracking-widest hover:text-[#FF9B85] transition-colors">
                    <Download size={14} /> Download Full Inventory Audit
                </button>
            </div>
        </div>
    )
}
