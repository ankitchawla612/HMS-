"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { Building2, Plus, Edit2, Trash2, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { logAuditEvent } from "@/lib/audit";

interface Department {
    id: string;
    name: string;
    description: string;
    active?: boolean;
    staffCount?: number;
    [key: string]: any; // Index signature for Json compatibility
}

export function DepartmentSettings() {
    const { user } = useAuth();
    const [departments, setDepartments] = useState<Department[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Add/Edit State
    const [isEditing, setIsEditing] = useState<string | null>(null); // 'new' or department id
    const [editForm, setEditForm] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchDepartments();
    }, [user?.hospital_id]);

    const fetchDepartments = async () => {
        if (!user?.hospital_id) return;
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('hospitals')
                .select('settings')
                .eq('id', user.hospital_id)
                .single();

            if (error) throw error;

            const currentSettings = (data?.settings || {}) as { departments?: Department[] };

            const defaultDepts: Department[] = [
                { id: '1', name: 'Emergency', description: 'Immediate medical care', active: true, staffCount: 0 },
                { id: '2', name: 'Cardiology', description: 'Heart and cardiovascular care', active: true, staffCount: 0 },
                { id: '3', name: 'Neurology', description: 'Brain and nervous system care', active: true, staffCount: 0 },
            ];

            setDepartments(currentSettings.departments || defaultDepts);
        } catch (error) {
            console.error("Error fetching departments:", error);
            toast.error("Failed to load departments");
        } finally {
            setIsLoading(false);
        }
    };

    const saveDepartments = async (newDepartments: Department[]) => {
        if (!user?.hospital_id) return;
        setIsSaving(true);
        try {
            // First fetch current settings to prevent overwriting other keys like branding
            const { data: currentData } = await supabase
                .from('hospitals')
                .select('settings')
                .eq('id', user.hospital_id)
                .single();

            const updatedSettings = {
                ...((currentData?.settings as object) || {}),
                departments: newDepartments
            };

            const { error } = await supabase
                .from('hospitals')
                .update({ settings: updatedSettings })
                .eq('id', user.hospital_id);

            if (error) throw error;

            setDepartments(newDepartments);
            toast.success("Departments updated successfully");

            logAuditEvent({
                actor_id: user.id,
                action: 'UPDATE',
                resource_type: 'hospital_departments',
                metadata: { departments: newDepartments }
            });

        } catch (error) {
            console.error("Error saving departments:", error);
            toast.error("Failed to save changes");
        } finally {
            setIsSaving(false);
            setIsEditing(null);
            setEditForm({ name: '', description: '' });
        }
    };

    const handleSaveNew = () => {
        if (!editForm.name.trim()) return toast.error("Department name is required");

        const newDept: Department = {
            id: `dept-${Date.now()}`,
            name: editForm.name,
            description: editForm.description
        };

        saveDepartments([...departments, newDept]);
    };

    const handleSaveEdit = (id: string) => {
        if (!editForm.name.trim()) return toast.error("Department name is required");

        const updated = departments.map(d =>
            d.id === id ? { ...d, name: editForm.name, description: editForm.description } : d
        );
        saveDepartments(updated);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this department? Users assigned to it will retain their assignment but the department will no longer appear in future selections.")) {
            const updated = departments.filter(d => d.id !== id);
            saveDepartments(updated);
        }
    };

    if (isLoading) {
        return <div className="p-8 flex items-center justify-center text-white/50"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-serif font-black tracking-tight flex items-center gap-2">
                        <Building2 className="text-[#FFCDA2]" size={20} /> Departments
                    </h2>
                    <p className="text-sm text-white/50">Configure the organizational units within your hospital.</p>
                </div>
                {!isEditing && (
                    <button
                        onClick={() => {
                            setEditForm({ name: '', description: '' });
                            setIsEditing('new');
                        }}
                        className="bg-[#1A1A1A] hover:bg-[#FFCDA2]/10 border border-[#FFCDA2]/30 text-[#FFCDA2] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2"
                    >
                        <Plus size={14} /> Add Department
                    </button>
                )}
            </div>

            <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                {isEditing === 'new' && (
                    <div className="p-4 border-b border-white/10 bg-white/5 flex gap-4 items-start">
                        <div className="flex-1 space-y-3">
                            <input
                                type="text"
                                placeholder="Department Name (e.g., Cardiology)"
                                value={editForm.name}
                                onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full bg-[#242424] border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-[#FFCDA2]/50"
                            />
                            <input
                                type="text"
                                placeholder="Description (Optional)"
                                value={editForm.description}
                                onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                className="w-full bg-[#242424] border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-[#FFCDA2]/50"
                            />
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                            <button
                                onClick={handleSaveNew}
                                disabled={isSaving}
                                className="h-9 px-4 rounded-lg bg-[#FFCDA2] text-black text-xs font-bold flex items-center gap-2 hover:bg-white transition-colors"
                            >
                                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <><Check size={14} /> Save</>}
                            </button>
                            <button
                                onClick={() => setIsEditing(null)}
                                className="h-9 px-4 rounded-lg bg-white/5 text-white/70 text-xs font-bold flex items-center gap-2 hover:bg-white/10 transition-colors"
                            >
                                <X size={14} /> Cancel
                            </button>
                        </div>
                    </div>
                )}

                <div className="divide-y divide-white/5">
                    {departments.map(dept => (
                        <div key={dept.id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between group">
                            {isEditing === dept.id ? (
                                // Inline Edit Form
                                <div className="flex gap-4 items-start w-full">
                                    <div className="flex-1 space-y-3">
                                        <input
                                            type="text"
                                            value={editForm.name}
                                            onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full bg-[#242424] border border-[#FFCDA2]/50 rounded-lg px-4 py-2 text-sm text-white focus:outline-none"
                                        />
                                        <input
                                            type="text"
                                            value={editForm.description}
                                            onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                            className="w-full bg-[#242424] border border-[#FFCDA2]/50 rounded-lg px-4 py-2 text-sm text-white focus:outline-none"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button
                                            onClick={() => handleSaveEdit(dept.id)}
                                            disabled={isSaving}
                                            className="h-9 px-4 rounded-lg bg-[#FFCDA2] text-black text-xs font-bold flex items-center gap-2 hover:bg-white transition-colors"
                                        >
                                            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <><Check size={14} /> Save</>}
                                        </button>
                                        <button
                                            onClick={() => setIsEditing(null)}
                                            className="h-9 px-4 rounded-lg bg-white/5 text-white/70 text-xs font-bold flex items-center gap-2 hover:bg-white/10 transition-colors"
                                        >
                                            <X size={14} /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // Display Row
                                <>
                                    <div>
                                        <h3 className="font-bold text-white text-sm">{dept.name}</h3>
                                        <p className="text-white/50 text-xs mt-1">{dept.description || "No description provided."}</p>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => {
                                                setEditForm({ name: dept.name, description: dept.description });
                                                setIsEditing(dept.id);
                                            }}
                                            className="h-8 w-8 rounded-lg bg-white/5 text-white/70 flex items-center justify-center hover:bg-white/10 transition-colors"
                                        >
                                            <Edit2 size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(dept.id)}
                                            className="h-8 w-8 rounded-lg bg-white/5 text-red-400 flex items-center justify-center hover:bg-red-400/20 transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                    {departments.length === 0 && isEditing !== 'new' && (
                        <div className="p-8 text-center text-white/50 text-sm">
                            No departments configured yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
