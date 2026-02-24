import { useState, useEffect } from "react";
import { useScopedData } from "./useScopedData";
type Patient = { id: string; name: string; age?: number; type?: string; status?: string; primaryDiagnosis?: string;[key: string]: any }
type Doctor = { id: string; name: string;[key: string]: any }

interface DepartmentMetrics {
    totalPatients: number;
    admittedPatients: number;
    pendingDischarges: number;
    criticalCases: number;
    occupancyRate: number;
}

export function useDepartmentData() {
    const { scopedPatients, isLoading } = useScopedData();
    const [metrics, setMetrics] = useState<DepartmentMetrics | null>(null);
    const [inpatientList, setInpatientList] = useState<Patient[]>([]);

    useEffect(() => {
        if (isLoading) return;

        // Calculate metrics based on the SCOPED data
        // This ensures a Cardiology nurse only calculates metrics for Cardiology patients
        const inpatients = scopedPatients.filter(p => p.type === 'Inpatient');
        const admitted = inpatients.length;
        const pending = inpatients.filter(p => p.status === 'Discharged').length; // "Discharging soon" logic mock
        const critical = inpatients.filter(p => p.primaryDiagnosis.includes('Heart') || p.primaryDiagnosis.includes('Failure')).length; // Mock logic

        setInpatientList(inpatients);
        setMetrics({
            totalPatients: scopedPatients.length,
            admittedPatients: admitted,
            pendingDischarges: pending,
            criticalCases: critical,
            occupancyRate: Math.min(100, Math.round((admitted / 50) * 100)) // Mock capacity of 50
        });

    }, [scopedPatients, isLoading]);

    return {
        metrics,
        inpatientList,
        isLoading
    };
}
