"use client"

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { logInfo } from '@/lib/logger'

export function useRealtimeSubscription(onDataChange: () => void) {
    const router = useRouter()

    useEffect(() => {
        // Create a single channel for all table updates
        const channel = supabase
            .channel('db-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'patients'
                },
                (payload) => {
                    logInfo('Realtime update (patients):', { payload })
                    onDataChange()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'appointments'
                },
                (payload) => {
                    logInfo('Realtime update (appointments):', { payload })
                    onDataChange()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'encounters'
                },
                (payload) => {
                    logInfo('Realtime update (encounters):', { payload })
                    onDataChange()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'triage_entries'
                },
                (payload) => {
                    logInfo('Realtime update (triage):', { payload })
                    onDataChange()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'lab_results'
                },
                (payload) => {
                    logInfo('Realtime update (labs):', { payload })
                    onDataChange()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'invoices'
                },
                (payload) => {
                    logInfo('Realtime update (invoices):', { payload })
                    onDataChange()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [onDataChange])
}
