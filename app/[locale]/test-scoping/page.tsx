"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useScopedData } from "@/hooks/useScopedData";
import { Role } from "@/lib/rbac";

export default function TestScopingPage() {
    const { user, role, setRole, isLoading: authLoading } = useAuth();
    const { scopedPatients, scopedAppointments, scopedLabs, scopedInvoices, isLoading: dataLoading } = useScopedData();
    const [testResult, setTestResult] = useState<"PASS" | "FAIL" | "PENDING">("PENDING");

    // Auto-verify based on role expectations
    useEffect(() => {
        if (dataLoading) return;

        let pass = false;

        switch (role) {
            case Role.HOSPITAL_ADMIN:
                // Admin matches TOTAL counts (approx 100 patients)
                pass = scopedPatients.length > 90 && scopedInvoices.length > 0;
                break;
            case Role.DOCTOR:
                // Doctor sees subset
                pass = scopedPatients.length < 100 && scopedInvoices.length === 0; // Billing restricted
                break;
            case Role.RECEPTIONIST:
                // Sees all patients but 0 labs
                pass = scopedPatients.length > 90 && scopedLabs.length === 0;
                break;
            case Role.BILLING:
                // Sees all patients and all invoices
                pass = scopedPatients.length > 90 && scopedInvoices.length > 0;
                break;
            default:
                pass = true;
        }
        setTestResult(pass ? "PASS" : "FAIL");
    }, [role, dataLoading, scopedPatients, scopedInvoices]);

    if (authLoading || dataLoading) return <div className="p-12">Loading Engine...</div>;

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8 text-charcoal">
            <header className="border-b pb-4">
                <h1 className="text-2xl font-bold">Phase 30: Scoping Engine Verification</h1>
                <p className="text-gray-500">Current User: {user?.name} ({user?.role})</p>
                <div className="mt-2 text-sm text-gray-400">
                    Dept: {user?.department || 'N/A'} | Ward: {user?.assignedWard || 'N/A'}
                </div>
            </header>

            {/* Role Switcher */}
            <div className="flex gap-2 flex-wrap">
                {[Role.HOSPITAL_ADMIN, Role.DOCTOR, Role.NURSE, Role.RECEPTIONIST, Role.BILLING].map(r => (
                    <button
                        key={r}
                        onClick={() => setRole(r)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium border ${role === r ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'}`}
                    >
                        Switch to {r}
                    </button>
                ))}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-4 gap-4">
                <MetricCard label="Visible Patients" value={scopedPatients.length} expected={role === Role.DOCTOR ? "< 100" : "100"} />
                <MetricCard label="Visible Appts" value={scopedAppointments.length} expected="Varies" />
                <MetricCard label="Visible Labs" value={scopedLabs.length} expected={role === Role.RECEPTIONIST ? "0" : "> 0"} />
                <MetricCard label="Visible Invoices" value={scopedInvoices.length} expected={role === Role.DOCTOR ? "0" : (role === Role.BILLING ? "> 0" : "Varies")} />
            </div>

            {/* Result Banner */}
            <div className={`p-6 rounded-xl border-2 text-center text-xl font-bold ${testResult === "PASS" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"}`}>
                Scoping Logic Status: {testResult}
            </div>

            {/* Debug Data Table */}
            <div className="bg-gray-50 p-4 rounded-xl text-xs font-mono h-64 overflow-auto">
                <h3 className="font-bold mb-2 sticky top-0 bg-gray-50">Sample Data (First 5)</h3>
                <pre>{JSON.stringify(scopedPatients.slice(0, 5).map(p => ({ n: p.name, id: p.id, type: p.type })), null, 2)}</pre>
            </div>
        </div>
    );
}

function MetricCard({ label, value, expected }: { label: string, value: number, expected: string }) {
    return (
        <div className="bg-white p-4 rounded-xl border shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold">{label}</p>
            <p className="text-3xl font-black my-1">{value}</p>
            <p className="text-[10px] text-gray-400">Expected: {expected}</p>
        </div>
    );
}
