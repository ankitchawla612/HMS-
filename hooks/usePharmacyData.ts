"use client";
import { useState, useEffect, useCallback } from "react";
import { getInventory, getPrescriptions } from "@/lib/data/supabase-queries";
import { logInfo, logWarn } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";

export function usePharmacyData() {
    const { user } = useAuth();
    const [inventory, setInventory] = useState<any[]>([]);
    const [prescriptions, setPrescriptions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [usingMockData, setUsingMockData] = useState(false);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            logInfo("Fetching pharmacy data from Supabase...");
            const [inventoryData, prescriptionsData] = await Promise.all([
                getInventory(user?.hospital_id),
                getPrescriptions(user?.hospital_id),
            ]);

            if (inventoryData && inventoryData.length > 0) {
                setInventory(inventoryData);
                setPrescriptions(prescriptionsData || []);
                setUsingMockData(false);
            } else {
                throw new Error("Empty pharmacy data");
            }
        } catch {
            logWarn("Unable to fetch pharmacy data, using empty state.");
            setInventory([]);
            setPrescriptions([]);
            setUsingMockData(true);
        } finally {
            setIsLoading(false);
        }
    }, [user?.hospital_id]);

    useEffect(() => { refresh(); }, [refresh]);

    // Computed analytics
    const lowStockItems = inventory.filter((item: any) =>
        item.status === 'Low Stock' || item.status === 'Critical'
    );
    const totalValue = inventory.reduce((sum: number, item: any) =>
        sum + (item.stock || 0) * (item.unit_price || 0), 0
    );

    return {
        inventory,
        prescriptions,
        lowStockItems,
        totalValue,
        isLoading,
        usingMockData,
        refresh,
    };
}
