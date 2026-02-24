"use client"

import { useAuth } from "@/context/AuthContext";
import { Role } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { UserCircle2, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export function RoleSwitcher() {
    const { role, setRole, user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const roles = [
        { id: Role.HOSPITAL_ADMIN, label: "Hospital Admin", color: "bg-blue-500" },
        { id: Role.DOCTOR, label: "Doctor", color: "bg-[#FFCDA2]" },
        { id: Role.NURSE, label: "Nurse", color: "bg-green-500" },
        { id: Role.RECEPTIONIST, label: "Receptionist", color: "bg-purple-500" },
        { id: Role.BILLING, label: "Billing Staff", color: "bg-amber-500" },
        { id: Role.SUPER_ADMIN, label: "Super Admin", color: "bg-charcoal" },
        { id: Role.PATIENT, label: "Patient", color: "bg-[#FF9B85]" },
    ];

    useEffect(() => {
        if (isOpen && listRef.current) {
            const firstItem = itemRefs.current[0];
            if (firstItem) firstItem.focus();
        }
    }, [isOpen]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            setIsOpen(false);
            triggerRef.current?.focus();
        }
    };

    const handleOptionKeyDown = (e: React.KeyboardEvent, index: number, roleId: Role) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            const nextIndex = (index + 1) % roles.length;
            itemRefs.current[nextIndex]?.focus();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            const prevIndex = (index - 1 + roles.length) % roles.length;
            itemRefs.current[prevIndex]?.focus();
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setRole(roleId);
            setIsOpen(false);
            triggerRef.current?.focus();
        } else if (e.key === "Escape") {
            e.preventDefault();
            setIsOpen(false);
            triggerRef.current?.focus();
        }
    };

    return (
        <div className="fixed bottom-8 left-8 z-[100]" onKeyDown={handleKeyDown}>
            <div className="relative">
                <button
                    ref={triggerRef}
                    onClick={() => setIsOpen(!isOpen)}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-label={`Current role: ${roles.find(r => r.id === role)?.label || role}. Click to switch role.`}
                    className="flex items-center gap-3 bg-white p-3 rounded-full shadow-2xl border border-[#B8A99A]/20 hover:scale-105 transition-all hms-btn-interactive group focus-visible:ring-2 focus-visible:ring-[#FFCDA2] focus-visible:ring-offset-2 outline-none"
                >
                    <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center text-white shadow-lg shadow-black/5 transition-colors",
                        roles.find(r => r.id === role)?.color || "bg-gray-400"
                    )}>
                        <UserCircle2 size={24} />
                    </div>
                    <div className="pr-2 text-left">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted">Viewing As</p>
                        <p className="text-sm font-serif font-black text-charcoal flex items-center gap-2">
                            {roles.find(r => r.id === role)?.label}
                            <ChevronDown size={14} className={cn("transition-transform", isOpen && "rotate-180")} />
                        </p>
                    </div>
                </button>

                {isOpen && (
                    <div
                        ref={listRef}
                        role="listbox"
                        aria-label="Select a role to switch to"
                        className="absolute bottom-full left-0 mb-4 bg-white rounded-[32px] shadow-2xl border border-[#B8A99A]/20 p-4 min-w-[240px] animate-in fade-in slide-in-from-bottom-4 duration-300"
                    >
                        <p className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-muted mb-2" id="role-label">Switch Workspace Role</p>
                        <div className="space-y-1">
                            {roles.map((r, index) => (
                                <button
                                    key={r.id}
                                    ref={el => { itemRefs.current[index] = el }}
                                    role="option"
                                    aria-selected={role === r.id}
                                    tabIndex={0}
                                    onClick={() => {
                                        setRole(r.id);
                                        setIsOpen(false);
                                        triggerRef.current?.focus();
                                    }}
                                    onKeyDown={(e) => handleOptionKeyDown(e, index, r.id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-left group outline-none focus-visible:ring-2 focus-visible:ring-[#FFCDA2]",
                                        role === r.id ? "bg-gray-50" : "hover:bg-gray-50/50"
                                    )}
                                >
                                    <div className={cn("h-2.5 w-2.5 rounded-full shrink-0", r.color)} />
                                    <span className={cn(
                                        "text-xs font-bold transition-colors",
                                        role === r.id ? "text-charcoal" : "text-muted group-hover:text-charcoal"
                                    )}>
                                        {r.label}
                                    </span>
                                    {role === r.id && (
                                        <div className="ml-auto h-1.5 w-1.5 rounded-full bg-charcoal" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
