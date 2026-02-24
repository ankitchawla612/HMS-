"use client"

import { Shield, Users, Activity, Lock } from "lucide-react"
import { getAuditTrailEntries } from "@/lib/data/seed-helpers"

export default function SettingsDashboard() {
    const seedAudit = getAuditTrailEntries()
    const auditLogs = [
        { id: 1, action: "Viewed Patient Record (PID-102)", user: seedAudit[0]?.user, time: "10:45 AM", status: "Authorized" },
        { id: 2, action: "Modified Billing Invoice #101", user: seedAudit[1]?.user, time: "09:30 AM", status: "Authorized" },
        { id: 3, action: "Exported Patient List", user: seedAudit[2]?.user, time: "Yesterday", status: "Flagged" },
    ]

    return (
        <div className="space-y-6">
            <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Security & Compliance (HIPAA/NDHM)</h2>
                <div className="grid gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-lg border p-4 dark:border-gray-700">
                        <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30">
                            <Shield className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">ABDM Connected</p>
                            <p className="text-xs text-green-600">Active</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border p-4 dark:border-gray-700">
                        <div className="rounded-full bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/30">
                            <Lock className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Role-Based Access</p>
                            <p className="text-xs text-gray-500">Enforced</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border bg-white shadow-sm dark:bg-gray-800 dark:border-gray-700">
                <div className="border-b px-6 py-4 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Audit Logs</h2>
                </div>
                <div className="divide-y dark:divide-gray-700">
                    {auditLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                            <div className="flex items-center gap-3">
                                <Activity className="h-4 w-4 text-gray-400" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{log.action}</p>
                                    <p className="text-xs text-gray-500">by {log.user} • {log.time}</p>
                                </div>
                            </div>
                            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${log.status === 'Flagged' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                }`}>
                                {log.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
