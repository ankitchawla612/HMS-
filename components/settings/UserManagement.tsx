"use client"

import { useState } from "react"
import {
    Users,
    ShieldCheck,
    Search,
    Plus,
    MoreVertical,
    Mail,
    Building2,
    Clock,
    Camera,
    Lock,
    Smartphone,
    Globe,
    Calendar,
    Check,
    X,
    ChevronRight,
    Filter,
    Download,
    Trash2,
    Key,
    Eye,
    Edit2,
    Link,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// --- Types ---
type Tab = "Users" | "Roles"

interface User {
    id: string
    name: string
    email: string
    role: string
    department: string
    status: "Active" | "Inactive"
    lastActive: string
    avatar?: string
    linkedProfileId?: string
}

interface Role {
    id: string
    name: string
    userCount: number
    description: string
    permissions: Record<string, string[]> // module -> actions
}

import { supabase } from "@/lib/supabase"
import { useEffect } from "react"
import { useAuth } from "@/context/AuthContext"

const MODULES = ["Patients", "Appointments", "Billing", "Clinical", "Pharmacy", "Laboratory"]
const ACTIONS = ["View", "Create", "Edit", "Delete"]

const StatPill = ({ label, value, color }: any) => (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-100">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">{label}</span>
        <span className={cn("text-[10px] font-black", color)}>{value}</span>
    </div>
)

const Checkbox = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button
        onClick={onChange}
        className={cn(
            "h-5 w-5 rounded-md border transition-all flex items-center justify-center",
            checked ? "bg-[#FFCDA2] border-[#FFCDA2] shadow-sm" : "border-[#B8A99A]/30 bg-white hover:border-[#FFCDA2]"
        )}
    >
        {checked && <Check size={12} className="text-white" />}
    </button>
)

