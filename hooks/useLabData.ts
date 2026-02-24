"use client";
import { useState, useEffect, useCallback } from "react";
import { getLabResults, getImagingOrders } from "@/lib/data/supabase-queries";
import { logInfo, logWarn } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";

export function useLabData() {
    const { user } = useAuth();
    const [labResults, setLabResults] = useState<any[]>([]);
    const [imagingOrders, setImagingOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [usingMockData, setUsingMockData] = useState(false);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            logInfo("Fetching lab data from Supabase...");
            const [labData, imagingData] = await Promise.all([
                getLabResults(user?.hospital_id),
                getImagingOrders(user?.hospital_id),
            ]);

            if (labData && labData.length > 0) {
                setLabResults(labData);
                setImagingOrders(imagingData || []);
                setUsingMockData(false);
            } else {
                throw new Error("Empty lab data");
            }
        } catch {
            logWarn("Unable to fetch lab data, using empty state.");
            setLabResults([]);
            setImagingOrders([]);
            setUsingMockData(true);
        } finally {
            setIsLoading(false);
        }
    }, [user?.hospital_id]);

    useEffect(() => { refresh(); }, [refresh]);

    // Computed stats
    const pendingTests = labResults.filter((r: any) => r.status === 'Pending');
    const criticalResults = labResults.filter((r: any) => r.is_critical);
    const completedTests = labResults.filter((r: any) => r.status === 'Ready' || r.status === 'Delivered');

    return {
        labResults,
        imagingOrders,
        pendingTests,
        criticalResults,
        completedTests,
        isLoading,
        usingMockData,
        refresh,
    };
}
