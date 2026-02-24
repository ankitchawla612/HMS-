"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ChevronRight, ShieldCheck, Camera, FileSignature, LayoutDashboard, BriefcaseMedical } from "lucide-react";
import { cn } from "@/lib/utils";

// Step Components (Stubs for now)
import { WelcomeStep } from "@/components/onboarding/WelcomeStep";
import { SecurityStep } from "@/components/onboarding/SecurityStep";
import { IdentityStep } from "@/components/onboarding/IdentityStep";
import { ComplianceStep } from "@/components/onboarding/ComplianceStep";
import { InductionStep } from "@/components/onboarding/InductionStep";

const steps = [
    { id: "welcome", title: "Welcome", icon: BriefcaseMedical },
    { id: "security", title: "Security", icon: ShieldCheck },
    { id: "identity", title: "Identity", icon: Camera },
    { id: "compliance", title: "Compliance", icon: FileSignature },
    { id: "induction", title: "Induction", icon: LayoutDashboard }
];

export default function OnboardingPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);

    const handleNext = async () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            // Finish onboarding
            if (user?.id) {
                // @ts-ignore
                await supabase.from('profiles').update({ onboarding_completed: true }).eq('id', user.id);
            }
            router.push("/en/dashboard");
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const stepVariants = {
        hidden: { opacity: 0, x: 20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
        exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
    };

    return (
        <div className="min-h-[100dvh] w-full bg-[#1A1A1A] text-white flex overflow-hidden">
            {/* Left Decorator Panel */}
            <div className="hidden lg:flex w-[350px] flex-col justify-between border-r border-white/10 bg-[#242424]/50 p-10 relative overflow-hidden backdrop-blur-xl">
                {/* Abstract background gradient */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#FFCDA2]/10 to-transparent pointer-events-none" />

                <div className="z-10">
                    <div className="flex items-center gap-3 mb-16">
                        <div className="h-10 w-10 rounded-xl bg-[#FFCDA2] text-black items-center justify-center flex font-bold font-serif text-xl border border-white/20">K</div>
                        <span className="font-serif text-xl font-bold tracking-wider">Kognith Phase</span>
                    </div>

                    <nav className="space-y-8">
                        {steps.map((step, index) => {
                            const isActive = index === currentStep;
                            const isPast = index < currentStep;

                            return (
                                <div key={step.id} className={cn("flex items-center gap-4 transition-all duration-500", isActive ? "opacity-100" : isPast ? "opacity-50" : "opacity-30")}>
                                    <div className={cn(
                                        "h-10 w-10 rounded-full flex items-center justify-center border transition-all duration-500",
                                        isActive ? "bg-[#FFCDA2] text-black border-[#FFCDA2] scale-110 shadow-[0_0_20px_rgba(255,205,162,0.3)]" :
                                            isPast ? "bg-white/10 border-white/20 text-white" : "border-white/10 text-white/50"
                                    )}>
                                        <step.icon size={16} />
                                    </div>
                                    <span className={cn("text-sm font-semibold tracking-wider uppercase", isActive ? "text-[#FFCDA2]" : "text-white")}>
                                        {step.title}
                                    </span>
                                </div>
                            );
                        })}
                    </nav>
                </div>

                <div className="z-10 text-[10px] text-white/50 tracking-widest uppercase font-bold">
                    Secure Staff Provisioning Network
                </div>
            </div>

            {/* Main Interactive Panel */}
            <div className="flex-1 flex flex-col relative">
                {/* Ambient glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#FFCDA2]/5 rounded-full blur-[120px] pointer-events-none" />

                <div className="flex-1 overflow-y-auto px-8 py-12 md:py-20 flex flex-col items-center custom-scrollbar">
                    <div className="w-full max-w-2xl flex-1 flex flex-col justify-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                variants={stepVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="w-full"
                            >
                                {currentStep === 0 && <WelcomeStep user={user} onNext={handleNext} />}
                                {currentStep === 1 && <SecurityStep onNext={handleNext} onBack={handleBack} />}
                                {currentStep === 2 && <IdentityStep user={user} onNext={handleNext} onBack={handleBack} />}
                                {currentStep === 3 && <ComplianceStep onNext={handleNext} onBack={handleBack} />}
                                {currentStep === 4 && <InductionStep onFinish={handleNext} onBack={handleBack} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
