"use client"

import { ReportBuilder } from "@/components/reports/ReportBuilder"

export default function ReportsBuilderPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1 overflow-hidden">
                <ReportBuilder />
            </div>
        </main>
    )
}
