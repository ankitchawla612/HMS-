import { WorkflowProvider } from "@/components/workflows/WorkflowContext"
import { ReactNode } from "react"

export default function WorkflowsLayout({ children }: { children: ReactNode }) {
    return (
        <WorkflowProvider>
            {children}
        </WorkflowProvider>
    )
}
