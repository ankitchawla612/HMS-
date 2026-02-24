"use client"

import { useAuth } from "@/context/AuthContext"
import {
    Calendar,
    FileText,
    Pill,
    Activity,
    Clock,
    User,
    Bell,
    ShieldCheck,
    MessageSquare
} from "lucide-react"
import { getDeptDoctors } from "@/lib/data/seed-helpers"
import { useLabData } from "@/hooks/useLabData"
import Link from "next/link"
import { routes } from "@/lib/navigation"

export function PatientDashboard() {
    const { user } = useAuth()
    const { labResults, isLoading } = useLabData()

    // Medication reminders — use prescriptions from pharmacy hook
    const patientMeds: any[] = []  // Will be empty until we connect patient-specific prescriptions

    // Lab results summary
    const recentLabs = labResults.filter((l: any) => l.status === 'completed' || l.status === 'delivered').slice(0, 3)

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">
                        Welcome, {user?.name || "Patient"}
                    </h1>
                    <p className="text-[#B8A99A] mt-1 font-sans">Your MyHealth Portal Dashboard</p>
                </div>
                <div className="flex items-center gap-4">
                    <button className="h-10 w-10 rounded-full bg-white border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] hover:border-[#2D2D2D] transition-all relative">
                        <Bell size={18} />
                        <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#FF9B85] border border-white" />
                    </button>
                    <div className="h-10 w-10 rounded-full bg-[#2D2D2D] text-white flex items-center justify-center font-serif font-bold">
                        {user?.name?.[0] || "P"}
                    </div>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Appointments", icon: Calendar, color: "bg-[#FFCDA2]", sub: "2 Upcoming" },
                    { label: "Lab Results", icon: FileText, color: "bg-[#7FB685]", sub: `${recentLabs.length} New` },
                    { label: "Medications", icon: Pill, color: "bg-[#FF9B85]", sub: `${patientMeds.length} Active` },
                    { label: "Vitals", icon: Activity, color: "bg-[#A2C4FF]", sub: "Last BP: 120/80" },
                ].map((item, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-[#B8A99A]/10 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                        <div className={`h-12 w-12 rounded-2xl ${item.color} flex items-center justify-center text-[#2D2D2D] mb-4 group-hover:scale-110 transition-transform`}>
                            <item.icon size={24} />
                        </div>
                        <h3 className="font-bold text-[#2D2D2D]">{item.label}</h3>
                        <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">{item.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Upcoming Care</h2>
                        <button className="text-xs font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors">View Calendar</button>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-[#B8A99A]/10 shadow-sm space-y-4">
                        {[
                            { title: "Primary Care Checkup", doc: getDeptDoctors('internal_medicine', 1)[0]?.name, time: "Tomorrow, 10:00 AM", dept: "Internal Medicine" },
                            { title: "Cardiology Follow-up", doc: getDeptDoctors('cardiology', 1)[0]?.name, time: "Feb 24, 2:30 PM", dept: "Cardiology" }
                        ].map((ppt, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-[#FDFCFB] hover:bg-[#FFF8F0] transition-colors border border-transparent hover:border-[#FFCDA2]/30">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-xl bg-white border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A]">
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[#2D2D2D]">{ppt.title}</h4>
                                        <p className="text-xs text-[#B8A99A]">{ppt.doc} • {ppt.dept}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-[#2D2D2D] bg-[#FFCDA2]/20 px-3 py-1 rounded-full">{ppt.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Medication Reminders */}
                    <div className="bg-white rounded-3xl p-6 border border-[#B8A99A]/10 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-[#FF9B85]/20 text-[#FF9B85] rounded-lg"><Pill size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Medication Reminders</h3>
                        </div>
                        <div className="space-y-3">
                            {patientMeds.map((med, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-[#B8A99A]/10 hover:bg-[#FFF8F0] transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-[#FF9B85]/10 flex items-center justify-center text-[#FF9B85]">
                                            <Clock size={16} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-[#2D2D2D]">{med.medication} {med.dosage}</div>
                                            <div className="text-[10px] text-[#B8A99A] uppercase tracking-widest">{med.frequency} • {med.route}</div>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FFCDA2]/20 text-[#2D2D2D] uppercase">
                                        {med.frequency === 'Once daily' ? '8:00 AM' : med.frequency === 'Twice daily' ? '8 AM / 8 PM' : '6h intervals'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Lab Results Summary */}
                    <div className="bg-white rounded-3xl p-6 border border-[#B8A99A]/10 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-[#7FB685]/20 text-[#7FB685] rounded-lg"><FileText size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Recent Lab Results</h3>
                        </div>
                        <div className="space-y-3">
                            {recentLabs.map((lab, i) => (
                                <Link
                                    href={routes.labResult(lab.id)}
                                    key={i}
                                    className="flex items-center justify-between p-3 rounded-xl border border-[#B8A99A]/10 hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div>
                                        <div className="font-bold text-sm text-[#2D2D2D]">{lab.testName}</div>
                                        <div className="text-[10px] text-[#B8A99A] uppercase tracking-widest">{lab.date} • {lab.status}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`font-black text-sm ${lab.isCritical ? 'text-red-600' : 'text-[#2D2D2D]'}`}>{lab.value} {lab.unit}</div>
                                        <div className="text-[10px] text-[#B8A99A]">Ref: {lab.refRange}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-[#FFF8F0] rounded-3xl p-6 border border-[#FFCDA2]/20">
                        <div className="flex items-center gap-3 mb-4">
                            <ShieldCheck size={20} className="text-[#FF9B85]" />
                            <h3 className="font-bold text-[#2D2D2D]">Insurance Status</h3>
                        </div>
                        <div className="bg-white p-4 rounded-2xl shadow-sm mb-4">
                            <p className="text-xs text-[#B8A99A] uppercase font-bold tracking-widest">Plan</p>
                            <p className="font-bold text-[#2D2D2D]">Blue Cross Gold PPO</p>
                            <p className="text-xs text-[#B8A99A] mt-1">Member ID: XYZ-123456789</p>
                        </div>
                        <div className="w-full h-2 bg-[#B8A99A]/10 rounded-full overflow-hidden">
                            <div className="h-full w-3/4 bg-[#7FB685]" />
                        </div>
                        <div className="flex justify-between mt-2 text-[10px] font-medium text-[#B8A99A] uppercase tracking-widest">
                            <span>Deductible Met</span>
                            <span>$1,500 / $2,000</span>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-[#B8A99A]/10">
                        <h3 className="font-bold text-[#2D2D2D] mb-4">My Care Team</h3>
                        <div className="space-y-4">
                            {[
                                { name: getDeptDoctors('internal_medicine', 1)[0]?.name, role: "Primary Care" },
                                { name: getDeptDoctors('cardiology', 1)[0]?.name, role: "Cardiology" }
                            ].map((doc, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-[#F5F2EF] flex items-center justify-center text-[#B8A99A]">
                                        <User size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#2D2D2D]">{doc.name}</p>
                                        <p className="text-[10px] text-[#B8A99A] uppercase tracking-widest">{doc.role}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-3 rounded-xl border border-[#B8A99A]/20 text-xs font-bold text-[#2D2D2D] hover:bg-[#F5F2EF] transition-colors">
                            Message Care Team
                        </button>
                    </div>

                    {/* Messages from Care Team */}
                    <div className="bg-white rounded-3xl p-6 border border-[#B8A99A]/10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-[#A2C4FF]/20 text-blue-600 rounded-lg"><MessageSquare size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Messages</h3>
                        </div>
                        <div className="space-y-3">
                            {[
                                { from: getDeptDoctors('internal_medicine', 1)[0]?.name, msg: 'Your lab results look good. Continue current medications.', time: '2h ago' },
                                { from: getDeptDoctors('cardiology', 1)[0]?.name, msg: 'Please schedule a follow-up echocardiogram.', time: 'Yesterday' },
                            ].map((m, i) => (
                                <div key={i} className="p-3 rounded-xl border border-[#B8A99A]/10 hover:bg-[#FFF8F0] transition-colors cursor-pointer">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-bold text-xs text-[#2D2D2D]">{m.from}</span>
                                        <span className="text-[10px] text-[#B8A99A]">{m.time}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 line-clamp-2">{m.msg}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
