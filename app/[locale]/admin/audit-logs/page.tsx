"use client";

import { AuditLogViewer } from "@/components/admin/AuditLogViewer";
import { Shield } from "lucide-react";

export default function AuditLogsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-[#FFCDA2]/20 text-[#2D2D2D] rounded-2xl border border-[#FFCDA2]/40">
                    <Shield size={24} />
                </div>
                <div>
                    <h1 className="font-serif text-3xl font-bold text-[#2D2D2D]">System Audit Trail</h1>
                    <p className="text-sm text-muted font-medium">Monitor clinical actions and administrative changes for compliance.</p>
                </div>
            </div>

            <AuditLogViewer />
        </div>
    );
}
