"use client"

import { AnalyticsDashboard } from "@/components/reports/AnalyticsDashboard"

export default function ReportsAnalyticsPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1 overflow-hidden">
                <AnalyticsDashboard />
            </div>
        </main>
    )
}
