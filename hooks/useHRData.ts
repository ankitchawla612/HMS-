"use client";
import { useState, useEffect, useCallback } from "react";
import { getStaff, getNurses, getShifts, getCredentials, getDepartments } from "@/lib/data/supabase-queries";
import { logInfo, logWarn } from "@/lib/logger";
import { useAuth } from "@/context/AuthContext";

export function useHRData() {
    const { user } = useAuth();
    const [staff, setStaff] = useState<any[]>([]);
    const [nurses, setNurses] = useState<any[]>([]);
    const [shifts, setShifts] = useState<any[]>([]);
    const [credentials, setCredentials] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [usingMockData, setUsingMockData] = useState(false);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            logInfo("Fetching HR data from Supabase...");
            const [staffData, nursesData, shiftsData, credentialsData, departmentsData] = await Promise.all([
                getStaff(user?.hospital_id),
                getNurses(user?.hospital_id),
                getShifts(user?.hospital_id),
                getCredentials(user?.hospital_id),
                getDepartments(user?.hospital_id),
            ]);

            if (staffData && staffData.length > 0) {
                setStaff(staffData);
                setNurses(nursesData || []);
                setShifts(shiftsData || []);
                setCredentials(credentialsData || []);
                setDepartments(departmentsData || []);
                setUsingMockData(false);
            } else {
                throw new Error("Empty HR data");
            }
        } catch {
            logWarn("Unable to fetch HR data, using empty state.");
            setStaff([]);
            setNurses([]);
            setShifts([]);
            setCredentials([]);
            setDepartments([]);
            setUsingMockData(true);
        } finally {
            setIsLoading(false);
        }
    }, [user?.hospital_id]);

    useEffect(() => { refresh(); }, [refresh]);

    return {
        staff,
        nurses,
        shifts,
        credentials,
        departments,
        isLoading,
        usingMockData,
        refresh,
    };
}
