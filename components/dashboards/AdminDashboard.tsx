"use client"

import { TriageFeed } from "@/components/dashboard/TriageFeed"
import { StatsGrid } from "@/components/dashboard/StatsGrid"
import { AppointmentTimeline } from "@/components/dashboard/AppointmentTimeline"
import { BedOccupancyChart } from "@/components/dashboard/BedOccupancyChart"

export function AdminDashboard() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-[#2D2D2D]">Hospital Overview</h1>
                    <p className="text-[#B8A99A] mt-1 font-sans">System-wide clinical performance and intake metrics.</p>
                </div>
                <div className="flex gap-3 font-sans">
                    <button className="rounded-xl border border-border bg-white px-4 py-2 text-sm font-bold text-[#2D2D2D] hover:bg-gray-50 transition-colors">Export Report</button>
                    <button className="rounded-xl bg-[#2D2D2D] px-4 py-2 text-sm font-bold text-white hover:bg-black transition-colors">System Dashboard</button>
                </div>
            </div>

            <StatsGrid />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4 h-full">
                    <TriageFeed />
                </div>
                <div className="lg:col-span-3 h-full">
                    <BedOccupancyChart />
                </div>
                <div className="lg:col-span-5 h-full">
                    <AppointmentTimeline />
                </div>
            </div>
        </div>
    )
}
