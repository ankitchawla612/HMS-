"use client"

import { useState } from "react"
import {
    Database,
    Users,
    Calendar,
    DollarSign,
    Stethoscope,
    Search,
    ChevronDown,
    ChevronRight,
    GripVertical,
    Settings2,
    X,
    Plus,
    ArrowRight,
    Eye,
    Save,
    Clock,
    Download,
    Layout,
    BarChart,
    PieChart,
    Table as TableIcon,
    RefreshCw,
    Share2,
    Filter,
    ArrowUpDown,
    Calculator
} from "lucide-react"
import { cn } from "@/lib/utils"

// --- Types ---
type DataType = "Patients" | "Appointments" | "Billing" | "Clinical"

interface Field {
    id: string
    label: string
    category: DataType
    type: "text" | "number" | "date" | "status"
}

// --- Data ---
const DATA_SOURCES: Record<DataType, { icon: any, fields: Field[] }> = {
    Patients: {
        icon: Users,
        fields: [
            { id: "p1", label: "Patient Name", category: "Patients", type: "text" },
            { id: "p2", label: "Patient ID", category: "Patients", type: "text" },
            { id: "p3", label: "Gender", category: "Patients", type: "text" },
            { id: "p4", label: "Age", category: "Patients", type: "number" },
            { id: "p5", label: "Admission Date", category: "Patients", type: "date" },
        ]
    },
    Appointments: {
        icon: Calendar,
        fields: [
            { id: "a1", label: "Visit Date", category: "Appointments", type: "date" },
            { id: "a2", label: "Specialty", category: "Appointments", type: "text" },
            { id: "a3", label: "Doctor Name", category: "Appointments", type: "text" },
            { id: "a4", label: "Visit Type", category: "Appointments", type: "text" },
            { id: "a5", label: "Status", category: "Appointments", type: "status" },
        ]
    },
    Billing: {
        icon: DollarSign,
        fields: [
            { id: "b1", label: "Total Amount", category: "Billing", type: "number" },
            { id: "b2", label: "Payment Status", category: "Billing", type: "status" },
            { id: "b3", label: "Invoice Date", category: "Billing", type: "date" },
            { id: "b4", label: "Insurance Provider", category: "Billing", type: "text" },
        ]
    },
    Clinical: {
        icon: Stethoscope,
        fields: [
            { id: "c1", label: "Diagnosis", category: "Clinical", type: "text" },
            { id: "c2", label: "Procedure Code", category: "Clinical", type: "text" },
            { id: "c3", label: "Lab Result", category: "Clinical", type: "text" },
            { id: "c4", label: "Medicine List", category: "Clinical", type: "text" },
        ]
    },
}

// --- Components ---

