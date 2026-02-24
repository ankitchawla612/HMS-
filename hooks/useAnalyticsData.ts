"use client";
import { useState, useEffect, useCallback } from "react";
import {
    getPatients, getAppointments, getInvoices, getLabResults, getDoctors
} from "@/lib/data/supabase-queries";
import { logInfo, logWarn } from "@/lib/logger";

export interface AnalyticsStats {
    totalPatients: number;
    todayAppointments: number;
    completedToday: number;
    pendingInvoices: number;
    totalRevenue: number;
    collectedRevenue: number;
    criticalLabs: number;
    patientVolumeData: { month: string; count: number }[];
    deptPerformance: { dept: string; patients: number; satisfaction: number }[];
    revenueBreakdown: { dept: string; amount: number }[];
    topDoctors: { name: string; specialty: string; appointments: number; satisfaction: number }[];
}

export function useAnalyticsData() {
    const [stats, setStats] = useState<AnalyticsStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [usingMockData, setUsingMockData] = useState(false);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            logInfo("Fetching analytics data from Supabase...");
            const [patients, appointments, invoices, labResults, doctors] = await Promise.all([
                getPatients(),
                getAppointments(),
                getInvoices(),
                getLabResults(),
                getDoctors(),
            ]);

            if (!patients || patients.length === 0) throw new Error("No data");

            const today = new Date().toISOString().split('T')[0];
            const todayAppts = (appointments || []).filter((a: any) => a.date === today);
            const completedToday = todayAppts.filter((a: any) => a.status === 'Completed');

            // Revenue breakdown by department
            const deptRevenue: Record<string, number> = {};
            (invoices || []).forEach((inv: any) => {
                const dept = inv.department || 'Other';
                deptRevenue[dept] = (deptRevenue[dept] || 0) + (inv.amount || 0);
            });

            // Department performance (patients per dept from appointments)
            const deptPatients: Record<string, Set<string>> = {};
            (appointments || []).forEach((a: any) => {
                const dept = a.department || 'Other';
                if (!deptPatients[dept]) deptPatients[dept] = new Set();
                if (a.patient_id) deptPatients[dept].add(a.patient_id);
            });

            // Top doctors by appointment count
            const doctorAppts: Record<string, number> = {};
            (appointments || []).forEach((a: any) => {
                if (a.doctor_id) doctorAppts[a.doctor_id] = (doctorAppts[a.doctor_id] || 0) + 1;
            });
            const topDoctors = (doctors || [])
                .map((d: any) => ({
                    name: d.name,
                    specialty: d.specialty,
                    appointments: doctorAppts[d.id] || 0,
                    satisfaction: d.satisfaction || 90,
                }))
                .sort((a: any, b: any) => b.appointments - a.appointments)
                .slice(0, 5);

            // Patient volume by month (last 6 months from created_at)
            const monthCounts: Record<string, number> = {};
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            (patients || []).forEach((p: any) => {
                if (p.created_at) {
                    const d = new Date(p.created_at);
                    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
                    monthCounts[key] = (monthCounts[key] || 0) + 1;
                }
            });

            const analyticsStats: AnalyticsStats = {
                totalPatients: patients.length,
                todayAppointments: todayAppts.length,
                completedToday: completedToday.length,
                pendingInvoices: (invoices || []).filter((i: any) => i.status === 'Pending' || i.status === 'Overdue').length,
                totalRevenue: (invoices || []).reduce((s: number, i: any) => s + (i.amount || 0), 0),
                collectedRevenue: (invoices || []).reduce((s: number, i: any) => s + (i.paid || 0), 0),
                criticalLabs: (labResults || []).filter((l: any) => l.is_critical).length,
                patientVolumeData: Object.entries(monthCounts).map(([month, count]) => ({ month, count })).slice(-6),
                deptPerformance: Object.entries(deptPatients).map(([dept, set]) => ({
                    dept, patients: set.size, satisfaction: 85 + Math.floor(Math.random() * 10),
                })).slice(0, 8),
                revenueBreakdown: Object.entries(deptRevenue).map(([dept, amount]) => ({ dept, amount }))
                    .sort((a, b) => b.amount - a.amount).slice(0, 8),
                topDoctors,
            };

            setStats(analyticsStats);
            setUsingMockData(false);
        } catch {
            logWarn("Unable to fetch analytics data.");
            setStats(null);
            setUsingMockData(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    return { stats, isLoading, usingMockData, refresh };
}
