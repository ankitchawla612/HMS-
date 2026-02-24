import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import {
    getPatients,
    getAppointments,
    getLabResults,
    getInvoices,
    getTriageEntries,
    getDoctors,
    getInventory,
    getWards,
    getBeds,
    getNursingTasks,
    getDepartments
} from "@/lib/data/supabase-queries";
import { loadAllData } from "@/lib/data/seed-helpers";
import {
    toBridgePatient,
    toBridgeAppointment,
    toBridgeLabResult,
    toBridgeInvoice,
    toBridgeDoctor,
    toBridgeTriage,
    toBridgeInventory,
    toBridgeWard,
    toBridgeBed,
    toBridgeTask
} from "@/lib/types/db-bridge";
import { logInfo, logWarn } from "@/lib/logger";

export function useScopedData() {
    const { user, isLoading: authLoading } = useAuth();

    const [scopedPatients, setScopedPatients] = useState<any[]>([]);
    const [scopedAppointments, setScopedAppointments] = useState<any[]>([]);
    const [scopedLabs, setScopedLabs] = useState<any[]>([]);
    const [scopedInvoices, setScopedInvoices] = useState<any[]>([]);
    const [scopedTriage, setScopedTriage] = useState<any[]>([]);
    const [scopedDoctors, setScopedDoctors] = useState<any[]>([]);
    const [scopedInventory, setScopedInventory] = useState<any[]>([]);
    const [scopedWards, setScopedWards] = useState<any[]>([]);
    const [scopedBeds, setScopedBeds] = useState<any[]>([]);
    const [scopedTasks, setScopedTasks] = useState<any[]>([]);
    const [scopedDepartments, setScopedDepartments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [usingMockData] = useState(false);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        if (!user) {
            setScopedPatients([]);
            setScopedAppointments([]);
            setScopedLabs([]);
            setScopedInvoices([]);
            setScopedTriage([]);
            setScopedDoctors([]);
            setScopedInventory([]);
            setScopedWards([]);
            setScopedBeds([]);
            setScopedTasks([]);
            setScopedDepartments([]);
            setIsLoading(false);
            return;
        }

        try {
            logInfo("Fetching data from Supabase...");
            const [
                patientsData,
                appointmentsData,
                labsData,
                invoicesData,
                triageData,
                doctorsData,
                inventoryData,
                wardsData,
                bedsData,
                tasksData,
                departmentsData
            ] = await Promise.all([
                getPatients(user.hospital_id),
                getAppointments(user.hospital_id),
                getLabResults(user.hospital_id),
                getInvoices(user.hospital_id),
                getTriageEntries(user.hospital_id),
                getDoctors(user.hospital_id),
                getInventory(user.hospital_id),
                getWards(user.hospital_id),
                getBeds(user.hospital_id),
                getNursingTasks(user.hospital_id),
                getDepartments(user.hospital_id),
                loadAllData(user.hospital_id) // Prime the synchronous cache
            ]);

            setScopedPatients(patientsData?.map(toBridgePatient) || []);
            setScopedAppointments(appointmentsData?.map(toBridgeAppointment) || []);
            setScopedLabs(labsData?.map(toBridgeLabResult) || []);
            setScopedInvoices(invoicesData?.map(toBridgeInvoice) || []);
            setScopedTriage(triageData?.map(toBridgeTriage) || []);
            setScopedDoctors(doctorsData?.map(toBridgeDoctor) || []);
            setScopedInventory(inventoryData?.map(toBridgeInventory) || []);
            setScopedWards(wardsData?.map(toBridgeWard) || []);
            setScopedBeds(bedsData?.map(toBridgeBed) || []);
            setScopedTasks(tasksData?.map(toBridgeTask) || []);
            setScopedDepartments(departmentsData || []);
        } catch (error) {
            logWarn("Unable to fetch data from Supabase. Returning empty datasets.");
            setScopedPatients([]);
            setScopedAppointments([]);
            setScopedLabs([]);
            setScopedInvoices([]);
            setScopedTriage([]);
            setScopedDoctors([]);
            setScopedInventory([]);
            setScopedWards([]);
            setScopedBeds([]);
            setScopedTasks([]);
            setScopedDepartments([]);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading) {
            refresh();
        }
    }, [user, authLoading, refresh]);

    return {
        scopedPatients,
        scopedAppointments,
        scopedLabs,
        scopedInvoices,
        scopedTriage,
        scopedDoctors,
        scopedInventory,
        scopedWards,
        scopedBeds,
        scopedTasks,
        scopedDepartments,
        // Aliases for backward compatibility
        patients: scopedPatients,
        appointments: scopedAppointments,
        labs: scopedLabs,
        invoices: scopedInvoices,
        triage: scopedTriage,
        doctors: scopedDoctors,
        inventory: scopedInventory,
        wards: scopedWards,
        beds: scopedBeds,
        tasks: scopedTasks,
        departments: scopedDepartments,
        isLoading: isLoading || authLoading,
        usingMockData,
        refresh
    };
}
