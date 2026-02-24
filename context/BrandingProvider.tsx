"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

interface BrandingConfig {
    primaryColor: string;
    logoUrl: string;
    hospitalName: string;
}

interface BrandingContextType {
    config: BrandingConfig | null;
    isLoading: boolean;
}

const BrandingContext = createContext<BrandingContextType>({
    config: null,
    isLoading: true
});

export function useBranding() {
    return useContext(BrandingContext);
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
    const { user } = useAuth();
    const [config, setConfig] = useState<BrandingConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // We only fetch branding if we have a valid hospital_id
        if (!user?.hospital_id) {
            setIsLoading(false);
            return;
        }

        async function fetchBranding() {
            try {
                const { data, error } = await supabase
                    .from('hospitals')
                    .select('name, settings')
                    .eq('id', user!.hospital_id as string)
                    .single();

                if (!error && data) {
                    const settings = data.settings as any || {};
                    setConfig({
                        primaryColor: settings.primary_color || "#FFCDA2", // Kognith Orange default
                        logoUrl: settings.logo_url || "",
                        hospitalName: data.name || "Kognith"
                    });
                }
            } catch (err) {
                console.error("Failed to load tenant branding:", err);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBranding();
    }, [user?.hospital_id]);

    return (
        <BrandingContext.Provider value={{ config, isLoading }}>
            {/* Inject Global CSS Variables dynamically based on tenant config */}
            {config && config.primaryColor && (
                <style dangerouslySetInnerHTML={{
                    __html: `
                        :root {
                            --color-primary: ${config.primaryColor};
                            --color-primary-light: ${config.primaryColor}20; /* 20% opacity */
                        }
                    `
                }} />
            )}
            {children}
        </BrandingContext.Provider>
    );
}
