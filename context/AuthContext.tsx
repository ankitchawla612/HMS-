"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Role, User as RBACUser } from "@/lib/rbac";
import { Session } from "@supabase/supabase-js";
import { getDemoUser } from "@/lib/data/seed-helpers"
import { logAuditEvent } from "@/lib/audit";
import { logInfo } from "@/lib/logger";
import { usePathname, useRouter } from "next/navigation";

// Extended User interface for Auth Context
export interface AuthUser extends RBACUser {
    hospital_id?: string;
    specialty?: string;
    assignedWard?: string;
    licensure?: string;
    onboarding_completed?: boolean;
}

interface AuthContextType {
    user: AuthUser | null;
    role: Role;
    setRole: (role: Role) => void;
    isLoading: boolean;
    session: Session | null;
    signOut: () => Promise<void>;
    mfa: {
        getFactors: () => Promise<any>;
        enroll: () => Promise<any>;
        verify: (factorId: string, challengeId: string, code: string) => Promise<any>;
        unenroll: (factorId: string) => Promise<any>;
    };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [session, setSession] = useState<Session | null>(null);
    const [role, _setRole] = useState<Role>(Role.HOSPITAL_ADMIN);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('kognith_role');
            if (saved && Object.values(Role).includes(saved as Role)) {
                _setRole(saved as Role);
            }
        }
    }, []);

    const setRole = (newRole: Role) => {
        _setRole(newRole);
        if (typeof window !== 'undefined') {
            localStorage.setItem('kognith_role', newRole);
        }
    };
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // 1. Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session?.user) {
                logAuditEvent({
                    actor_id: session.user.id,
                    action: 'USER_LOGIN',
                    resource_type: 'auth',
                    metadata: { method: 'initial_session' }
                });
            }
            setIsLoading(false);
        });

        // 2. Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            setSession(session);
            if (event === 'SIGNED_IN' && session?.user) {
                logAuditEvent({
                    actor_id: session.user.id,
                    action: 'USER_LOGIN',
                    resource_type: 'auth',
                    metadata: { method: 'auth_state_change' }
                });
            }
            setIsLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        // Sync simulated user object with either real session or selected role
        if (session?.user) {
            // Fetch hospital_id from public.profiles
            supabase.from('profiles').select('hospital_id, full_name, onboarding_completed').eq('id', session.user.id).single()
                .then(({ data }: { data: any }) => {
                    setUser({
                        id: session.user.id,
                        name: data?.full_name || session.user.user_metadata.full_name || "Clinical User",
                        role: role,
                        department: "General",
                        hospital_id: data?.hospital_id,
                        onboarding_completed: data?.onboarding_completed || false
                    });
                });
        } else {
            // Real Authentication enforced: No more simulated user fallback.
            setUser(null);
        }
    }, [role, session]);

    // Enforce Authentication and Onboarding
    useEffect(() => {
        if (!isLoading) {
            const locale = pathname?.split('/')[1] || 'en';

            if (!user) {
                // If not logged in and not already on the auth page, redirect to auth.
                if (pathname && !pathname.includes('/auth')) {
                    router.push(`/${locale}/auth`);
                }
            } else if (!user.onboarding_completed) {
                // If logged in but haven't onboarded
                if (pathname && pathname.includes('/dashboard')) {
                    router.push(`/${locale}/onboarding`);
                }
            }
        }
    }, [user, isLoading, pathname, router]);

    const signOut = async () => {
        const userId = session?.user?.id;
        await supabase.auth.signOut();
        if (userId) {
            logAuditEvent({
                actor_id: userId,
                action: 'USER_LOGOUT',
                resource_type: 'auth'
            });
        }
    };

    const mfa = {
        getFactors: async () => {
            const { data, error } = await supabase.auth.mfa.listFactors();
            if (error) throw error;
            return data;
        },
        enroll: async () => {
            const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
            if (error) throw error;
            return data;
        },
        verify: async (factorId: string, challengeId: string, code: string) => {
            const { data, error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
            if (error) throw error;
            return data;
        },
        unenroll: async (factorId: string) => {
            const { data, error } = await supabase.auth.mfa.unenroll({ factorId });
            if (error) throw error;
            return data;
        }
    };

    return (
        <AuthContext.Provider value={{ user, role, setRole, isLoading, session, signOut, mfa }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
