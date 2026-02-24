"use client"

import { WeeklyCalendar } from "@/components/appointments/WeeklyCalendar"

export default function AppointmentsPage() {
    return (
        <div className="p-8 bg-[#FDFCFB]/50 min-h-screen">
            <div className="max-w-[1500px] mx-auto">
                <WeeklyCalendar />
            </div>
        </div>
    )
}
