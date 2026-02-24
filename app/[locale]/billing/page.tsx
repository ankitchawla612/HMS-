"use client"

import { BillingDashboard } from "@/components/billing/BillingDashboard"
import { toast } from "sonner"

export default function BillingPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-[#2D2D2D]">Billing & Insurance</h1>
            </div>
            <BillingDashboard />
        </div>
    )
}