const SourceCategory = ({ title, icon: Icon, fields, onAddField, isOpen, toggle }: any) => (
    <div className="mb-2">
        <button
            onClick={toggle}
            className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-gray-50 transition-all text-charcoal"
        >
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-[#B8A99A]">
                    <Icon size={16} />
                </div>
                <span className="text-sm font-bold">{title}</span>
            </div>
            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        {isOpen && (
            <div className="mt-1 px-4 space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                {fields.map((f: Field) => (
                    <div
                        key={f.id}
                        draggable
                        onClick={() => onAddField(f)}
                        className="group flex items-center justify-between p-3 rounded-xl hover:bg-[#FFCDA2]/10 border border-transparent hover:border-[#FFCDA2]/20 cursor-grab active:cursor-grabbing transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <GripVertical size={14} className="text-[#B8A99A]/40 group-hover:text-[#FFCDA2]" />
                            <span className="text-xs font-medium text-[#B8A99A] group-hover:text-charcoal">{f.label}</span>
                        </div>
                        <Plus size={12} className="text-[#FFCDA2] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                ))}
            </div>
        )}
    </div>
)

const CanvasCard = ({ field, onRemove }: { field: Field, onRemove: () => void }) => (
    <div className="bg-white p-5 rounded-3xl border border-[#B8A99A]/15 shadow-sm group hover:border-[#FFCDA2] transition-all animate-in zoom-in-95">
        <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded bg-[#FFCDA2]/20 border border-[#FFCDA2]/40 flex items-center justify-center">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#FFCDA2]" />
                </div>
                <span className="text-xs font-black text-charcoal">{field.label}</span>
            </div>
            <button onClick={onRemove} className="text-[#B8A99A] hover:text-coral-500 transition-colors">
                <X size={14} />
            </button>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">
            <button className="flex items-center gap-1.5 hover:text-charcoal transition-colors">
                <ArrowUpDown size={12} /> Asc
            </button>
            <div className="w-[1px] h-3 bg-[#B8A99A]/20" />
            {field.type === "number" ? (
                <button className="flex items-center gap-1.5 hover:text-charcoal transition-colors">
                    <Calculator size={12} /> Sum
                </button>
            ) : (
                <button className="flex items-center gap-1.5 hover:text-charcoal transition-colors">
                    <Filter size={12} /> Filter
                </button>
            )}
        </div>
    </div>
)

const DropZone = ({ title, icon: Icon, fields, onRemove }: any) => (
    <div className="flex-1 flex flex-col p-8 rounded-[40px] border-2 border-dashed border-[#B8A99A]/15 bg-white/40 hover:bg-white hover:border-[#FFCDA2] transition-all group min-h-[160px]">
        <div className="flex items-center gap-3 mb-6">
            <div className="text-[#B8A99A] group-hover:text-[#FFCDA2] transition-colors">
                <Icon size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">{title}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
            {fields.map((f: Field) => (
                <CanvasCard key={f.id} field={f} onRemove={() => onRemove(f.id)} />
            ))}
            {fields.length === 0 && (
                <div className="col-span-2 h-20 flex items-center justify-center border border-[#B8A99A]/10 border-dashed rounded-3xl">
                    <p className="text-[11px] text-[#B8A99A]/40 font-medium italic">Drop fields to define {title.toLowerCase()}</p>
                </div>
            )}
        </div>
    </div>
)

export function ReportBuilder() {
    const [openCategories, setOpenCategories] = useState<string[]>(["Patients"])
    const [selectedFields, setSelectedFields] = useState<Field[]>([])
    const [groupedFields, setGroupedFields] = useState<Field[]>([])
    const [searchQuery, setSearchQuery] = useState("")

    const toggleCategory = (cat: string) => {
        setOpenCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        )
    }

    const addField = (field: Field) => {
        if (!selectedFields.find(f => f.id === field.id)) {
            setSelectedFields([...selectedFields, field])
        }
    }

    const removeField = (id: string) => {
        setSelectedFields(selectedFields.filter(f => f.id !== id))
    }

    return (
        <div className="flex h-full bg-[#FDFCFB] p-10 gap-10 overflow-hidden">

            {/* Column 1: Data Sources */}
            <div className="w-[300px] flex flex-col bg-white rounded-[48px] border border-[#B8A99A]/15 shadow-sm p-8">
                <div className="flex items-center gap-3 mb-8">
                    <Database size={20} className="text-[#FFCDA2]" />
                    <h2 className="text-xl font-serif font-black text-charcoal">Data Assets</h2>
                </div>

                <div className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={16} />
                    <input
                        type="text"
                        placeholder="Filter fields..."
                        className="w-full h-12 pl-12 pr-4 bg-gray-50 rounded-2xl border-none text-xs font-medium focus:ring-2 focus:ring-[#FFCDA2]/50"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide py-2">
                    {(Object.keys(DATA_SOURCES) as DataType[]).map(cat => (
                        <SourceCategory
                            key={cat}
                            title={cat}
                            icon={DATA_SOURCES[cat].icon}
                            fields={DATA_SOURCES[cat].fields.filter(f => f.label.toLowerCase().includes(searchQuery.toLowerCase()))}
                            onAddField={addField}
                            isOpen={openCategories.includes(cat)}
                            toggle={() => toggleCategory(cat)}
                        />
                    ))}
                </div>

                <div className="mt-8 pt-8 border-t border-[#B8A99A]/10">
                    <div className="p-5 rounded-3xl bg-[#FFCDA2]/5 border border-[#FFCDA2]/10">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A] block mb-2">Usage Tip</span>
                        <p className="text-[10px] text-[#B8A99A] leading-relaxed">Drag fields to the canvas or click the plus icon to quickly add them to your report columns.</p>
                    </div>
                </div>
            </div>

            {/* Column 2: Report Canvas */}
            <div className="flex-1 flex flex-col gap-8">
                <div className="flex items-center justify-between px-4">
                    <div>
                        <h1 className="text-3xl font-serif font-black text-charcoal mb-2">Build Your Report</h1>
                        <p className="text-[#B8A99A] font-medium text-xs">Transform raw clinical data into structured intelligence.</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="h-14 px-8 rounded-2xl bg-white border border-[#B8A99A]/20 text-charcoal text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-gray-50 transition-all">
                            <RefreshCw size={18} /> Reset
                        </button>
                        <button className="h-14 px-8 rounded-2xl bg-[#FFCDA2] text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#FFB17D] transition-all shadow-xl shadow-[#FFCDA2]/20">
                            <PlayIcon size={18} /> Run Query
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex flex-col gap-8">
                    <DropZone title="Inclusion Columns" icon={Layout} fields={selectedFields} onRemove={removeField} />
                    <div className="grid grid-cols-2 gap-8 h-1/2">
                        <DropZone title="Group Records By" icon={Settings2} fields={groupedFields} onRemove={(id: string) => setGroupedFields(prev => prev.filter(f => f.id !== id))} />
                        <div className="p-8 rounded-[40px] border border-[#B8A99A]/10 bg-white/50 backdrop-blur-sm flex flex-col">
                            <div className="flex items-center gap-3 mb-6">
                                <Filter size={18} className="text-[#B8A99A]" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Conditional Filters</span>
                            </div>
                            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
                                <div className="h-12 w-12 rounded-2xl bg-gray-50 flex items-center justify-center text-[#B8A99A]/40 mb-2">
                                    <Filter size={24} />
                                </div>
                                <p className="text-xs font-bold text-charcoal">Define Constraints</p>
                                <p className="text-[10px] text-[#B8A99A] leading-relaxed px-10">Add rules to isolate specific time ranges, values, or categorical clinical matches.</p>
                                <button className="mt-4 px-6 py-3 rounded-xl bg-charcoal text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#3D3D3D] transition-all">
                                    <Plus size={14} className="inline mr-2" /> Add Rule
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Column 3: Preview & Options */}
            <div className="w-[380px] flex flex-col gap-8">
                <div className="flex-1 bg-white rounded-[48px] border border-[#B8A99A]/15 shadow-sm p-10 flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-serif font-black text-charcoal">Report Preview</h3>
                        <div className="flex bg-gray-50 p-1 rounded-xl">
                            <button className="p-2 bg-white rounded-lg text-[#FFCDA2] shadow-sm"><TableIcon size={16} /></button>
                            <button className="p-2 text-[#B8A99A]"><BarChart size={16} /></button>
                            <button className="p-2 text-[#B8A99A]"><PieChart size={16} /></button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-hidden relative group">
                        {/* Mock Table Preview */}
                        <div className="w-full border-separate border-spacing-0">
                            <div className="flex border-b border-[#B8A99A]/10 pb-4">
                                {selectedFields.slice(0, 3).map(f => (
                                    <div key={f.id} className="flex-1 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">{f.label}</div>
                                ))}
                                {selectedFields.length === 0 && (
                                    <div className="flex-1 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Define Columns to see data...</div>
                                )}
                            </div>
                            <div className="space-y-4 py-6">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="flex items-center gap-4 opacity-40 group-hover:opacity-100 transition-opacity">
                                        {selectedFields.slice(0, 3).map(f => (
                                            <div key={f.id} className="flex-1 h-3 bg-gray-50 rounded-full" />
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="absolute inset-0 flex items-center justify-center bg-white/60 group-hover:bg-white/10 transition-all rounded-3xl">
                            <button className="h-12 px-6 rounded-2xl bg-white border border-[#B8A99A]/20 text-charcoal text-[10px] font-black uppercase tracking-widest flex items-center gap-3 shadow-lg group-hover:scale-105 transition-all">
                                <Eye size={16} /> Load Full Preview
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 transition-all hover:bg-white border border-transparent hover:border-[#FFCDA2]/20 group">
                            <div className="flex items-center gap-3">
                                <Clock size={16} className="text-[#B8A99A] group-hover:text-[#FFCDA2]" />
                                <span className="text-[11px] font-bold text-charcoal">Schedule Frequency</span>
                            </div>
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Never</span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 transition-all hover:bg-white border border-transparent hover:border-[#FFCDA2]/20 group">
                            <div className="flex items-center gap-3">
                                <Share2 size={16} className="text-[#B8A99A] group-hover:text-[#FFCDA2]" />
                                <span className="text-[11px] font-bold text-charcoal">Share Access</span>
                            </div>
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Private</span>
                        </div>
                    </div>
                </div>

                <div className="bg-charcoal p-10 rounded-[48px] text-white shadow-xl shadow-black/10">
                    <h4 className="text-xl font-serif font-black mb-6">Execution Actions</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="h-16 rounded-2xl bg-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-charcoal transition-all flex flex-col items-center justify-center gap-2">
                            <Save size={18} /> Save As
                        </button>
                        <button className="h-16 rounded-2xl bg-[#FFCDA2] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#FFB17D] transition-all flex flex-col items-center justify-center gap-2 shadow-lg shadow-[#FFCDA2]/20">
                            <Download size={18} /> Export
                        </button>
                    </div>
                    <p className="text-[10px] text-white/40 mt-6 text-center font-medium">Export available in PDF, Excel, and JSON</p>
                </div>
            </div>

        </div>
    )
}

function PlayIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
    )
}
