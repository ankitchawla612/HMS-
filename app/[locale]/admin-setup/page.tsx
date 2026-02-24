"use client"

import { AdminSetupWizard } from "@/components/onboarding/AdminSetupWizard"

export default function AdminSetupPage() {
    return (
        <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-8">
            <AdminSetupWizard />
        </div>
    )
}
