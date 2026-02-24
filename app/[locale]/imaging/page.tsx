"use client"

import dynamic from 'next/dynamic';
import { DEPARTMENTS } from "@/lib/data/departments";
import { KPIGrid } from "@/components/department/KPIGrid";
import { SidebarWidgets } from "@/components/department/SidebarWidgets";

// Dynamically import DicomViewer with SSR disabled because Cornerstone relies heavily on window/DOM.
const DicomViewer = dynamic(() => import('@/components/clinical/DicomViewer'), {
    ssr: false,
    loading: () => (
        <div className="flex flex-col h-full bg-[#1A1C1E] rounded-3xl items-center justify-center border border-white/10 shadow-2xl relative min-h-[500px]">
            <div className="h-12 w-12 border-4 border-[#A2D5E6]/30 border-t-[#A2D5E6] rounded-full animate-spin mb-4" />
            <p className="text-[#A2D5E6] font-bold tracking-widest text-sm uppercase">Loading Rendering Engine...</p>
        </div>
    )
});

export default function ImagingPage() {
    const config = DEPARTMENTS.radiology;

    if (!config) return null;

    // Use a public test DICOM WADO URI (ensure you have the wadouri: prefix required by cornerstone)
    // Note: In production, this would be fetched securely from your PACs server or Supabase Storage
    const sampleImageId = "wadouri:https://tools.cornerstonejs.org/examples/assets/dicom/bellpelvis.dcm";

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <header className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.4em]">Diagnostic Services</span>
                    <span className="h-1 w-1 rounded-full bg-[#B8A99A]" />
                    <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Medical Imaging</span>
                </div>
                <h1 className="text-4xl font-serif font-bold text-[#2D2D2D]">Radiology Command</h1>
            </header>

            <KPIGrid kpis={config.kpis} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                <div className="lg:col-span-2 flex flex-col min-h-[600px]">
                    <h2 className="text-lg font-serif font-bold text-[#2D2D2D] mb-4">Active Study Viewer</h2>
                    <DicomViewer imageId={sampleImageId} />
                </div>
                <div className="lg:col-span-1">
                    <SidebarWidgets widgets={config.widgets} />
                </div>
            </div>
        </div>
    );
}
