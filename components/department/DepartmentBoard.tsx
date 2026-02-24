import { DepartmentConfig } from "@/lib/department-config";
import { Activity, Clock, MoreHorizontal, User, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export function DepartmentBoard({ config }: { config: DepartmentConfig }) {
    if (config.mainView.type === 'kanban' && config.mainView.columns) {
        return <KanbanBoard config={config} />;
    }
    return <ListView config={config} />;
}

function KanbanBoard({ config }: { config: DepartmentConfig }) {
    const { columns, data } = config.mainView;

    return (
        <div className="flex h-[calc(100vh-320px)] gap-6 overflow-x-auto pb-4">
            {columns?.map((col) => (
                <div key={col} className="flex-1 min-w-[300px] flex flex-col bg-[#FDFCFB]/50 rounded-[24px] border border-[#B8A99A]/10">
                    <div className="p-4 border-b border-[#B8A99A]/5 flex items-center justify-between">
                        <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">{col}</h3>
                        <span className="text-[10px] bg-[#B8A99A]/10 text-[#B8A99A] px-2 py-0.5 rounded-full font-bold">
                            {data.filter((i: any) => i.column === col).length}
                        </span>
                    </div>
                    <div className="p-3 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
                        {data.filter((i: any) => i.column === col).map((item: any) => (
                            <div key={item.id} className="bg-white p-4 rounded-2xl border border-[#B8A99A]/5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-bold text-[#E57373] bg-[#E57373]/5 px-2 py-0.5 rounded-md">{item.id}</span>
                                    <MoreHorizontal size={14} className="text-[#B8A99A] opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <h4 className="text-sm font-bold text-[#2D2D2D] mb-1">{item.patient}</h4>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-[#B8A99A]">{item.diagnosis || item.status}</p>
                                    {item.age && <span className="text-[10px] font-bold text-[#2D2D2D] bg-[#2D2D2D]/5 px-1.5 py-0.5 rounded">{item.age}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

function ListView({ config }: { config: DepartmentConfig }) {
    const { data } = config.mainView;

    return (
        <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-[#B8A99A]/10 flex items-center justify-between bg-[#FDFCFB]/50">
                <div>
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">{config.mainView.title}</h3>
                    <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Real-time Patient List</p>
                </div>
                <Activity size={20} className="text-[#B8A99A]" />
            </div>

            <div className="divide-y divide-[#B8A99A]/5">
                {data.map((item: any) => (
                    <div key={item.id} className="p-6 hover:bg-[#FFF8F0]/30 transition-all cursor-pointer group flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 shrink-0 rounded-full bg-[#2D2D2D]/5 flex items-center justify-center font-bold text-[#2D2D2D] text-xs">
                                {item.patient.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-[#2D2D2D] group-hover:text-[#FF9B85] transition-colors">{item.patient}</h4>
                                <p className="text-[10px] text-[#B8A99A] font-black uppercase tracking-widest">{item.procedure || item.diagnosis}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-8">
                            <div className="flex items-center gap-2">
                                <User size={14} className="text-[#B8A99A]" />
                                <span className="text-xs font-medium text-[#2D2D2D]">{item.staff}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={14} className="text-[#B8A99A]" />
                                <span className="text-xs font-black text-[#2D2D2D]">{item.time}</span>
                            </div>
                            <div className={cn(
                                "text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest min-w-[80px] text-center",
                                item.status.includes('Lab') || item.status.includes('Active') ? "bg-red-50 text-red-500" :
                                    item.status.includes('Ready') ? "bg-[#7FB685]/10 text-[#7FB685]" : "bg-[#B8A99A]/10 text-[#B8A99A]"
                            )}>
                                {item.status}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
