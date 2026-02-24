import { motion } from "framer-motion";
import { LayoutDashboard, Calendar, PlaySquare, ArrowRight } from "lucide-react";

interface InductionStepProps {
    onFinish: () => void;
    onBack: () => void;
}

export function InductionStep({ onFinish, onBack }: InductionStepProps) {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

    return (
        <div className="flex flex-col items-center max-w-xl mx-auto space-y-8">
            <div className="text-center space-y-4 mb-4">
                <div className="mx-auto h-16 w-16 bg-[#FFCDA2]/10 rounded-full flex items-center justify-center text-[#FFCDA2] mb-6">
                    <LayoutDashboard size={32} />
                </div>
                <h2 className="text-3xl font-serif font-black tracking-tight">Onboarding Complete</h2>
                <p className="text-white/60 text-sm">
                    You are now legally authenticated and provisioned. Here is a glance at your upcoming schedule before you step onto the floor.
                </p>
            </div>

            <div className="w-full space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFCDA2] border-b border-white/10 pb-2 flex items-center gap-2">
                    <Calendar size={14} /> Schedule for {formattedDate}
                </h3>

                <div className="space-y-2">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center group hover:bg-white/10 transition-colors">
                        <div className="flex flex-col">
                            <span className="font-bold">09:30 AM</span>
                            <span className="text-xs text-white/50 font-serif">Department Orientation</span>
                        </div>
                        <span className="text-[10px] bg-[#FFCDA2]/20 text-[#FFCDA2] px-2 py-1 rounded-full uppercase tracking-widest font-bold">Required</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center group hover:bg-white/10 transition-colors opacity-50">
                        <div className="flex flex-col">
                            <span className="font-bold">11:00 AM</span>
                            <span className="text-xs text-white/50 font-serif">Ward Round Observation</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                <button
                    onClick={onFinish}
                    className="h-16 rounded-2xl border-2 border-[#FFCDA2]/30 bg-[#1A1A1A] flex flex-col items-center justify-center hover:border-[#FFCDA2] hover:bg-[#FFCDA2]/5 transition-all group"
                >
                    <div className="flex items-center gap-2 text-[#FFCDA2] font-bold tracking-widest text-sm uppercase">
                        <PlaySquare size={16} /> Clinical Sandbox
                    </div>
                    <span className="text-[10px] text-white/40 group-hover:text-white/60">Practice with mock data</span>
                </button>

                <button
                    onClick={onFinish}
                    className="h-16 rounded-2xl bg-[#FFCDA2] text-black font-bold tracking-widest uppercase flex flex-col items-center justify-center shadow-[0_0_20px_rgba(255,205,162,0.3)] hover:bg-[#FFCDA2]/90 transition-all group"
                >
                    <div className="flex items-center gap-2">
                        Enter Production <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                    <span className="text-[10px] text-black/60 font-serif normal-case tracking-normal">Live Patient DB</span>
                </button>
            </div>

            <div className="w-full flex justify-start pt-8">
                <button
                    onClick={onBack}
                    className="px-6 py-3 text-sm font-bold text-white/50 hover:text-white transition-colors"
                >
                    Back
                </button>
            </div>
        </div>
    );
}
