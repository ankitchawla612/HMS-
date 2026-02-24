"use client"

import { RegistrationForm } from "@/components/registration/RegistrationForm"
import WaitlistManager from "@/components/registration/WaitlistManager"

export default function RegistrationPage() {
    return (
        <div className="max-w-[1400px] mx-auto p-8 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-4xl font-bold tracking-tight text-[#2D2D2D] font-serif">Front Desk & Registration</h1>
                <p className="text-[#B8A99A] mt-1 font-sans text-sm">Register new patients and manage the appointment waitlist.</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 items-start">
                <div className="lg:col-span-8">
                    <RegistrationForm />
                </div>
                <div className="lg:col-span-4">
                    <WaitlistManager />
                </div>
            </div>
        </div>
    )
}
