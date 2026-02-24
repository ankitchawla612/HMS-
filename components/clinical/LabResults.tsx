"use client"

import { FileText, Download, AlertTriangle } from "lucide-react"

export default function LabResults() {
    const results = [
        { id: 1, test: "CBC", result: "Normal", date: "Today, 9:30 AM", abnormal: false },
        { id: 2, test: "Lipid Profile", result: "High LDL", date: "Yesterday", abnormal: true },
        { id: 3, test: "X-Ray Chest", result: "Clear", date: "Feb 10", abnormal: false },
    ]

    return (
        <div className="rounded-2xl border border-border/60 bg-card shadow-sm">
            <div className="border-b border-border/60 px-6 py-5">
                <h2 className="font-serif text-xl font-bold text-foreground">Diagnostic Results (LIS/RIS)</h2>
            </div>
            <div className="divide-y divide-border/60">
                {results.map((res) => (
                    <div key={res.id} className="group flex items-center justify-between px-6 py-4 transition-colors hover:bg-muted/50">
                        <div className="flex items-center gap-4">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${res.abnormal
                                    ? 'bg-red-50 text-red-600 ring-1 ring-red-100 group-hover:bg-red-100'
                                    : 'bg-blue-50 text-blue-600 ring-1 ring-blue-100 group-hover:bg-blue-100'
                                }`}>
                                {res.abnormal ? <AlertTriangle className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                            </div>
                            <div>
                                <p className="font-medium text-foreground">{res.test}</p>
                                <p className="text-xs text-muted-foreground">{res.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                            <span className={`font-medium ${res.abnormal ? "text-red-600" : "text-muted-foreground"
                                }`}>
                                {res.result}
                            </span>
                            <button className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                                <Download className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
