"use client"

import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface Column<T> {
    header: ReactNode
    accessorKey?: keyof T
    cell?: (item: T) => ReactNode
    className?: string
}

interface ResponsiveTableProps<T> {
    data: T[]
    columns: Column<T>[]
    keyField: keyof T
    renderMobileItem?: (item: T) => ReactNode
    mobileBreakpoint?: "sm" | "md" | "lg"
    className?: string
    onRowClick?: (item: T) => void
}

export function ResponsiveTable<T>({
    data,
    columns,
    keyField,
    renderMobileItem,
    mobileBreakpoint = "md", // Default to collapsing at medium screens
    className,
    onRowClick,
}: ResponsiveTableProps<T>) {
    return (
        <div className={cn("w-full", className)}>
            {/* Desktop Table View - Hidden on mobile */}
            <div className={cn("hidden", {
                "md:block": mobileBreakpoint === "md",
                "lg:block": mobileBreakpoint === "lg",
                "sm:block": mobileBreakpoint === "sm",
            }, "overflow-hidden rounded-xl border border-[#E2D9D0]")}>
                <table className="w-full text-left text-sm">
                    <thead className="bg-[#FFF8F0] text-[#6C5F56] font-serif font-bold border-b border-[#E2D9D0]">
                        <tr>
                            {columns.map((col, i) => (
                                <th key={i} className={cn("px-4 py-3", col.className)}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {data.map((item) => (
                            <tr
                                key={String(item[keyField]) as string}
                                className={cn("transition-colors", onRowClick ? "hover:bg-gray-50/50 cursor-pointer" : "")}
                                onClick={() => onRowClick?.(item)}
                            >
                                {columns.map((col, i) => (
                                    <td key={i} className={cn("px-4 py-3 text-[#2D2D2D]", col.className)}>
                                        {col.cell ? col.cell(item) : (item[col.accessorKey as keyof T] as ReactNode)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card/List View - Hidden on desktop */}
            <div className={cn("space-y-4", {
                "md:hidden": mobileBreakpoint === "md",
                "lg:hidden": mobileBreakpoint === "lg",
                "sm:hidden": mobileBreakpoint === "sm",
            })}>
                {data.length > 0 ? (
                    renderMobileItem ? (
                        data.map((item) => (
                            <div key={String(item[keyField]) as string}>
                                {renderMobileItem(item)}
                            </div>
                        ))
                    ) : (
                        // Default fallback if no custom mobile renderer provided: Simple card layout
                        data.map((item) => (
                            <div key={String(item[keyField]) as string} className="bg-white p-4 rounded-xl border border-[#E2D9D0] shadow-sm space-y-2">
                                {columns.map((col, i) => (
                                    <div key={i} className="flex justify-between items-start text-sm border-b border-dashed border-gray-100 last:border-0 pb-2 last:pb-0">
                                        <span className="font-bold text-[#6C5F56] text-xs uppercase tracking-wider min-w-[100px]">{col.header}</span>
                                        <span className="text-[#2D2D2D] text-right break-words flex-1 ml-2">
                                            {col.cell ? col.cell(item) : (item[col.accessorKey as keyof T] as ReactNode)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ))
                    )
                ) : (
                    <div className="text-center py-8 text-muted-light italic bg-white rounded-xl border border-[#E2D9D0]">No data available</div>
                )}
            </div>
        </div>
    )
}
