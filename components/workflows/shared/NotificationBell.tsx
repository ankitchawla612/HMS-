"use client"

import { useState, useEffect, useCallback } from "react"
import { GitBranch, Check, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/context/AuthContext"
import type { WorkflowNotification } from "@/lib/types/workflow.types"

const typeConfig = {
    action_required: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
    completed: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    rejected: { icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
    info: { icon: GitBranch, color: "text-blue-600", bg: "bg-blue-50" },
}

export function WorkflowNotificationBell() {
    const { user } = useAuth()
    const [notifications, setNotifications] = useState<WorkflowNotification[]>([])
    const [isOpen, setIsOpen] = useState(false)

    const load = useCallback(async () => {
        const res = await fetch("/api/workflows/notifications")
        if (res.ok) setNotifications(await res.json())
    }, [])

    useEffect(() => { if (user) load() }, [user, load])

    // Realtime
    useEffect(() => {
        if (!user) return
        const channel = supabase
            .channel("wf_notif_bell")
            .on("postgres_changes", {
                event: "INSERT",
                schema: "public",
                table: "workflow_notifications",
                filter: `recipient_user_id=eq.${user.id}`,
            }, (payload: { new: WorkflowNotification }) => {
                setNotifications(prev => [payload.new, ...prev])
            })
            .subscribe()
        return () => { supabase.removeChannel(channel) }
    }, [user])

    const markRead = async (id: string) => {
        await fetch("/api/workflows/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        })
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    }

    const unreadCount = notifications.filter(n => !n.is_read).length

    if (!user) return null

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(o => !o)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl hover:bg-blue-50 transition-colors"
                title="Workflow notifications"
            >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 border border-blue-200">
                    <GitBranch size={16} className="text-blue-600" />
                </div>
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white ring-2 ring-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 top-12 z-50 w-80 bg-white rounded-2xl shadow-2xl border overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b">
                            <h3 className="text-sm font-semibold text-gray-900">Workflow Tasks</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={() => notifications.filter(n => !n.is_read).forEach(n => markRead(n.id))}
                                    className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                >
                                    <Check className="w-3 h-3" /> Mark all read
                                </button>
                            )}
                        </div>

                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">
                                    <GitBranch className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No workflow notifications</p>
                                </div>
                            ) : (
                                notifications.slice(0, 10).map(notif => {
                                    const cfg = typeConfig[notif.notification_type] ?? typeConfig.info
                                    const Icon = cfg.icon
                                    return (
                                        <div
                                            key={notif.id}
                                            onClick={() => markRead(notif.id)}
                                            className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-0 ${!notif.is_read ? "bg-blue-50/50" : ""}`}
                                        >
                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${cfg.bg}`}>
                                                <Icon className={`w-4 h-4 ${cfg.color}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-gray-700 leading-snug">{notif.message}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {new Date(notif.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                </p>
                                            </div>
                                            {!notif.is_read && <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0" />}
                                        </div>
                                    )
                                })
                            )}
                        </div>

                        <div className="px-4 py-2 border-t bg-gray-50">
                            <Link
                                href="/workflows/my-tasks"
                                onClick={() => setIsOpen(false)}
                                className="block text-center text-xs text-blue-600 hover:text-blue-800 font-medium"
                            >
                                View all tasks →
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
