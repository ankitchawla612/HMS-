"use client"

import { useParams } from "next/navigation";
import { DEPARTMENTS } from "@/lib/data/departments";
import { DepartmentHeader } from "@/components/department/DepartmentHeader";
import { KPIGrid } from "@/components/department/KPIGrid";
import { DepartmentBoard } from "@/components/department/DepartmentBoard";
import { SidebarWidgets } from "@/components/department/SidebarWidgets";

export default function DepartmentPage() {
    const params = useParams();
    const id = params.id as string;
    const config = DEPARTMENTS[id];

    if (!config) {
        return (
            <div className="flex bg-[#FDFCFB] h-screen items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-serif font-bold text-[#2D2D2D]">Department Not Found</h1>
                    <p className="text-[#B8A99A]">The requested department ID "{id}" does not exist.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <DepartmentHeader config={config} />
            <KPIGrid kpis={config.kpis} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <DepartmentBoard config={config} />
                </div>
                <div className="lg:col-span-1">
                    <SidebarWidgets widgets={config.widgets} />
                </div>
            </div>
        </div>
    );
}
