"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { logInfo, logWarn } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";

export function useNursingData() {
    const { user } = useAuth();
    const [nursingTasks, setNursingTasks] = useState<any[]>([]);
    const [prescriptions, setPrescriptions] = useState<any[]>([]);
    const [vitals, setVitals] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useCallback(async () => {
        if (!user?.hospital_id) return;
        setIsLoading(true);
        try {
            logInfo("Fetching nursing data from Supabase...");
            const [tasksData, rxData, vitalsData] = await Promise.all([
                supabase.from('nursing_tasks').select('*').eq('hospital_id', user.hospital_id).order('due_time'),
                supabase.from('prescriptions').select('*').eq('hospital_id', user.hospital_id).eq('status', 'active').order('created_at', { ascending: false }),
                supabase.from('patient_vitals').select('*').eq('hospital_id', user.hospital_id).order('recorded_at', { ascending: false }),
            ]);

            setNursingTasks(tasksData.data || []);
            setPrescriptions(rxData.data || []);
            setVitals(vitalsData.data || []);
        } catch (error) {
            logWarn("Unable to fetch nursing data from Supabase.");
            setNursingTasks([]);
            setPrescriptions([]);
            setVitals([]);
        } finally {
            setIsLoading(false);
        }
    }, [user?.hospital_id]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    // Computed values
    const pendingTasks = nursingTasks.filter((t: any) => t.status === 'pending' || t.status === 'in_progress');
    const activeMeds = prescriptions.filter((m: any) => m.status === 'active').slice(0, 5);
    const abnormalVitals = vitals.filter((v: any) =>
        (v.bp_systolic && (v.bp_systolic > 160 || v.bp_systolic < 90)) ||
        (v.pulse && (v.pulse > 120)) ||
        (v.spo2 && v.spo2 < 92) ||
        (v.temp && v.temp > 38.5)
    ).slice(0, 4);

    return {
        nursingTasks,
        prescriptions,
        vitals,
        pendingTasks,
        activeMeds,
        abnormalVitals,
        isLoading,
        refresh
    };
}
