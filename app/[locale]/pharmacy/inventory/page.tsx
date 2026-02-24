"use client"

import { PharmacyInventory } from "@/components/pharmacy/PharmacyInventory"

export default function PharmacyInventoryPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1 overflow-hidden">
                <PharmacyInventory />
            </div>
        </main>
    )
}
