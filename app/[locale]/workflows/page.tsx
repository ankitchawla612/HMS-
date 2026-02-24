"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { GitBranch, CheckSquare, Layers, ListTodo, Workflow, ArrowRight, Zap, Activity, Clock, Database, CheckCircle } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { useAuth } from "@/context/AuthContext"
import { Role } from "@/lib/rbac"

export default function WorkflowsHubPage() {
    const { instances, myTasks, notifications, loadInstances, loadMyTasks, loadDefinitions } = useWorkflow()
    const { role } = useAuth()
    const [seeding, setSeeding] = useState(false)
    const [seedResult, setSeedResult] = useState<{ created: number; skipped: number } | null>(null)

    const isAdmin = role === Role.SUPER_ADMIN || role === Role.HOSPITAL_ADMIN

    const handleSeed = async () => {
        setSeeding(true)
        setSeedResult(null)
        try {
            const res = await fetch("/api/workflows/seed", { method: "POST" })
            const data = await res.json()
            setSeedResult({ created: data.created ?? 0, skipped: data.skipped ?? 0 })
            if (data.created > 0) loadDefinitions()
        } finally {
            setSeeding(false)
        }
    }

    useEffect(() => {
        loadInstances()
        loadMyTasks()
    }, [loadInstances, loadMyTasks])

    const activeInstances = instances.filter(i => i.status === "in_progress")
    const pendingApprovals = instances.filter(i => {
        const def = (i as unknown as Record<string, unknown>).workflow_definitions as Record<string, unknown>
        return def?.workflow_type === "admin" && i.status === "in_progress"
    })
    const unreadNotifCount = notifications.filter(n => !n.is_read).length

    const modules = [
        {
            href: "/workflows/clinical",
            icon: GitBranch,
            title: "Care Pathways",
            description: "Track patient progress through clinical care chains — admission to discharge.",
            color: "from-blue-500 to-blue-600",
            bgLight: "bg-blue-50",
            iconColor: "text-blue-600",
            stat: `${activeInstances.filter(i => {
                const d = (i as unknown as Record<string, unknown>).workflow_definitions as Record<string, unknown>
                return d?.workflow_type === "clinical"
            }).length} active`,
        },
        {
            href: "/workflows/approvals",
            icon: CheckSquare,
            title: "Approvals",
            description: "Manage leave requests, purchase orders, and staff credential renewals with multi-level approval chains.",
            color: "from-purple-500 to-purple-600",
            bgLight: "bg-purple-50",
            iconColor: "text-purple-600",
            stat: `${pendingApprovals.length} pending`,
        },
        {
            href: "/workflows/my-tasks",
            icon: ListTodo,
            title: "My Tasks",
            description: "Your personal workflow task inbox — steps assigned to you or your role that need action.",
            color: "from-green-500 to-green-600",
            bgLight: "bg-green-50",
            iconColor: "text-green-600",
            stat: `${myTasks.length} tasks`,
        },
        {
            href: "/workflows/builder",
            icon: Layers,
            title: "Workflow Builder",
            description: "Design custom workflows visually using a drag-and-drop node canvas. Build once, run anywhere.",
            color: "from-gray-600 to-gray-700",
            bgLight: "bg-gray-50",
            iconColor: "text-gray-600",
            stat: "Admin only",
        },
    ]

    return (
        <div className="p-6 space-y-8 max-w-5xl mx-auto">
            {/* Hero */}
            <div className="text-center py-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4">
                    <Workflow className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900">Workflow Engine</h1>
                <p className="text-gray-500 mt-2 max-w-lg mx-auto">
                    Orchestrate clinical care pathways, admin approvals, and custom automations — all from one place.
                </p>
            </div>

            {/* Admin: Seed Templates */}
            {isAdmin && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-amber-900">Seed Workflow Templates</p>
                            <p className="text-xs text-amber-700">Load the 6 built-in templates (OPD, Emergency, Discharge, Leave, PO, Credentials). Safe to run multiple times.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {seedResult && (
                            <span className="flex items-center gap-1.5 text-xs text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                                <CheckCircle className="w-3.5 h-3.5" />
                                {seedResult.created} created, {seedResult.skipped} skipped
                            </span>
                        )}
                        <button
                            onClick={handleSeed}
                            disabled={seeding}
                            className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors"
                        >
                            {seeding ? "Seeding…" : "Seed Templates"}
                        </button>
                    </div>
                </div>
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Activity className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-gray-900">{activeInstances.length}</p>
                        <p className="text-xs text-gray-500">Active Workflows</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <ListTodo className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-gray-900">{myTasks.length}</p>
                        <p className="text-xs text-gray-500">My Open Tasks</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <CheckSquare className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-gray-900">{pendingApprovals.length}</p>
                        <p className="text-xs text-gray-500">Pending Approvals</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-gray-900">{unreadNotifCount}</p>
                        <p className="text-xs text-gray-500">Unread Alerts</p>
                    </div>
                </div>
            </div>

            {/* Module cards */}
            <div className="grid sm:grid-cols-2 gap-5">
                {modules.map(mod => {
                    const Icon = mod.icon
                    return (
                        <Link key={mod.href} href={mod.href}>
                            <div className="group bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-gray-300 transition-all cursor-pointer h-full">
                                <div className="flex items-start justify-between gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${mod.bgLight}`}>
                                        <Icon className={`w-6 h-6 ${mod.iconColor}`} />
                                    </div>
                                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                        {mod.stat}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <h3 className="font-semibold text-gray-900 text-lg">{mod.title}</h3>
                                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">{mod.description}</p>
                                </div>
                                <div className="mt-4 flex items-center text-sm font-medium text-blue-600 group-hover:gap-2 gap-1 transition-all">
                                    Open <ArrowRight className="w-4 h-4" />
                                </div>
                            </div>
                        </Link>
                    )
                })}
            </div>

            {/* Recent activity */}
            {activeInstances.length > 0 && (
                <div className="bg-white border rounded-2xl p-5">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        Recent Active Workflows
                    </h3>
                    <div className="space-y-3">
                        {activeInstances.slice(0, 5).map(inst => {
                            const def = (inst as unknown as Record<string, unknown>).workflow_definitions as Record<string, unknown>
                            return (
                                <div key={inst.id} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                                    <div>
                                        <span className="font-medium text-gray-900">{inst.entity_label ?? inst.entity_id}</span>
                                        <span className="text-gray-400 mx-2">·</span>
                                        <span className="text-gray-500">{def?.name as string}</span>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        Step {inst.current_step_order + 1}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
