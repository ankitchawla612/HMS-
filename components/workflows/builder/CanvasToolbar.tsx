import { Save, ZoomIn, ZoomOut, Maximize, Undo2, Redo2, Eye, EyeOff } from "lucide-react"

interface CanvasToolbarProps {
    name: string
    onNameChange: (name: string) => void
    onSave: () => void
    onFitView: () => void
    isSaving: boolean
    isDraft: boolean
    onToggleDraft: () => void
}

export function CanvasToolbar({ name, onNameChange, onSave, onFitView, isSaving, isDraft, onToggleDraft }: CanvasToolbarProps) {
    return (
        <div className="flex items-center gap-3 px-4 py-3 bg-white border-b">
            {/* Workflow name */}
            <input
                type="text"
                value={name}
                onChange={e => onNameChange(e.target.value)}
                placeholder="Workflow name..."
                className="text-sm font-semibold text-gray-900 border-none outline-none focus:ring-0 bg-transparent flex-1 min-w-0"
            />

            <div className="flex items-center gap-2 shrink-0">
                {/* Draft toggle */}
                <button
                    onClick={onToggleDraft}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${isDraft ? "border-amber-300 bg-amber-50 text-amber-700" : "border-green-300 bg-green-50 text-green-700"}`}
                >
                    {isDraft ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isDraft ? "Draft" : "Active"}
                </button>

                {/* Fit view */}
                <button
                    onClick={onFitView}
                    title="Fit to view"
                    className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
                >
                    <Maximize className="w-4 h-4" />
                </button>

                {/* Save */}
                <button
                    onClick={onSave}
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                    <Save className="w-4 h-4" />
                    {isSaving ? "Saving..." : "Save"}
                </button>
            </div>
        </div>
    )
}
