
"use client"

import { useReportWebVitals } from 'next/web-vitals'
import * as Sentry from '@sentry/nextjs'

export function WebVitals() {
    useReportWebVitals((metric) => {
        // Log to Sentry as a metric
        // Note: Sentry.metrics is currently in alpha/beta for some SDKs, 
        // using generic event for now or custom tags if preferred.
        // Standard approach for Sentry + Vitals:

        const { id, name, label, value } = metric;

        Sentry.captureMessage(`Web Vital: ${name}`, {
            level: 'info',
            tags: {
                metricId: id,
                metricValue: value.toString(),
                metricLabel: label,
            },
            extra: {
                ...metric
            }
        });
    })

    return null
}
