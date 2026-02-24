"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { HexColorPicker } from "react-colorful";
import { Palette, Image as ImageIcon, Building2, Save, X, RefreshCcw, CheckCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function BrandingSettings() {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Core state
    const [hospitalName, setHospitalName] = useState("");
    const [primaryColor, setPrimaryColor] = useState("#FFCDA2"); // Default Kognith Brand
    const [logoUrl, setLogoUrl] = useState("");

    // Original state for dirty checking
    const [originalState, setOriginalState] = useState({ name: "", color: "", logo: "" });

    useEffect(() => {
        async function fetchHospitalSettings() {
            if (!user?.hospital_id) return;

            try {
                const { data, error } = await supabase
                    .from('hospitals')
                    .select('name, settings')
                    .eq('id', user.hospital_id)
                    .single();

                if (error) throw error;

                const settings = data.settings as any || {};
                const color = settings.primary_color || "#FFCDA2";
                const logo = settings.logo_url || "";

                setHospitalName(data.name || "");
                setPrimaryColor(color);
                setLogoUrl(logo);

                setOriginalState({ name: data.name || "", color, logo });
            } catch (error) {
                console.error("Failed to load branding settings:", error);
                toast.error("Failed to load branding settings.");
            } finally {
                setIsLoading(false);
            }
        }

        fetchHospitalSettings();
    }, [user?.hospital_id]);

    const handleSave = async () => {
        if (!user?.hospital_id) return;
        setIsSaving(true);

        try {
            // 1. Fetch current settings to prevent overwriting other keys (like departments)
            const { data: hospitalData } = await supabase
                .from('hospitals')
                .select('settings')
                .eq('id', user.hospital_id)
                .single();

            const updatedSettings = {
                ...((hospitalData?.settings as object) || {}),
                primary_color: primaryColor,
                logo_url: logoUrl
            };

            // 2. Update the hospitals table
            const { error } = await supabase
                .from('hospitals')
                .update({
                    name: hospitalName,
                    settings: updatedSettings
                })
                .eq('id', user.hospital_id);

            if (error) throw error;

            setOriginalState({ name: hospitalName, color: primaryColor, logo: logoUrl });
            toast.success("Branding settings saved successfully", {
                description: "The UI will now reload to apply the global CSS changes."
            });

            // Reload to apply the global layout CSS variables
            setTimeout(() => {
                window.location.reload();
            }, 1500);

        } catch (error: any) {
            toast.error("Failed to save settings", { description: error.message });
        } finally {
            setIsSaving(false);
        }
    };

    const isDirty = hospitalName !== originalState.name ||
        primaryColor !== originalState.color ||
        logoUrl !== originalState.logo;

    if (isLoading) return <div className="p-10 flex justify-center text-[#B8A99A]"><RefreshCcw className="animate-spin" /></div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8">
                <h2 className="text-3xl font-serif font-black text-charcoal mb-2">Branding & Appearance</h2>
                <p className="text-[#8A7A6A] font-medium">Customize the platform to match your hospital's visual identity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Left Column - Controls */}
                <div className="md:col-span-7 space-y-6">
                    {/* Organization Details */}
                    <div className="bg-white rounded-[32px] border border-[#B8A99A]/15 shadow-sm p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#FFCDA2]/20 rounded-xl text-[#FFCDA2]">
                                <Building2 size={20} />
                            </div>
                            <h3 className="text-lg font-serif font-black text-charcoal">Organization Details</h3>
                        </div>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black tracking-widest text-[#8A7A6A] uppercase">Display Name</label>
                                <input
                                    type="text"
                                    value={hospitalName}
                                    onChange={(e) => setHospitalName(e.target.value)}
                                    placeholder="e.g. City General Hospital"
                                    className="w-full h-12 px-5 bg-gray-50/50 rounded-2xl border border-transparent text-sm cursor-text focus:bg-white focus:border-[#FFCDA2] focus:ring-4 focus:ring-[#FFCDA2]/10 transition-all outline-none"
                                />
                                <p className="text-[10px] text-[#B8A99A]">This name appears in the top navigation bar and on printed reports.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black tracking-widest text-[#8A7A6A] uppercase">Logo URL (Optional)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]">
                                        <ImageIcon size={16} />
                                    </span>
                                    <input
                                        type="url"
                                        value={logoUrl}
                                        onChange={(e) => setLogoUrl(e.target.value)}
                                        placeholder="https://example.com/logo.png"
                                        className="w-full h-12 pl-12 pr-5 bg-gray-50/50 rounded-2xl border border-transparent text-sm cursor-text focus:bg-white focus:border-[#FFCDA2] focus:ring-4 focus:ring-[#FFCDA2]/10 transition-all outline-none"
                                    />
                                </div>
                                <p className="text-[10px] text-[#B8A99A]">For best results, use a transparent PNG or SVG, max size 200x50px.</p>
                            </div>
                        </div>
                    </div>

                    {/* Color Scheme */}
                    <div className="bg-white rounded-[32px] border border-[#B8A99A]/15 shadow-sm p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#FFCDA2]/20 rounded-xl text-[#FFCDA2]">
                                <Palette size={20} />
                            </div>
                            <h3 className="text-lg font-serif font-black text-charcoal">Color Scheme</h3>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div>
                                <HexColorPicker color={primaryColor} onChange={setPrimaryColor} />
                                <div className="mt-4 flex items-center gap-3">
                                    <label className="text-[10px] font-black tracking-widest text-[#8A7A6A] uppercase">Hex Code</label>
                                    <input
                                        type="text"
                                        value={primaryColor}
                                        onChange={(e) => setPrimaryColor(e.target.value)}
                                        className="h-10 px-3 w-28 bg-gray-50/50 rounded-xl border border-transparent text-sm focus:bg-white focus:border-[#FFCDA2] transition-all outline-none uppercase"
                                    />
                                </div>
                            </div>

                            <div className="flex-1">
                                <p className="text-sm font-medium text-charcoal mb-4">Color Palette Preview</p>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100" style={{ backgroundColor: primaryColor + '20' }}>
                                        <span className="text-sm font-bold" style={{ color: primaryColor }}>Accent Soft</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: primaryColor }}>
                                        <span className="text-sm font-bold text-white">Primary Brand</span>
                                        <CheckCircle size={16} className="text-white/70" />
                                    </div>
                                    <button
                                        className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-md transition-all hover:brightness-110"
                                        style={{ backgroundColor: primaryColor, boxShadow: `0 4px 14px 0 ${primaryColor}40` }}
                                    >
                                        Interactive Button
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Live Preview */}
                <div className="md:col-span-5">
                    <div className="sticky top-8">
                        <div className="bg-white rounded-[32px] border border-[#B8A99A]/15 shadow-sm overflow-hidden flex flex-col h-[600px]">
                            <div className="p-4 border-b border-gray-100 bg-gray-50/50 text-center">
                                <h3 className="text-[10px] font-black tracking-widest text-[#8A7A6A] uppercase">Live Sidebar Preview</h3>
                            </div>

                            <div className="flex-1 flex bg-[#FDFCFB]">
                                {/* Mini Sidebar */}
                                <div className="w-24 bg-charcoal m-4 rounded-3xl flex flex-col items-center py-6 gap-6 relative overflow-hidden shadow-2xl z-10">
                                    <div className="absolute inset-0 z-0 bg-gradient-to-b" style={{ backgroundImage: `linear-gradient(to bottom, transparent, ${primaryColor}20)` }} />

                                    <div className="z-10 bg-white h-10 w-10 rounded-2xl flex items-center justify-center p-2 shadow-sm">
                                        {logoUrl ? (
                                            <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                                        ) : (
                                            <div className="h-6 w-6 rounded-lg bg-charcoal"></div>
                                        )}
                                    </div>

                                    <div className="z-10 space-y-3 w-full px-4">
                                        <div className="h-10 w-full rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: primaryColor }}>
                                            <Building2 size={16} />
                                        </div>
                                        <div className="h-10 w-full rounded-2xl flex items-center justify-center text-white/50 hover:bg-white/5 transition-colors">
                                            <Users size={16} />
                                        </div>
                                        <div className="h-10 w-full rounded-2xl flex items-center justify-center text-white/50 hover:bg-white/5 transition-colors">
                                            <Palette size={16} />
                                        </div>
                                    </div>
                                </div>

                                {/* Mini Content */}
                                <div className="flex-1 py-8 pr-8">
                                    <div className="h-4 w-32 bg-gray-200 rounded-full mb-6"></div>
                                    <div className="space-y-4">
                                        <div className="h-24 w-full bg-white rounded-2xl shadow-sm border border-gray-100 flex p-4">
                                            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: primaryColor }}>
                                                <span className="font-bold text-xs">+3</span>
                                            </div>
                                        </div>
                                        <div className="h-24 w-full bg-white rounded-2xl shadow-sm border border-gray-100"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Actions */}
            {isDirty && (
                <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-2xl border border-gray-100 p-2 pr-6 pl-4 flex items-center gap-6 animate-in slide-in-from-bottom-10 z-50">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-xs font-bold text-charcoal">Unsaved Branding Changes</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-charcoal text-white rounded-full px-6 py-2.5 text-xs font-bold hover:bg-[#404040] transition-colors flex items-center gap-2"
                        >
                            {isSaving ? <RefreshCcw size={14} className="animate-spin" /> : <Save size={14} />}
                            {isSaving ? "Saving..." : "Apply Brand"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
