"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

/**
 * Generic hook to fetch a single record by ID from any Supabase table.
 * Now includes tenant-awareness via hospital_id.
 */
export function useSupabaseRecord<T = any>(table: string, id: string | string[] | undefined, nameField = 'id') {
    const { user } = useAuth();
    const [data, setData] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!id) { setIsLoading(false); return; }
        const resolvedId = Array.isArray(id) ? id[0] : id;

        setIsLoading(true);
        let query = supabase.from(table as any).select('*').eq('id', resolvedId);

        // Add tenant filter if hospital_id exists (RLS would enforce this too)
        if (user?.hospital_id) {
            query = query.eq('hospital_id', user.hospital_id);
        }

        query.single().then(({ data, error }) => {
            if (error) {
                console.warn(`Failed to fetch ${table}/${resolvedId}:`, error.message);
                setData(null);
            } else {
                setData(data as T);
            }
            setIsLoading(false);
        });
    }, [table, id, user?.hospital_id]);

    return { data, isLoading };
}

/**
 * Hook to fetch multiple records with a filter from Supabase.
 * Now includes tenant-awareness via hospital_id.
 */
export function useSupabaseQuery<T = any>(table: string, filterColumn?: string, filterValue?: string | string[] | undefined) {
    const { user } = useAuth();
    const [data, setData] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        let query = supabase.from(table as any).select('*');

        if (filterColumn && filterValue) {
            const resolvedValue = Array.isArray(filterValue) ? filterValue[0] : filterValue;
            query = query.eq(filterColumn, resolvedValue);
        }

        // Add tenant filter if hospital_id exists
        if (user?.hospital_id) {
            query = query.eq('hospital_id', user.hospital_id);
        }

        query.then(({ data, error }) => {
            if (error) {
                console.warn(`Failed to fetch ${table}:`, error.message);
                setData([]);
            } else {
                setData((data || []) as T[]);
            }
            setIsLoading(false);
        });
    }, [table, filterColumn, filterValue, user?.hospital_id]);

    return { data, isLoading };
}
