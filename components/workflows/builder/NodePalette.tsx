import { User, GitBranch, Bell, Circle } from "lucide-react"

interface PaletteItem {
    type: string
    label: string
    description: string
    icon: React.ReactNode
    color: string
    defaultData: Record<string, unknown>
}

const PALETTE_ITEMS: PaletteItem[] = [
    {
        type: "start",
        label: "Start",
        description: "Workflow entry point",
        icon: <Circle className="w-4 h-4 fill-current" />,
        color: "text-green-600 bg-green-50 border-green-200",
        defaultData: { name: "Start" },
    },
    {
        type: "task_human",
        label: "Task",
        description: "Human task with role assignment",
        icon: <User className="w-4 h-4" />,
        color: "text-blue-600 bg-blue-50 border-blue-200",
        defaultData: { name: "New Task", assigned_roles: [], sla_minutes: 0 },
    },
    {
        type: "decision",
        label: "Decision",
        description: "Branch with Yes/No outcomes",
        icon: <GitBranch className="w-4 h-4" />,
        color: "text-amber-600 bg-amber-50 border-amber-200",
        defaultData: { name: "Decision?" },
    },
    {
        type: "notification",
        label: "Notify",
        description: "Send notification to role",
        icon: <Bell className="w-4 h-4" />,
        color: "text-violet-600 bg-violet-50 border-violet-200",
        defaultData: { name: "Notification", notification_template: "", assigned_roles: [] },
    },
    {
        type: "end",
        label: "End",
        description: "Workflow completion point",
        icon: <Circle className="w-4 h-4 fill-current" />,
        color: "text-red-600 bg-red-50 border-red-200",
        defaultData: { name: "End" },
    },
]

interface NodePaletteProps {
    onDragStart: (event: React.DragEvent, nodeType: string, defaultData: Record<string, unknown>) => void
}

export function NodePalette({ onDragStart }: NodePaletteProps) {
    return (
        <div className="w-52 shrink-0 bg-white border-r flex flex-col">
            <div className="p-4 border-b">
                <h3 className="text-sm font-semibold text-gray-700">Node Palette</h3>
                <p className="text-xs text-gray-400 mt-0.5">Drag nodes onto the canvas</p>
            </div>
            <div className="p-3 space-y-2 overflow-y-auto flex-1">
                {PALETTE_ITEMS.map(item => (
                    <div
                        key={item.type}
                        draggable
                        onDragStart={e => onDragStart(e, item.type, item.defaultData)}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-grab active:cursor-grabbing select-none transition-transform hover:scale-[1.02] ${item.color}`}
                    >
                        <div className="shrink-0">{item.icon}</div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p className="text-xs opacity-70 leading-tight">{item.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
