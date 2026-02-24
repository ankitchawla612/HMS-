"use client"

import { useState, useEffect } from "react"
import { getAuditTrailEntries } from "@/lib/data/seed-helpers"
import {
    Award,
    CheckCircle2,
    AlertCircle,
    FileText,
    RefreshCcw,
    ExternalLink,
    Search,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

interface Credential {
    title: string;
    credential_id: string;
    status: string;
    expiry_date: string;
}
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"

const CredentialCard = ({ title, id, status, expiry }: any) => (
    <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:border-[#FFCDA2]/30 transition-all group">
        <div className="flex justify-between items-start mb-6">
            <div className={cn(
                "h-12 w-12 rounded-2xl flex items-center justify-center transition-all",
                status === "verified" ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"
            )}>
                {status === "verified" ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            </div>
            <button className="h-8 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest text-[#B8A99A] hover:bg-[#F9F7F5] transition-all flex items-center gap-2">
                <RefreshCcw size={10} /> Renew
            </button>
        </div>

        <div className="space-y-4">
            <div>
                <h4 className="text-sm font-bold text-[#2D2D2D]">{title}</h4>
                <p className="text-[10px] text-[#B8A99A] font-medium mt-0.5">ID: {id}</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#B8A99A]/5">
                <div>
                    <p className="text-[8px] font-black text-[#B8A99A] uppercase tracking-widest">Expires On</p>
                    <p className={cn(
                        "text-xs font-bold",
                        status === "expired" ? "text-red-500" : "text-[#2D2D2D]"
                    )}>{expiry}</p>
                </div>
                <button className="h-8 w-8 rounded-full bg-[#F9F7F5] flex items-center justify-center text-[#B8A99A] group-hover:text-[#FF9B85] transition-all">
                    <ExternalLink size={14} />
                </button>
            </div>
        </div>
    </div>
)

export default function CredentialWallet() {
    const [credentials, setCredentials] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchCredentials = async () => {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('credentials')
                    .select('*')
                    .limit(8)

                if (error) throw error

                if (error) throw error

                const typedData = (data || []) as Credential[]

                const mapped = typedData.map(c => ({
                    title: c.title,
                    id: c.credential_id || 'PENDING',
                    status: c.status,
                    expiry: c.expiry_date ? new Date(c.expiry_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'
                }))

                setCredentials(mapped)
            } catch (err) {
                console.error("Error fetching credentials:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchCredentials()
    }, [])

    const stats = [
        { label: "Active Certs", value: credentials.filter(c => c.status === 'verified').length.toString(), color: "text-emerald-500" },
        { label: "Expiring Soon", value: credentials.filter(c => c.status === 'expiring_soon').length.toString(), color: "text-amber-500" },
        { label: "Expired", value: credentials.filter(c => c.status === 'expired').length.toString(), color: "text-red-500" },
        { label: "Compliance", value: credentials.length > 0 ? `${Math.round((credentials.filter(c => c.status === 'verified').length / credentials.length) * 100)}%` : "0%", color: "text-[#FF9B85]" }
    ]

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Wallet Header */}
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Clinical Credentials Wallet</h2>
                    <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Professional license & compliance tracking</p>
                </div>
                <button className="h-11 px-6 bg-[#FFCDA2] text-[#2D2D2D] text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-[#FFCDA2]/20">
                    <Award size={16} /> Add New Certification
                </button>
            </div>

            {/* Verification Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-[#FDFCFB] rounded-2xl p-4 border border-[#B8A99A]/10 text-center">
                        <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className={cn("text-xl font-serif font-bold", stat.color)}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Credentials Grid */}
            <div className="relative">
                {loading && (
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center h-32">
                        <Loader2 className="animate-spin text-[#FF9B85] h-8 w-8" />
                    </div>
                )}
                <ResponsiveTable
                    data={credentials}
                    keyField="id"
                    columns={[
                        {
                            header: "Credential Title",
                            className: "px-6 py-4",
                            cell: (cred: any) => (
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                                        cred.status === "verified" ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"
                                    )}>
                                        {cred.status === "verified" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#2D2D2D]">{cred.title}</p>
                                        <p className="text-[10px] text-[#B8A99A] font-medium">ID: {cred.id}</p>
                                    </div>
                                </div>
                            )
                        },
                        {
                            header: "Status",
                            className: "px-6 py-4",
                            cell: (cred: any) => (
                                <span className={cn(
                                    "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                    cred.status === "verified" ? "bg-emerald-50 text-emerald-600" :
                                        cred.status === "expired" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                                )}>
                                    {cred.status === "verified" ? "Active" : cred.status.replace('_', ' ')}
                                </span>
                            )
                        },
                        {
                            header: "Expiry Date",
                            className: "px-6 py-4",
                            cell: (cred: any) => (
                                <span className={cn(
                                    "text-sm font-bold",
                                    cred.status === "expired" ? "text-red-500" : "text-[#2D2D2D]"
                                )}>
                                    {cred.expiry}
                                </span>
                            )
                        },
                        {
                            header: "Actions",
                            className: "px-6 py-4 text-right",
                            cell: (cred: any) => (
                                <div className="flex justify-end gap-2">
                                    <button className="h-8 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest text-[#B8A99A] hover:bg-[#F9F7F5] transition-all flex items-center gap-2">
                                        <RefreshCcw size={10} /> Renew
                                    </button>
                                    <button className="h-8 w-8 rounded-full bg-[#F9F7F5] flex items-center justify-center text-[#B8A99A] hover:text-[#FF9B85] transition-all">
                                        <ExternalLink size={14} />
                                    </button>
                                </div>
                            )
                        }
                    ]}
                    renderMobileItem={(cred: any) => (
                        <CredentialCard {...cred} />
                    )}
                />

                {credentials.length === 0 && !loading && (
                    <div className="py-10 text-center text-sm text-[#B8A99A]">
                        No certifications recorded in management profile.
                    </div>
                )}
            </div>

            {/* Document Log */}
            <div className="bg-white rounded-[32px] p-8 border border-[#B8A99A]/10 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Historical Audit Log</h3>
                    <div className="h-10 px-4 rounded-xl bg-[#F9F7F5] border border-[#B8A99A]/10 flex items-center gap-3">
                        <Search size={14} className="text-[#B8A99A]" />
                        <input type="text" placeholder="Search log..." className="bg-transparent border-none text-[10px] outline-none font-bold" />
                    </div>
                </div>

                <div className="space-y-4">

                    {getAuditTrailEntries().slice(0, 4).map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between py-4 border-b border-[#B8A99A]/5 last:border-0 hover:px-2 transition-all">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "h-8 w-8 rounded-lg flex items-center justify-center",
                                    i === 2 ? "bg-red-50 text-red-500" : "bg-[#F9F7F5] text-[#B8A99A]"
                                )}>
                                    <FileText size={14} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-[#2D2D2D]">{item.action} - {item.id}</p>
                                    <p className="text-[9px] text-[#B8A99A] font-medium uppercase tracking-tight">Initiated by {item.user} • {item.timestamp}</p>
                                </div>
                            </div>
                            <button className="text-[10px] font-black text-[#FF9B85] uppercase tracking-widest hover:underline">View Proof</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
