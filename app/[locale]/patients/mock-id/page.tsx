"use client"

import { PatientProfileHeader } from "@/components/patients/PatientProfileHeader"
import { useSupabaseQuery } from "@/hooks/useSupabaseLookup"

export default function PatientProfileMock() {
    const { data: patients, isLoading } = useSupabaseQuery('patients')
    const _pt = patients[0]

    if (isLoading || !_pt) {
        return (
            <div className="min-h-screen bg-[#FDFCFB]/50 p-8 flex items-center justify-center">
                <p className="text-[#B8A99A]">Loading patient data...</p>
            </div>
        )
    }

    const _nameParts = (_pt.full_name || _pt.name || 'Patient').split(' ')

    const MOCK_PATIENT = {
        id: _pt.id,
        firstName: _nameParts[0],
        lastName: _nameParts.slice(1).join(' '),
        age: _pt.age,
        gender: _pt.gender,
        bloodType: _pt.blood_type || "A +ive",
        phone: _pt.phone,
        email: _pt.email,
        address: _pt.address || "1282 West Magnolia Boulevard, Suite 302, Burbank, CA 91506",
        lastVisit: "12 Feb 2026",
        totalVisits: 14,
        outstandingBalance: "$120.00",
        allergies: _pt.allergies || ["Penicillin", "Peanuts"],
        insurance: {
            provider: _pt.insurance || "Blue Cross Blue Shield",
            status: "Active" as const
        }
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB]/50 p-8 space-y-8">
            <div className="max-w-[1200px] mx-auto">
                <PatientProfileHeader patient={MOCK_PATIENT} />

                {/* Placeholder for content below */}
                <div className="mt-8 grid grid-cols-3 gap-8">
                    <div className="col-span-2 h-[600px] rounded-[20px] bg-white border border-[#B8A99A]/10 shadow-sm flex items-center justify-center text-[#B8A99A] italic">
                        Clinical Timeline & Records Placeholder
                    </div>
                    <div className="h-[400px] rounded-[20px] bg-white border border-[#B8A99A]/10 shadow-sm flex items-center justify-center text-[#B8A99A] italic">
                        Vital Signs & Vitals Placeholder
                    </div>
                </div>
            </div>
        </div>
    )
}
