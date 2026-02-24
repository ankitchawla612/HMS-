"use client"

import { useAuth } from "@/context/AuthContext"
import { MessageSquare, Monitor, LayoutGrid, Clock, CheckCircle2, AlertTriangle } from "lucide-react"
import { useHRData } from "@/hooks/useHRData"

export function SupportDashboard() {
    const { user } = useAuth()
    const { staff } = useHRData()

    // Seeded ticket data
    const tickets = [
        { id: 'TKT-001', title: 'Login failure — Pharmacy module', reporter: staff[0]?.name || 'Staff', dept: 'Pharmacy', priority: 'High', status: 'Open', age: '2h' },
        { id: 'TKT-002', title: 'Printer not responding in Ward B', reporter: staff[1]?.name || 'Staff', dept: 'Nursing', priority: 'Medium', status: 'In Progress', age: '4h' },
        { id: 'TKT-003', title: 'EMR slow when loading patient charts', reporter: staff[2]?.name || 'Staff', dept: 'IT', priority: 'High', status: 'Open', age: '1h' },
        { id: 'TKT-004', title: 'Lab results not syncing to dashboard', reporter: staff[3]?.name || 'Staff', dept: 'Lab', priority: 'Critical', status: 'Open', age: '30m' },
        { id: 'TKT-005', title: 'Badge scanner malfunction at entrance', reporter: staff[4]?.name || 'Staff', dept: 'Security', priority: 'Low', status: 'Resolved', age: '1d' },
    ]

    const modules = [
        { name: 'EMR / Patient Charts', status: 'Operational', uptime: 99.9 },
        { name: 'Lab Information System', status: 'Degraded', uptime: 97.2 },
        { name: 'Pharmacy Dispensing', status: 'Operational', uptime: 99.8 },
        { name: 'Billing & Insurance', status: 'Operational', uptime: 99.5 },
        { name: 'PACS / Imaging', status: 'Operational', uptime: 99.7 },
        { name: 'Appointment Scheduling', status: 'Operational', uptime: 99.9 },
    ]

    const systemHealth = [
        { metric: 'Database', value: 82, unit: '%' },
        { metric: 'API Response', value: 145, unit: 'ms' },
        { metric: 'Storage', value: 64, unit: '%' },
        { metric: 'Memory', value: 71, unit: '%' },
    ]

    const openCount = tickets.filter(t => t.status === 'Open').length
    const inProgressCount = tickets.filter(t => t.status === 'In Progress').length

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">IT & System Support</h1>
                    <p className="text-[#B8A99A]">Helpdesk & System Monitoring</p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-red-50 text-red-600 px-3 py-1.5 rounded-xl font-bold text-sm flex items-center gap-1">
                        <AlertTriangle size={14} /> {openCount} Open
                    </div>
                    <div className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-xl font-bold text-sm flex items-center gap-1">
                        <Clock size={14} /> {inProgressCount} In Progress
                    </div>
                </div>
            </header>

            {/* Ticket List */}
            <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><MessageSquare size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Support Tickets</h3>
                    </div>
                    <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{tickets.length} Total</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-[#B8A99A] font-medium border-b border-gray-100">
                            <tr>
                                <th className="pb-3 text-xs uppercase tracking-wider">ID</th>
                                <th className="pb-3 text-xs uppercase tracking-wider">Issue</th>
                                <th className="pb-3 text-xs uppercase tracking-wider">Reporter</th>
                                <th className="pb-3 text-xs uppercase tracking-wider">Priority</th>
                                <th className="pb-3 text-xs uppercase tracking-wider">Status</th>
                                <th className="pb-3 text-xs uppercase tracking-wider">Age</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {tickets.map((t, i) => (
                                <tr key={i} className="hover:bg-gray-50">
                                    <td className="py-3 font-mono text-gray-500 text-xs">{t.id}</td>
                                    <td className="py-3 font-bold text-[#2D2D2D]">{t.title}</td>
                                    <td className="py-3 text-gray-500">{t.reporter}</td>
                                    <td className="py-3">
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${t.priority === 'Critical' ? 'bg-red-100 text-red-700' : t.priority === 'High' ? 'bg-orange-100 text-orange-700' : t.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {t.priority}
                                        </span>
                                    </td>
                                    <td className="py-3">
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${t.status === 'Open' ? 'bg-red-100 text-red-700' : t.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="py-3 text-xs text-gray-400">{t.age}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* System Health + Module Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* System Health Monitor */}
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Monitor size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">System Health</h3>
                    </div>
                    <div className="space-y-4">
                        {systemHealth.map((s, i) => {
                            const isWarning = (s.unit === '%' && s.value > 80) || (s.unit === 'ms' && s.value > 200)
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-bold text-[#2D2D2D]">{s.metric}</span>
                                        <span className={`font-bold ${isWarning ? 'text-amber-600' : 'text-green-600'}`}>{s.value}{s.unit}</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${isWarning ? 'bg-amber-400' : 'bg-green-400'}`} style={{ width: `${s.unit === '%' ? s.value : Math.min(100, (s.value / 300) * 100)}%` }} />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Module Status Grid */}
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><LayoutGrid size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Module Status</h3>
                    </div>
                    <div className="space-y-3">
                        {modules.map((m, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border rounded-xl">
                                <div className="flex items-center gap-2">
                                    {m.status === 'Operational'
                                        ? <CheckCircle2 size={14} className="text-green-500" />
                                        : <AlertTriangle size={14} className="text-amber-500" />
                                    }
                                    <span className="font-medium text-sm text-[#2D2D2D]">{m.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${m.status === 'Operational' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {m.status}
                                    </span>
                                    <span className="text-[10px] text-gray-400">{m.uptime}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
