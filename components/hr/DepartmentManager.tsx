"use client"

import { useState, useEffect } from "react"
import {
    Plus,
    Search,
    MoreVertical,
    Edit2,
    Trash2,
    Layout,
    Palette,
    Settings,
    Loader2,
    Check,
    X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

interface Department {
    id: string
    title: string
    service_line: string
    theme: string
    kpis: any[]
    main_view: any
    widgets: any[]
}

const THEME_OPTIONS = [
    "from-rose-500 to-pink-500",
    "from-emerald-500 to-teal-500",
    "from-amber-500 to-orange-500",
    "from-blue-500 to-indigo-500",
    "from-indigo-500 to-purple-500",
    "from-charcoal to-slate-700"
]

export default function DepartmentManager({ searchQuery = "" }: { searchQuery?: string }) {
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingDept, setEditingDept] = useState<Department | null>(null)
    const [formData, setFormData] = useState<Partial<Department>>({
        id: "",
        title: "",
        service_line: "Clinical",
        theme: THEME_OPTIONS[0],
        kpis: [],
        main_view: { type: "kanban" },
        widgets: []
    })

    useEffect(() => {
        fetchDepartments()
    }, [])

    const fetchDepartments = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('departments')
                .select('*')
                .order('title')

            if (error) throw error
            setDepartments((data as any) || [])
        } catch (err) {
            console.error("Error fetching departments:", err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingDept) {
                const { error } = await supabase
                    .from('departments')
                    .update(formData as never)
                    .eq('id', editingDept.id)
                if (error) throw error
            } else {
                const payload = {
                    id: formData.id!,
                    title: formData.title!,
                    service_line: formData.service_line!,
                    theme: formData.theme!,
                    main_view: formData.main_view || { type: "kanban" },
                    kpis: formData.kpis || [],
                    widgets: formData.widgets || []
                }
                const { error } = await supabase
                    .from('departments')
                    .insert([payload] as never)
                if (error) throw error
            }
            setIsModalOpen(false)
            setEditingDept(null)
            fetchDepartments()
        } catch (err) {
            console.error("Error saving department:", err)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this department?")) return
        try {
            const { error } = await supabase
                .from('departments')
                .delete()
                .eq('id', id)
            if (error) throw error
            fetchDepartments()
        } catch (err) {
            console.error("Error deleting department:", err)
        }
    }

    const filteredDepts = departments.filter(d =>
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.id.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Organizational Units</h2>
                    <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest">Manage hospital departments and service lines</p>
                </div>
                <button
                    onClick={() => {
                        setEditingDept(null)
                        setFormData({
                            id: "",
                            title: "",
                            service_line: "Clinical",
                            theme: THEME_OPTIONS[0],
                            kpis: [],
                            main_view: { type: "kanban" },
                            widgets: []
                        })
                        setIsModalOpen(true)
                    }}
                    className="h-12 px-6 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#3D3D3D] transition-all flex items-center gap-3 shadow-lg shadow-charcoal/20"
                >
                    <Plus size={18} /> Add New Department
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-48 bg-white rounded-[32px] border border-[#B8A99A]/10 animate-pulse" />
                    ))
                ) : filteredDepts.map(dept => (
                    <div key={dept.id} className="bg-white rounded-[32px] p-6 border border-[#B8A99A]/10 shadow-[0_4px_25px_rgba(0,0,0,0.02)] hover:border-[#FFCDA2] transition-all group">
                        <div className="flex justify-between items-start mb-6">
                            <div className={cn(
                                "h-14 w-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg",
                                dept.theme || THEME_OPTIONS[0]
                            )}>
                                {dept.title[0]}
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => {
                                        setEditingDept(dept)
                                        setFormData(dept)
                                        setIsModalOpen(true)
                                    }}
                                    className="h-8 w-8 rounded-lg bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-charcoal border border-transparent hover:border-[#B8A99A]/15 flex items-center justify-center transition-all shadow-sm"
                                >
                                    <Edit2 size={14} />
                                </button>
                                <button
                                    onClick={() => handleDelete(dept.id)}
                                    className="h-8 w-8 rounded-lg bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-red-500 border border-transparent hover:border-red-100 flex items-center justify-center transition-all shadow-sm"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-serif font-bold text-[#2D2D2D]">{dept.title}</h3>
                                <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">{dept.service_line}</p>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-[#B8A99A]/5">
                                <div className="flex items-center gap-1.5">
                                    <Layout size={12} className="text-[#FFCDA2]" />
                                    <span className="text-[9px] font-black text-[#2D2D2D] uppercase tracking-tighter">ID: {dept.id}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Settings size={12} className="text-[#FFCDA2]" />
                                    <span className="text-[9px] font-black text-[#2D2D2D] uppercase tracking-tighter">{dept.widgets?.length || 0} Widgets</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white w-full max-w-[500px] rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-2xl font-serif font-bold text-charcoal">{editingDept ? "Edit Department" : "New Department"}</h3>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="h-10 w-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-[#B8A99A] transition-all">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Department ID</label>
                                        <input
                                            required
                                            value={formData.id}
                                            onChange={e => setFormData({ ...formData, id: e.target.value })}
                                            placeholder="e.g. oncology"
                                            className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-100 text-sm font-bold outline-none focus:border-[#FFCDA2] transition-colors"
                                            disabled={!!editingDept}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Service Line</label>
                                        <select
                                            value={formData.service_line}
                                            onChange={e => setFormData({ ...formData, service_line: e.target.value })}
                                            className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-100 text-sm font-bold outline-none focus:border-[#FFCDA2] transition-colors"
                                        >
                                            <option>Clinical</option>
                                            <option>Support</option>
                                            <option>Administrative</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Department Title</label>
                                    <input
                                        required
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="Full Department Name"
                                        className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-100 text-sm font-bold outline-none focus:border-[#FFCDA2] transition-colors"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Theme / Visual Style</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {THEME_OPTIONS.map(theme => (
                                            <button
                                                key={theme}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, theme })}
                                                className={cn(
                                                    "h-12 rounded-xl bg-gradient-to-br border-4 transition-all flex items-center justify-center",
                                                    theme,
                                                    formData.theme === theme ? "border-[#FFCDA2]" : "border-transparent"
                                                )}
                                            >
                                                {formData.theme === theme && <Check size={16} className="text-white" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full h-14 rounded-2xl bg-[#FFCDA2] text-charcoal text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB17D] transition-all"
                            >
                                {editingDept ? "Update Department" : "Initialize Unit"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
