"use client";

import React, { useState, useEffect } from "react";
import { getAuditLogs } from "@/lib/data/supabase-queries";
import { useAuth } from "@/context/AuthContext";
import { format } from "date-fns";
import { Shield, Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, AlertTriangle, Info, AlertCircle } from "lucide-react";
import { logWarn } from "@/lib/logger";

interface AuditLog {
    id: string;
    timestamp: string;
    actor_id: string;
    action: string;
    resource_type: string;
    resource_id?: string;
    severity: string;
    metadata: any;
    actor?: {
        full_name: string;
    };
}

export function AuditLogViewer() {
    const { user } = useAuth();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [severityFilter, setSeverityFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const logsPerPage = 15;

    useEffect(() => {
        async function fetchLogs() {
            if (!user?.hospital_id) return;
            setIsLoading(true);
            try {
                const data = await getAuditLogs(user.hospital_id);
                setLogs(data as unknown as AuditLog[]);
            } catch (error) {
                logWarn("Failed to fetch audit logs");
            } finally {
                setIsLoading(false);
            }
        }
        fetchLogs();
    }, [user?.hospital_id]);

    const filteredLogs = logs.filter(log => {
        const matchesSearch =
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.resource_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.actor?.full_name || "").toLowerCase().includes(searchTerm.toLowerCase());

        const matchesSeverity = severityFilter === "all" || log.severity === severityFilter;

        return matchesSearch && matchesSeverity;
    });

    // Pagination
    const indexOfLastLog = currentPage * logsPerPage;
    const indexOfFirstLog = indexOfLastLog - logsPerPage;
    const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
    const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

    const getSeverityIcon = (severity: string) => {
        switch (severity.toLowerCase()) {
            case 'critical':
                return <AlertTriangle className="text-red-500" size={16} />;
            case 'error':
                return <AlertCircle className="text-orange-500" size={16} />;
            case 'warn':
                return <AlertTriangle className="text-amber-500" size={16} />;
            default:
                return <Info className="text-blue-500" size={16} />;
        }
    };

    const getSeverityClass = (severity: string) => {
        switch (severity.toLowerCase()) {
            case 'critical': return 'bg-red-50 text-red-700 border-red-100';
            case 'error': return 'bg-orange-50 text-orange-700 border-orange-100';
            case 'warn': return 'bg-amber-50 text-amber-700 border-amber-100';
            default: return 'bg-blue-50 text-blue-700 border-blue-100';
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2D2D2D]"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search logs by action, user, or resource..."
                        className="w-full pl-10 pr-4 py-2 border border-[#E2D9D0] rounded-xl focus:ring-2 focus:ring-[#2D2D2D] outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-3">
                    <select
                        className="px-4 py-2 border border-[#E2D9D0] rounded-xl text-sm font-bold text-[#2D2D2D] outline-none"
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                    >
                        <option value="all">All Severities</option>
                        <option value="critical">Critical</option>
                        <option value="error">Error</option>
                        <option value="warn">Warning</option>
                        <option value="info">Info</option>
                    </select>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white rounded-[24px] border border-[#E2D9D0] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-[#E2D9D0]">
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">Timestamp</th>
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">Severity</th>
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">User</th>
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">Action</th>
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">Resource</th>
                                <th className="px-6 py-4 text-xs font-black uppercase text-muted tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2D9D0]">
                            {currentLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-[#2D2D2D] font-medium">
                                        {format(new Date(log.timestamp), 'MMM d, HH:mm:ss')}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase ${getSeverityClass(log.severity)}`}>
                                            {getSeverityIcon(log.severity)}
                                            {log.severity}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-[#2D2D2D]">
                                        {log.actor?.full_name || "System"}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                        {log.action}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-400">
                                        {log.resource_type}
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => alert(JSON.stringify(log.metadata, null, 2))}
                                            className="text-[10px] font-bold text-blue-600 hover:text-blue-700 underline"
                                        >
                                            View Metadata
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-gray-50/30 border-t border-[#E2D9D0] flex items-center justify-between">
                        <p className="text-xs text-muted font-bold">
                            Showing {indexOfFirstLog + 1} to {Math.min(indexOfLastLog, filteredLogs.length)} of {filteredLogs.length} entries
                        </p>
                        <div className="flex gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="p-2 rounded-lg border border-[#E2D9D0] hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="p-2 rounded-lg border border-[#E2D9D0] hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {filteredLogs.length === 0 && (
                    <div className="p-12 text-center text-gray-400">
                        <Shield className="mx-auto mb-3 opacity-20" size={48} />
                        <p className="font-medium">No audit logs found matching your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
