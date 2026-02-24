"use client"

import { AppointmentConfirmation } from "@/components/appointments/AppointmentConfirmation"

export default function ConfirmationPage() {
    return (
        <div className="min-h-screen bg-[#F9F7F5] flex items-center justify-center p-8">
            <div className="absolute top-12 left-1/2 -translate-x-1/2 text-center pointer-events-none">
                <p className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.4em] mb-3">Live Preview</p>
                <h2 className="text-3xl font-serif font-bold text-[#2D2D2D]">Patient Success View</h2>
            </div>

            <AppointmentConfirmation />
        </div>
    )
}
