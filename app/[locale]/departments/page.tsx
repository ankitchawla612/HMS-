"use client"

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { DepartmentConfig } from "@/lib/department-config";
import {
    ChevronRight,
    Building2,
    HeartPulse,
    Baby,
    Bone,
    Stethoscope,
    Search,
    Activity,
    Thermometer,
    Syringe,
    Ear,
    Eye,
    Brain,
    ShieldAlert,
    Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

const getThemeIcon = (theme: string, id: string) => {
    if (id === 'neurology') return Brain;
    if (id === 'ophthalmology') return Eye;
    if (id === 'ent') return Ear;
    if (id === 'emergency') return ShieldAlert;
    if (id === 'endocrinology') return Thermometer;
    if (id === 'urology' || id === 'nephrology') return Activity;

    switch (theme) {
        case 'critical': return HeartPulse;
        case 'women-child': return Baby;
        case 'surgical': return Bone;
        default: return Stethoscope;
    }
};

const getThemeColor = (theme: string) => {
    switch (theme) {
        case 'critical': return 'text-red-500 bg-red-50';
        case 'women-child': return 'text-[#FF9B85] bg-[#FF9B85]/10';
        case 'surgical': return 'text-blue-500 bg-blue-50';
        default: return 'text-[#2D2D2D] bg-[#2D2D2D]/5';
    }
};

const CATEGORIES = ["All", "Medical", "Surgical", "Critical", "Women & Children"];

export default function DepartmentsDirectory() {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [departments, setDepartments] = useState<DepartmentConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchDepartments() {
            try {
                const { data, error } = await supabase
                    .from('departments')
                    .select('*')
                    .order('title');

                if (error) throw error;

                // Map DB snake_case to Frontend camelCase
                const mappedDepts: DepartmentConfig[] = (data || []).map((d: any) => ({
                    id: d.id,
                    title: d.title,
                    serviceLine: d.service_line,
                    theme: d.theme as any,
                    kpis: d.kpis as any,
                    mainView: d.main_view as any,
                    widgets: d.widgets as any
                }));

                setDepartments(mappedDepts);
            } catch (err: any) {
                console.error("Error fetching departments:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        }

        fetchDepartments();
    }, []);

    const filteredDepartments = departments.filter(dept => {
        const matchesSearch = dept.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dept.serviceLine.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesCategory = true;
        if (activeCategory === "Medical") matchesCategory = dept.theme === 'medical';
        if (activeCategory === "Surgical") matchesCategory = dept.theme === 'surgical';
        if (activeCategory === "Critical") matchesCategory = dept.theme === 'critical';
        if (activeCategory === "Women & Children") matchesCategory = dept.theme === 'women-child';

        return matchesSearch && matchesCategory;
    });

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
                <div className="text-center p-8 bg-white rounded-3xl border border-red-100 shadow-xl">
                    <p className="text-red-500 font-bold mb-2">Backend Connection Error</p>
                    <p className="text-[#B8A99A] text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#2D2D2D]/5 rounded-lg text-[#2D2D2D]">
                        <Building2 size={20} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Clinical OS Directory</h1>
                        <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">Hospital Intelligence Hub • Live</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                        <input
                            type="text"
                            placeholder="Find a department..."
                            className="w-full h-12 pl-12 pr-4 bg-white border border-[#B8A99A]/20 rounded-full text-sm outline-none focus:border-[#FFCDA2] shadow-sm transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-2 mb-8">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                            "px-6 py-2 rounded-full text-xs font-bold transition-all border",
                            activeCategory === cat
                                ? "bg-[#2D2D2D] border-[#2D2D2D] text-white shadow-md shadow-[#2D2D2D]/20"
                                : "bg-white border-[#B8A99A]/10 text-[#B8A99A] hover:border-[#2D2D2D]/50 hover:text-[#2D2D2D]"
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-40">
                    <Loader2 className="animate-spin text-[#FF9B85]" size={40} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredDepartments.map((dept) => {
                        const Icon = getThemeIcon(dept.theme, dept.id);
                        const themeClass = getThemeColor(dept.theme);

                        // Route override for specialized modules
                        const href = (dept.id === 'icu' || dept.id === 'ot' || dept.id === 'anesthesia' || dept.id === 'emergency')
                            ? `/${dept.id}`
                            : `/departments/${dept.id}`;

                        return (
                            <Link
                                key={dept.id}
                                href={href}
                                className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-sm group hover:shadow-md hover:-translate-y-1 transition-all flex flex-col h-full"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={cn("p-3 rounded-2xl", themeClass)}>
                                        <Icon size={22} />
                                    </div>
                                    <div className="h-8 w-8 rounded-full bg-[#FDFCFB] flex items-center justify-center group-hover:bg-[#FFF8F0] transition-colors">
                                        <ChevronRight size={16} className="text-[#B8A99A] group-hover:text-[#2D2D2D]" />
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-1 group-hover:text-[#FF9B85] transition-colors">
                                        {dept.title}
                                    </h3>
                                    <p className="text-[10px] text-[#B8A99A] font-black uppercase tracking-[0.2em] mb-6">
                                        {dept.serviceLine}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-[#B8A99A]/5">
                                    <div className="flex items-center gap-1">
                                        <Activity size={12} className="text-[#B8A99A]" />
                                        <span className="text-[10px] font-bold text-[#2D2D2D]">Active Hub</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-white bg-[#2D2D2D] px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                        Enter Command →
                                    </span>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            )}

            {!isLoading && filteredDepartments.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="p-4 bg-gray-50 rounded-full mb-4">
                        <Search size={32} className="text-[#B8A99A]" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">No departments found</h3>
                    <p className="text-sm text-[#B8A99A]">Try adjusting your search or filter criteria.</p>
                </div>
            )}
        </div>
    )
}
