"use client"

import { PharmacyDispensing } from "@/components/pharmacy/PharmacyDispensing"

export default function PharmacyDispensingPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1 overflow-hidden">
                <PharmacyDispensing />
            </div>
        </main>
    )
}
