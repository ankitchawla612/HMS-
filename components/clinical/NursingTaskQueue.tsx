"use client"

import { useState, useMemo } from "react"
import {
    ClipboardList,
    CheckCircle2,
    Circle,
    Clock,
    AlertCircle,
    Plus,
    User,
    Calendar,
    ArrowRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useScopedData } from "@/hooks/useScopedData"
import { updateNursingTaskStatus } from "@/lib/data/supabase-queries"
import { toast } from "sonner"

export function NursingTaskQueue() {
    const { tasks, patients, refresh, isLoading } = useScopedData()
    const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('Pending')

    const filteredTasks = useMemo(() => {
        if (filter === 'All') return tasks
        return tasks.filter(t => t.status === filter)
    }, [tasks, filter])

    const stats = useMemo(() => {
        const pending = tasks.filter(t => t.status === 'Pending').length
        const highPriority = tasks.filter(t => t.status === 'Pending' && t.priority === 'High').length
        return { pending, highPriority }
    }, [tasks])

    const handleToggle = async (taskId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed'
        toast.info(`Updating task status...`)
        try {
            await updateNursingTaskStatus(taskId, newStatus)
            toast.success(`Task ${newStatus === 'Completed' ? 'marked as done' : 'reopened'}`)
            refresh()
        } catch (error) {
            toast.error("Failed to update task")
        }
    }

    if (isLoading) {
        return <div className="p-8 text-center text-[#B8A99A]">Loading Task Queue...</div>
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-8 border-b border-[#B8A99A]/10 bg-[#FDFCFB]/50 flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Clinical Task Queue</h3>
                    <div className="flex gap-4 mt-2">
                        <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF9B85]" />
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-wider">{stats.pending} Pending</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            <span className="text-[10px] font-black text-red-500 uppercase tracking-wider">{stats.highPriority} Emergency</span>
                        </div>
                    </div>
                </div>

                <div className="flex bg-gray-100 p-1 rounded-xl">
                    {(['Pending', 'Completed', 'All'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                filter === f ? "bg-white text-[#2D2D2D] shadow-sm" : "text-[#B8A99A] hover:bg-gray-50"
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
                {filteredTasks.length === 0 ? (
                    <div className="p-20 text-center">
                        <CheckCircle2 size={48} className="mx-auto text-green-100 mb-4" />
                        <p className="text-sm font-bold text-[#B8A99A] uppercase tracking-widest">All caught up!</p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#B8A99A]/5">
                        {filteredTasks.map((task: any) => (
                            <div
                                key={task.id}
                                className={cn(
                                    "p-6 group hover:bg-[#FFF8F0]/20 transition-all flex items-start gap-4",
                                    task.status === 'Completed' && "opacity-60"
                                )}
                            >
                                <button
                                    onClick={() => handleToggle(task.id, task.status)}
                                    className={cn(
                                        "mt-1 h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                        task.status === 'Completed' ? "bg-green-500 border-green-500 text-white" : "border-[#B8A99A]/20 text-transparent hover:border-green-400"
                                    )}
                                >
                                    <CheckCircle2 size={14} />
                                </button>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h4 className={cn(
                                            "text-sm font-bold text-[#2D2D2D] truncate",
                                            task.status === 'Completed' && "line-through text-[#B8A99A]"
                                        )}>
                                            {task.type}
                                        </h4>
                                        <span className={cn(
                                            "text-[9px] font-black px-2 py-0.5 rounded-md uppercase",
                                            task.priority === 'High' ? "bg-red-50 text-red-500" :
                                                task.priority === 'Medium' ? "bg-blue-50 text-blue-500" :
                                                    "bg-gray-50 text-[#B8A99A]"
                                        )}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#B8A99A] font-medium line-clamp-1 mb-3">{task.description}</p>

                                    <div className="flex flex-wrap gap-4 items-center">
                                        <div className="flex items-center gap-1.5">
                                            <User size={12} className="text-[#B8A99A]" />
                                            <span className="text-[10px] font-bold text-[#2D2D2D]">
                                                {patients.find(p => p.id === task.patientId)?.name || 'Unknown Patient'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={12} className="text-[#B8A99A]" />
                                            <span className="text-[10px] font-bold text-[#B8A99A]">
                                                Due {new Date(task.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button className="h-10 w-10 rounded-2xl border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A] hover:bg-white hover:text-[#2D2D2D] transition-all opacity-0 group-hover:opacity-100">
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="p-6 border-t border-[#B8A99A]/10 bg-white">
                <button className="w-full h-12 rounded-2xl bg-[#2D2D2D] text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#2D2D2D]/10">
                    <Plus size={16} /> Create Task
                </button>
            </div>
        </div>
    )
}
