"use client"

import { LaboratoryModule } from "@/components/laboratory/LaboratoryModule"

export default function LaboratoryPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1">
                <LaboratoryModule />
            </div>
        </main>
    )
}
