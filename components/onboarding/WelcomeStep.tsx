import { motion } from "framer-motion";
import { ChevronRight, HeartPulse } from "lucide-react";
import { AuthUser } from "@/context/AuthContext";

interface WelcomeStepProps {
    user: AuthUser | null;
    onNext: () => void;
}

export function WelcomeStep({ user, onNext }: WelcomeStepProps) {
    const firstName = user?.name?.split(' ')[0] || 'Doctor';
    const roleMatch = user?.role?.toLowerCase() || 'clinician';

    return (
        <div className="flex flex-col items-center text-center space-y-10">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-24 w-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-[#FFCDA2] shadow-[0_0_50px_rgba(255,205,162,0.1)] relative overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-[#FFCDA2]/20 to-transparent opacity-50" />
                <HeartPulse size={40} className="relative z-10" />
            </motion.div>

            <div className="space-y-4 max-w-lg">
                <h1 className="text-4xl md:text-5xl font-serif font-black text-white leading-tight mb-6">
                    Welcome Home,<br />
                    <span className="text-[#FFCDA2]">
                        {user?.role === 'DOCTOR' || user?.role === 'SUPER_ADMIN' ? 'Dr. ' : ''}{firstName}
                    </span>
                </h1>
                <p className="text-white/60 text-lg leading-relaxed">
                    You're joining a network built for practitioners, by practitioners.
                    Let's take 2 minutes to secure your identity, setup your badge, and prepare for your first shift as a {roleMatch} at Kognith.
                </p>
            </div>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onNext}
                className="group relative h-14 px-8 rounded-full bg-[#FFCDA2] text-black font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-3 overflow-hidden"
            >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                <span className="relative z-10">Begin Security Provisioning</span>
                <ChevronRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </motion.button>
        </div>
    );
}
