"use client"

import { SettingsPanel } from "@/components/settings/SettingsPanel"

export default function SettingsPage() {
    return (
        <main className="h-screen flex flex-col pt-16">
            <div className="flex-1 overflow-hidden">
                <SettingsPanel />
            </div>
        </main>
    )
}
