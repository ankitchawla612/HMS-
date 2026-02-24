"use client"

import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, User, Calendar, FileText, Image as ImageIcon, Activity, Share2, Download, AlertCircle } from "lucide-react"
import { useSupabaseRecord } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function ImagingOrderDetailPage() {
    const router = useRouter()
    const { id } = useParams()

    const { data: order, isLoading: orderLoading } = useSupabaseRecord('imaging_orders', id)
    const { data: patient } = useSupabaseRecord('patients', order?.patient_id)

    if (!order || !patient) {
        return (
            <div className="p-8 text-center bg-[#FDFCFB] min-h-screen flex flex-col items-center justify-center">
                <ImageIcon size={48} className="text-[#B8A99A] mb-4" />
                <h2 className="text-xl font-bold text-charcoal">Imaging Order not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-sm">
                    ← Return to Imaging
                </button>
            </div>
        )
    }

    const getPriorityColor = (p: string) => {
        if (p === 'STAT') return 'bg-red-100 text-red-600'
        if (p === 'Urgent') return 'bg-orange-100 text-orange-600'
        return 'bg-blue-50 text-blue-600'
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const params = new URLSearchParams(window.location.search)
                                const from = params.get('from')
                                if (from === 'patient') router.push(routes.patientChart(order.patientId))
                                else router.push(routes.imaging())
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to {new URLSearchParams(window.location.search).get('from') === 'patient' ? 'Patient' : 'Imaging'}</span>
                        </button>
                        <div className="h-8 w-px bg-[#B8A99A]/20" />
                        <div>
                            <h1 className="text-2xl font-black text-charcoal">Imaging Study</h1>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                <span className={cn("px-2 py-0.5 rounded-full", getPriorityColor(order.priority))}>
                                    {order.priority}
                                </span>
                                <span className="text-[#B8A99A] ml-2">#{order.id} • {order.modality}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#B8A99A]/30 text-sm font-bold text-charcoal transition-all shadow-sm">
                            <Share2 size={16} className="text-[#B8A99A]" />
                            Share
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#2D2D2D] text-white hover:bg-black text-sm font-bold transition-all shadow-lg hover:shadow-xl">
                            <Download size={16} className="text-[#FFCDA2]" />
                            Download DICOM
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Left Column: Image Viewer Placeholder & Report */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        {/* DICOM Viewer Placeholder */}
                        <div className="bg-black rounded-[24px] overflow-hidden shadow-xl aspect-video relative group">
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50">
                                <Activity size={48} className="mb-4 opacity-50" />
                                <p className="text-sm font-bold uppercase tracking-widest">PACS Viewer Integration</p>
                                <p className="text-xs opacity-60">DICOM Series: {order.modality} - {order.bodyPart}</p>
                            </div>

                            {/* Mock Overlay UI */}
                            <div className="absolute top-4 left-4 text-xs font-mono text-white/70">
                                <p>{patient.name.toUpperCase()}</p>
                                <p>{patient.id} • {patient.dob} • {patient.gender}</p>
                                <p className="mt-2">{order.modality} {order.bodyPart.toUpperCase()}</p>
                            </div>
                            <div className="absolute bottom-4 left-4 right-4 flex justify-between text-xs font-mono text-white/70">
                                <span>W: 255 L: 127</span>
                                <span>Zoom: 1.0x</span>
                            </div>
                            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        </div>

                        {/* Radiologist Report */}
                        <div className="bg-white rounded-[24px] p-8 border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <FileText size={20} className="text-[#B8A99A]" />
                                    <h3 className="text-sm font-black text-charcoal uppercase tracking-widest">Radiology Report</h3>
                                </div>
                                <span className={cn(
                                    "text-xs font-bold px-2 py-1 rounded-full",
                                    order.status === 'Reported' ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"
                                )}>
                                    Status: {order.status}
                                </span>
                            </div>

                            {order.status === 'Reported' ? (
                                <div className="space-y-4 text-sm text-charcoal leading-relaxed">
                                    <div>
                                        <p className="font-bold text-xs uppercase text-[#B8A99A] mb-1">Findings</p>
                                        <p>No acute fracture or dislocation seen. Joint spaces are preserved. Soft tissues appear unremarkable.</p>
                                    </div>
                                    <div className="h-px bg-[#B8A99A]/10" />
                                    <div>
                                        <p className="font-bold text-xs uppercase text-[#B8A99A] mb-1">Impression</p>
                                        <p>Normal study of the {order.bodyPart}.</p>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-lg">👨‍⚕️</div>
                                        <div>
                                            <p className="font-bold text-sm">Dr. James Chen</p>
                                            <p className="text-xs text-[#B8A99A]">Radiologist • Verified</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 bg-gray-50 rounded-xl border border-dashed border-[#B8A99A]/30 text-center">
                                    <p className="text-sm font-bold text-[#B8A99A]">Report Pending</p>
                                    <p className="text-xs text-[#B8A99A]/70 mt-1">Images are being reviewed by a radiologist.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Order Info & Patient */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* Patient info */}
                        <Link href={routes.patientChart(patient.id)} className="block group">
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm hover:border-[#FFCDA2] transition-all">
                                <div className="flex items-center gap-3 mb-4">
                                    <User size={16} className="text-[#B8A99A]" />
                                    <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">Patient Details</h3>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-14 w-14 rounded-full bg-charcoal text-white flex items-center justify-center text-xl font-bold shadow-md">
                                        {patient.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-charcoal text-lg group-hover:text-[#FFCDA2] transition-colors">{patient.name}</h4>
                                        <p className="text-xs text-[#B8A99A]">{patient.gender}, {patient.age}yrs</p>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Order Details */}
                        <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm space-y-6">
                            <div className="flex items-center gap-3">
                                <AlertCircle size={16} className="text-[#B8A99A]" />
                                <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">Clinical Info</h3>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Indication</p>
                                    <p className="text-sm font-bold text-charcoal">{order.indication}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Modality</p>
                                        <p className="text-sm font-medium text-charcoal">{order.modality}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Body Part</p>
                                        <p className="text-sm font-medium text-charcoal">{order.bodyPart}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Ordered By</p>
                                    <p className="text-sm font-medium text-charcoal">{order.orderedBy}</p>
                                    <p className="text-xs text-[#B8A99A]">{order.date}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