export function UserManagement() {
    const { user: authUser } = useAuth()
    const [activeTab, setActiveTab] = useState<Tab>("Users")
    const [searchQuery, setSearchQuery] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isEditorOpen, setIsEditorOpen] = useState(false)
    const [users, setUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [roles, setRoles] = useState<Role[]>([])
    const [availableDepartments, setAvailableDepartments] = useState<string[]>([])

    const fetchData = async () => {
        if (!authUser?.hospital_id) return;
        setIsLoading(true);
        try {
            // 1. Fetch Users scoped to Hospital
            const { data: profiles, error: profileErr } = await supabase
                .from('profiles')
                .select('id, full_name, role, department')
                .eq('hospital_id', authUser.hospital_id);

            if (profileErr) throw profileErr;

            const mappedUsers: User[] = (profiles || []).map((p: any) => ({
                id: p.id,
                name: p.full_name || "Unknown User",
                email: `${p.full_name?.toLowerCase().replace(/\s+/g, '.')}@kognith.com`, // We don't have email in profiles cleanly right now, simulate for UI
                role: p.role || "Unassigned",
                department: p.department || "General",
                status: "Active",
                lastActive: "Just now"
            }));

            setUsers(mappedUsers);

            // 2. Fetch configured Departments for this hospital
            const { data: hospData, error: hospErr } = await supabase
                .from('hospitals')
                .select('settings')
                .eq('id', authUser.hospital_id)
                .single();

            const settings = (hospData?.settings || {}) as { departments?: any[] };

            if (!hospErr && settings.departments) {
                const depNames = settings.departments.map((d: any) => d.name);
                setAvailableDepartments(depNames);
            } else {
                setAvailableDepartments(["Cardiology", "Neurology", "Pediatrics", "General", "Oncology"]);
            }

            // 3. Setup Roles
            const currentRoles: Role[] = [
                { id: "r1", name: "SUPER_ADMIN", userCount: mappedUsers.filter(u => u.role === 'SUPER_ADMIN').length, description: "Full system access across all tenants.", permissions: {} },
                { id: "r2", name: "HOSPITAL_ADMIN", userCount: mappedUsers.filter(u => u.role === 'HOSPITAL_ADMIN').length, description: "Full access to hospital settings and users.", permissions: {} },
                { id: "r3", name: "DOCTOR", userCount: mappedUsers.filter(u => u.role === 'DOCTOR').length, description: "Manage patients, visits, and clinical records.", permissions: {} },
                { id: "r4", name: "NURSE", userCount: mappedUsers.filter(u => u.role === 'NURSE').length, description: "View vitals, manage nursing notes.", permissions: {} },
                { id: "r5", name: "RECEPTIONIST", userCount: mappedUsers.filter(u => u.role === 'RECEPTIONIST').length, description: "Appointments and check-ins.", permissions: {} },
            ];
            setRoles(currentRoles);

        } catch (err) {
            console.error("Error fetching users for management:", err);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, [authUser?.hospital_id]);

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'DOCTOR', department: 'General' });
    const [isInviting, setIsInviting] = useState(false);

    const handleInviteUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!authUser?.hospital_id) return toast.error("No hospital context.");
        if (!inviteForm.email || !inviteForm.role) return toast.error("Email and Role are required.");

        setIsInviting(true);
        try {
            const res = await fetch('/api/admin/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: inviteForm.email,
                    role: inviteForm.role,
                    department: inviteForm.department,
                    name: inviteForm.name,
                    hospital_id: authUser.hospital_id
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to invite user");

            toast.success("Invitation email sent successfully!");
            setIsModalOpen(false);
            setInviteForm({ name: '', email: '', role: 'DOCTOR', department: 'General' });

            // Refresh table to show new user immediately even if they haven't onboarded yet
            fetchData();

        } catch (err: any) {
            console.error("Invite Error:", err);
            toast.error(err.message || "Failed to invite user");
        } finally {
            setIsInviting(false);
        }
    };

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Header Area */}
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h2 className="text-4xl font-serif font-black text-charcoal mb-2">Access Control</h2>
                    <p className="text-[#B8A99A] font-medium">Manage hospital personnel accounts and security authorization matrix.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button
                            onClick={() => setActiveTab("Users")}
                            className={cn("px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", activeTab === "Users" ? "bg-white text-charcoal shadow-sm" : "text-[#B8A99A] hover:text-charcoal")}
                        >
                            Personnel
                        </button>
                        <button
                            onClick={() => setActiveTab("Roles")}
                            className={cn("px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", activeTab === "Roles" ? "bg-white text-charcoal shadow-sm" : "text-[#B8A99A] hover:text-charcoal")}
                        >
                            Security Roles
                        </button>
                    </div>
                    <button
                        onClick={() => activeTab === "Users" ? setIsModalOpen(true) : setIsEditorOpen(true)}
                        className="h-12 px-6 rounded-2xl bg-[#FFCDA2] text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#FFB17D] transition-all shadow-xl shadow-[#FFCDA2]/20"
                    >
                        <Plus size={18} /> {activeTab === "Users" ? "New User" : "Create Role"}
                    </button>
                </div>
            </div>

            {activeTab === "Users" ? (
                <>
                    {/* Filters Bar */}
                    <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-3xl border border-[#B8A99A]/15 shadow-sm">
                        <div className="flex items-center gap-6 flex-1 px-4">
                            <div className="relative w-80">
                                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" />
                                <input
                                    type="text"
                                    placeholder="Search name, email or ID..."
                                    className="w-full h-11 pl-12 pr-4 bg-gray-50/50 rounded-xl border-none text-xs font-medium focus:bg-white focus:ring-2 focus:ring-[#FFCDA2]/50"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-3 border-l border-[#B8A99A]/10 pl-6">
                                <Filter size={16} className="text-[#B8A99A]" />
                                <span className="text-[10px] font-black text-charcoal uppercase tracking-widest">Filters:</span>
                                <select className="bg-transparent border-none text-[10px] font-black text-[#B8A99A] uppercase tracking-widest outline-none cursor-pointer hover:text-charcoal">
                                    <option>All Roles</option>
                                    <option>Doctors</option>
                                    <option>Nurses</option>
                                </select>
                                <select className="bg-transparent border-none text-[10px] font-black text-[#B8A99A] uppercase tracking-widest outline-none cursor-pointer hover:text-charcoal">
                                    <option>All Departs</option>
                                    <option>Emergency</option>
                                    <option>Cardiology</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 px-4 border-l border-[#B8A99A]/10">
                            <button className="h-11 px-4 flex items-center gap-2 text-[10px] font-black uppercase text-[#B8A99A] hover:text-charcoal transition-all">
                                <Download size={16} /> Bulk Export
                            </button>
                        </div>
                    </div>

                    {/* User Table */}
                    <div className="bg-white rounded-[40px] border border-[#B8A99A]/15 shadow-sm overflow-hidden flex-1">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50 border-b border-[#B8A99A]/10">
                                    <th className="p-6 pl-10 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">User Profile</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Security Level</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Status</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Last Auth</th>
                                    <th className="p-6 pr-10 text-right text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#B8A99A]/5">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <Loader2 className="animate-spin text-[#FFCDA2]" size={32} />
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#B8A99A]">Syncing Personnel Directory...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.map((user) => (
                                    <tr key={user.id} className="group hover:bg-gray-50/30 transition-all">
                                        <td className="p-6 pl-10">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#FFCDA2] to-[#FFB17D] flex items-center justify-center text-white font-serif font-black shadow-lg shadow-[#FFCDA2]/20 uppercase">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-charcoal">{user.name}</p>
                                                    <p className="text-[10px] font-medium text-[#B8A99A]">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1.5">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 text-[10px] font-black text-charcoal w-fit uppercase tracking-tighter shadow-sm">
                                                    <ShieldCheck size={12} className="text-[#FFCDA2]" /> {user.role}
                                                </span>
                                                <span className="text-[9px] font-bold text-[#B8A99A] uppercase ml-1 opacity-60">{user.department}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <button className={cn(
                                                "relative inline-flex h-6 w-10 items-center rounded-full transition-all",
                                                user.status === "Active" ? "bg-[#FFCDA2]" : "bg-[#B8A99A]/20"
                                            )}>
                                                <span className={cn(
                                                    "inline-block h-4 w-4 transform rounded-full bg-white transition-all shadow-sm",
                                                    user.status === "Active" ? "translate-x-5" : "translate-x-1"
                                                )} />
                                            </button>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-[#B8A99A]">
                                                <Clock size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-wider">{user.lastActive}</span>
                                            </div>
                                        </td>
                                        <td className="p-6 pr-10 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2.5 rounded-xl bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-[#FFCDA2] border border-transparent hover:border-[#FFCDA2]/30 transition-all shadow-sm" title="Link Clinical Profile">
                                                    <Link size={16} />
                                                </button>
                                                <button className="p-2.5 rounded-xl bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-charcoal border border-transparent hover:border-[#B8A99A]/15 transition-all shadow-sm">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="p-2.5 rounded-xl bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-coral-500 border border-transparent hover:border-coral-100 transition-all shadow-sm">
                                                    <Trash2 size={16} />
                                                </button>
                                                <button className="p-2.5 rounded-xl bg-gray-50 text-[#B8A99A] hover:bg-white hover:text-charcoal border border-transparent hover:border-[#B8A99A]/15 transition-all shadow-sm">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="p-6 bg-gray-50/30 border-t border-[#B8A99A]/10 flex justify-between items-center px-10">
                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Showing {filteredUsers.length} of {users.length} registered hospital profiles</p>
                            <div className="flex gap-2">
                                <button className="h-10 px-4 rounded-xl border border-[#B8A99A]/20 text-[10px] font-black uppercase text-[#B8A99A]">Previous</button>
                                <button className="h-10 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-[10px] font-black uppercase text-charcoal shadow-sm">Next Page</button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    {/* Roles Grid */}
                    <div className="grid grid-cols-4 gap-8 mb-12">
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="h-[280px] bg-white rounded-[40px] border border-[#B8A99A]/10 animate-pulse" />
                            ))
                        ) : roles.map(role => (
                            <div key={role.id} className="bg-white p-8 rounded-[40px] border border-[#B8A99A]/15 shadow-sm hover:border-[#FFCDA2] transition-all group flex flex-col">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="h-14 w-14 rounded-[24px] bg-gray-50 flex items-center justify-center text-[#B8A99A] group-hover:bg-[#FFCDA2]/10 group-hover:text-[#FFCDA2] transition-colors">
                                        <ShieldCheck size={28} />
                                    </div>
                                    <span className="px-3 py-1.5 rounded-full bg-gray-50 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">{role.userCount} Users</span>
                                </div>
                                <h3 className="text-xl font-serif font-black text-charcoal mb-2">{role.name}</h3>
                                <p className="text-xs text-[#B8A99A] font-medium leading-relaxed mb-8 flex-1">{role.description}</p>

                                <div className="flex gap-3">
                                    <button className="flex-1 h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#3D3D3D] transition-all">Edit Permissions</button>
                                    <button className="h-12 w-12 rounded-2xl bg-gray-50 text-[#B8A99A] flex items-center justify-center hover:bg-white hover:text-charcoal border border-transparent hover:border-[#B8A99A]/15 transition-all outline-none">
                                        <MoreVertical size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button className="bg-gray-50/50 p-8 rounded-[40px] border-2 border-dashed border-[#B8A99A]/15 hover:border-[#FFCDA2] hover:bg-white transition-all flex flex-col items-center justify-center gap-4 group">
                            <div className="h-14 w-14 rounded-full border-2 border-dashed border-[#B8A99A]/30 flex items-center justify-center text-[#B8A99A] group-hover:text-[#FFCDA2] group-hover:border-[#FFCDA2] transition-all">
                                <Plus size={24} />
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#B8A99A] group-hover:text-charcoal transition-all">Create custom role</span>
                        </button>
                    </div>

                    {/* Role Editor Layer (Floating/Overlay style) */}
                    {isEditorOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-end bg-charcoal/40 backdrop-blur-md">
                            <div className="w-[1000px] h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right-10 duration-500">
                                <div className="p-10 border-b border-[#B8A99A]/10 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-3xl font-serif font-black text-charcoal mb-2">Role Configuration</h3>
                                        <p className="text-[#B8A99A] font-medium text-sm">Define granular module access and operational authorization.</p>
                                    </div>
                                    <button onClick={() => setIsEditorOpen(false)} className="h-14 w-14 rounded-full bg-gray-50 flex items-center justify-center text-[#B8A99A] hover:bg-white hover:text-coral-500 border border-transparent hover:border-coral-100 transition-all">
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-12 scrollbar-hide">
                                    <div className="grid grid-cols-2 gap-12 mb-12">
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Identifier & Context</label>
                                            <input type="text" placeholder="e.g. Senior Surgeon" className="w-full h-14 px-6 bg-gray-50 rounded-2xl border-none text-sm font-bold placeholder:text-[#B8A99A]/40 outline-none focus:ring-4 focus:ring-[#FFCDA2]/20 transition-all" />
                                            <textarea placeholder="Describe the purpose of this security profile..." className="w-full h-32 px-6 py-4 bg-gray-50 rounded-2xl border-none text-sm font-medium placeholder:text-[#B8A99A]/40 outline-none focus:ring-4 focus:ring-[#FFCDA2]/20 transition-all resize-none" />
                                        </div>
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Permission Archetype</label>
                                            <div className="grid grid-cols-1 gap-4">
                                                {[
                                                    { name: "Full Access", desc: "Unrestricted master authorization across all modules." },
                                                    { name: "Read Only", desc: "View clinical and operational data without modification." },
                                                    { name: "Clinical Focused", desc: "Restricted to patient files and medical records." }
                                                ].map(preset => (
                                                    <button key={preset.name} className="flex flex-col p-6 rounded-3xl bg-gray-50 hover:bg-white border-2 border-transparent hover:border-[#FFCDA2] text-left transition-all">
                                                        <span className="text-sm font-black text-charcoal mb-1">{preset.name}</span>
                                                        <span className="text-[10px] text-[#B8A99A] font-medium">{preset.desc}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-xl font-serif font-black text-charcoal">Permission Matrix</h4>
                                            <div className="flex gap-6">
                                                {ACTIONS.map(action => (
                                                    <div key={action} className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A] w-12 text-center">{action}</div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            {MODULES.map(module => (
                                                <div key={module} className="flex items-center justify-between p-6 px-10 rounded-[30px] bg-white border border-[#B8A99A]/15 hover:border-[#FFCDA2] transition-all group">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-[#B8A99A] group-hover:text-[#FFCDA2] transition-colors">
                                                            <LayoutIcon size={20} />
                                                        </div>
                                                        <span className="text-sm font-black text-charcoal">{module}</span>
                                                    </div>
                                                    <div className="flex gap-6">
                                                        {ACTIONS.map(action => (
                                                            <div key={action} className="w-12 flex justify-center">
                                                                <Checkbox checked={module === "Patients" && action === "View"} onChange={() => { }} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-10 border-t border-[#B8A99A]/10 bg-gray-50/50 flex justify-between items-center px-12">
                                    <div className="flex items-center gap-3">
                                        <AlertCircleIcon size={20} className="text-[#FFCDA2]" />
                                        <p className="text-[11px] text-[#B8A99A] font-medium max-w-sm">Authorization changes affect all users with this role immediately upon save.</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <button onClick={() => setIsEditorOpen(false)} className="h-14 px-10 rounded-2xl bg-white border border-[#B8A99A]/20 text-charcoal text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-gray-100 transition-all">
                                            Discard
                                        </button>
                                        <button className="h-14 px-10 rounded-2xl bg-[#FFCDA2] text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#FFB17D] transition-all shadow-xl shadow-[#FFCDA2]/20">
                                            Confirm Access Policy
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Add User Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[32px] p-8 max-w-md w-full animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-serif font-black text-charcoal">Invite User</h2>
                            <button onClick={() => setIsModalOpen(false)} className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleInviteUser} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-[#8A7A6A]">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={inviteForm.name}
                                    onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })}
                                    className="w-full h-12 px-5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                                    placeholder="Dr. Sarah Jenkins"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-[#8A7A6A]">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={inviteForm.email}
                                    onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })}
                                    className="w-full h-12 px-5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                                    placeholder="sarah@hospital.com"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-[#8A7A6A]">Role</label>
                                    <select
                                        value={inviteForm.role}
                                        onChange={e => setInviteForm({ ...inviteForm, role: e.target.value })}
                                        className="w-full h-12 px-5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-[#FFCDA2] appearance-none"
                                    >
                                        <option value="DOCTOR">Doctor</option>
                                        <option value="NURSE">Nurse</option>
                                        <option value="RECEPTIONIST">Receptionist</option>
                                        <option value="HOSPITAL_ADMIN">Admin</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-[#8A7A6A]">Department</label>
                                    <select
                                        value={inviteForm.department}
                                        onChange={e => setInviteForm({ ...inviteForm, department: e.target.value })}
                                        className="w-full h-12 px-5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-[#FFCDA2] appearance-none"
                                    >
                                        {availableDepartments.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isInviting}
                                className="w-full h-14 mt-4 bg-[#FFCDA2] text-black font-bold uppercase tracking-widest text-sm rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                {isInviting ? <Loader2 size={16} className="animate-spin" /> : <><Mail size={16} /> Send Invitation</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

function LayoutIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M3 9h18" />
            <path d="M9 21V9" />
        </svg>
    )
}

function AlertCircleIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
    )
}
