"use client"

import { useState } from "react"
import {
    Stethoscope,
    FileText,
    TestTube2,
    AlertCircle,
    CheckCircle2,
    Info,
    ArrowRight,
    Play
} from "lucide-react"
import { cn } from "@/lib/utils"

const SANDBOX_STEPS = [
    {
        title: "Clinical Documentation",
        description: "Practice recording a patient interaction using SOAP notes.",
        icon: FileText,
        task: "Write a dummy SOAP note for a patient with fever.",
        hint: "Use the 'Progress Notes' section in the EMR."
    },
    {
        title: "Order Management",
        description: "Learn how to order laboratory investigations.",
        icon: TestTube2,
        task: "Order a 'Full Blood Count' for the active patient.",
        hint: "Search for tests in the 'Diagnostic Orders' panel."
    },
    {
        title: "Safety Blockers",
        description: "Experience the real-time allergy & interaction alerts.",
        icon: AlertCircle,
        task: "Attempt to prescribe 'Penicillin' to an allergic patient.",
        hint: "Watch for the red alert blocker!"
    }
]

export default function InductionSandbox() {
    const [activeStep, setActiveStep] = useState(0)
    const [completedSteps, setCompletedSteps] = useState<number[]>([])

    const finishStep = () => {
        if (!completedSteps.includes(activeStep)) {
            setCompletedSteps([...completedSteps, activeStep])
        }
        if (activeStep < SANDBOX_STEPS.length - 1) {
            setActiveStep(activeStep + 1)
        }
    }

    return (
        <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-[0_4px_30px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col md:flex-row h-[600px]">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-72 bg-[#FDFCFB] border-r border-[#B8A99A]/10 p-8 flex flex-col justify-between">
                <div className="space-y-8">
                    <div>
                        <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">EMR Sandbox</h3>
                        <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Clinical Induction v1.0</p>
                    </div>

                    <div className="space-y-2">
                        {SANDBOX_STEPS.map((step, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveStep(i)}
                                className={cn(
                                    "w-full p-4 rounded-2xl flex items-center gap-4 transition-all text-left",
                                    activeStep === i
                                        ? "bg-[#FFCDA2] text-[#2D2D2D] shadow-sm"
                                        : "text-[#B8A99A] hover:bg-white"
                                )}
                            >
                                <div className={cn(
                                    "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                                    completedSteps.includes(i) ? "bg-[#7FB685] text-white" : "bg-white/50"
                                )}>
                                    {completedSteps.includes(i) ? <CheckCircle2 size={16} /> : <step.icon size={16} />}
                                </div>
                                <span className="text-xs font-bold">{step.title}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FF9B85]/10 flex items-center gap-3">
                    <Info size={16} className="text-[#FF9B85] shrink-0" />
                    <p className="text-[10px] font-medium text-[#2D2D2D]">This is a safe environment. Data is not saved to the main HIS.</p>
                </div>
            </div>

            {/* Main Interactive Area */}
            <div className="flex-1 p-10 flex flex-col justify-between relative overflow-hidden">
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#FF9B85]" />
                        <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Step {activeStep + 1} of {SANDBOX_STEPS.length}</span>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-3xl font-serif font-bold text-[#2D2D2D]">{SANDBOX_STEPS[activeStep].title}</h2>
                        <p className="text-[#B8A99A]">{SANDBOX_STEPS[activeStep].description}</p>
                    </div>

                    <div className="p-8 rounded-[24px] bg-[#FFF8F0] border border-[#FFCDA2]/20 space-y-4">
                        <div className="flex items-center gap-3 text-[#FF9B85]">
                            <Play size={18} fill="currentColor" />
                            <span className="text-xs font-black uppercase tracking-widest">Active Task</span>
                        </div>
                        <p className="text-sm font-bold text-[#2D2D2D] leading-relaxed">
                            {SANDBOX_STEPS[activeStep].task}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-[#B8A99A] font-medium italic">
                            <span>Hint: {SANDBOX_STEPS[activeStep].hint}</span>
                        </div>
                    </div>
                </div>

                {/* Mock EMR UI */}
                <div className="mt-8 flex-1 rounded-2xl border-2 border-dashed border-[#B8A99A]/20 bg-[#F9F7F5] flex items-center justify-center p-8 relative">
                    <div className="text-center space-y-4">
                        <div className="h-16 w-16 rounded-full bg-white mx-auto shadow-sm flex items-center justify-center text-[#B8A99A]">
                            <Stethoscope size={24} />
                        </div>
                        <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Interactive EMR Frame</p>
                        <button
                            onClick={finishStep}
                            className="px-8 h-12 bg-[#2D2D2D] text-white rounded-xl text-xs font-bold hover:bg-black transition-all shadow-lg"
                        >
                            Mark Task as Complete
                        </button>
                    </div>

                    {/* Floating Labels */}
                    <div className="absolute top-4 left-4 h-6 w-24 bg-white/80 backdrop-blur rounded-full border border-[#B8A99A]/10" />
                    <div className="absolute top-4 right-4 h-6 w-16 bg-white/80 backdrop-blur rounded-full border border-[#B8A99A]/10" />
                    <div className="absolute bottom-4 right-4 h-10 w-32 bg-[#FFCDA2]/20 backdrop-blur rounded-xl border border-[#FFCDA2]/30" />
                </div>

                {completedSteps.length === SANDBOX_STEPS.length && (
                    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center text-center p-12 animate-in fade-in zoom-in duration-500 z-50">
                        <div className="h-20 w-20 rounded-full bg-[#7FB685] text-white flex items-center justify-center mb-6 shadow-xl shadow-emerald-100">
                            <CheckCircle2 size={40} />
                        </div>
                        <h3 className="text-3xl font-serif font-bold text-[#2D2D2D] mb-4">Training Complete!</h3>
                        <p className="text-sm text-[#B8A99A] max-w-sm mb-8">You've successfully completed the clinical system induction. You're now ready to use the Kognith Clinical OS.</p>
                        <button
                            onClick={() => window.location.href = '/dashboard'}
                            className="bg-[#FFCDA2] text-[#2D2D2D] px-10 h-14 rounded-2xl font-bold hover:bg-[#FFB97D] transition-all flex items-center gap-3"
                        >
                            Enter Live System <ArrowRight size={20} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
