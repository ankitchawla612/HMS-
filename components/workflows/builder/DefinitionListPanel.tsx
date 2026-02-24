"use client"

import Link from "next/link"
import { Plus, GitBranch, Settings2 } from "lucide-react"
import type { WorkflowDefinition } from "@/lib/types/workflow.types"

const typeColors: Record<string, string> = {
    clinical: "bg-blue-100 text-blue-700",
    admin: "bg-purple-100 text-purple-700",
    custom: "bg-gray-100 text-gray-600",
}

interface DefinitionListPanelProps {
    definitions: WorkflowDefinition[]
    activeId?: string
    onNew: () => void
}

export function DefinitionListPanel({ definitions, activeId, onNew }: DefinitionListPanelProps) {
    return (
        <div className="w-64 shrink-0 bg-white border-r flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <GitBranch className="w-4 h-4 text-blue-600" />
                    Workflows
                </h3>
                <button
                    onClick={onNew}
                    className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {definitions.map(def => (
                    <Link key={def.id} href={`/workflows/builder/${def.id}`}>
                        <div className={`p-3 rounded-lg cursor-pointer transition-colors ${activeId === def.id ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50 border border-transparent"}`}>
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-medium text-gray-800 truncate flex-1">{def.name}</p>
                                <Settings2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${typeColors[def.workflow_type] ?? typeColors.custom}`}>
                                    {def.workflow_type}
                                </span>
                                {!def.is_active && (
                                    <span className="text-xs text-amber-600">Draft</span>
                                )}
                            </div>
                        </div>
                    </Link>
                ))}

                {definitions.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                        <p className="text-sm">No workflows yet.</p>
                        <p className="text-xs mt-1">Click + to create one.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
