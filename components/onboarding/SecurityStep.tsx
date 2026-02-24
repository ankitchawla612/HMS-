import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Fingerprint, Lock, ChevronRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface SecurityStepProps {
    onNext: () => void;
    onBack: () => void;
}

export function SecurityStep({ onNext, onBack }: SecurityStepProps) {
    const [isScanning, setIsScanning] = useState(false);
    const [isVerified, setIsVerified] = useState(false);

    const handleSimulateBiometric = () => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            setIsVerified(true);
            toast.success("Identity verified successfully via biometric hardware.");

            // Auto-advance after verification
            setTimeout(() => {
                onNext();
            }, 1000);
        }, 2000);
    };

    return (
        <div className="flex flex-col items-center max-w-xl mx-auto space-y-8">
            <div className="text-center space-y-4 mb-8">
                <div className="mx-auto h-16 w-16 bg-[#FFCDA2]/10 rounded-full flex items-center justify-center text-[#FFCDA2] mb-6">
                    <ShieldCheck size={32} />
                </div>
                <h2 className="text-3xl font-serif font-black tracking-tight">Zero-Trust Authentication</h2>
                <p className="text-white/60 text-sm">
                    Kognith handles strict Protected Health Information (PHI). Please link your device's biometric sensor (FaceID/TouchID) to enable rapid, passwordless clinical shift changes.
                </p>
            </div>

            <motion.div
                className="w-full bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden"
                animate={isVerified ? { borderColor: "rgba(34, 197, 94, 0.5)", backgroundColor: "rgba(34, 197, 94, 0.05)" } : {}}
            >
                {isVerified ? (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex flex-col items-center space-y-4 text-green-400"
                    >
                        <CheckCircle2 size={64} />
                        <span className="font-bold tracking-widest uppercase text-sm">Hardware Secured</span>
                    </motion.div>
                ) : (
                    <>
                        {/* Biometric Scanner UI */}
                        <div className="relative mb-8">
                            <motion.button
                                onClick={handleSimulateBiometric}
                                disabled={isScanning}
                                className="h-24 w-24 rounded-full border-2 border-[#FFCDA2]/30 flex items-center justify-center group hover:border-[#FFCDA2] transition-colors relative z-10 bg-[#1A1A1A]"
                            >
                                <Fingerprint size={40} className={isScanning ? "text-[#FFCDA2]" : "text-white/50 group-hover:text-white transition-colors"} />
                            </motion.button>

                            {/* Scanning Animation */}
                            {isScanning && (
                                <>
                                    <motion.div
                                        animate={{ scale: [1, 1.5, 2], opacity: [0.5, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                        className="absolute inset-0 rounded-full border border-[#FFCDA2]"
                                    />
                                    <motion.div
                                        animate={{ y: [-20, 20, -20] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                        className="absolute top-1/2 left-0 w-full h-[2px] bg-[#FFCDA2] shadow-[0_0_10px_#FFCDA2] z-20"
                                    />
                                </>
                            )}
                        </div>

                        <p className="text-sm text-center text-white/50 mb-6">
                            {isScanning ? "Scanning..." : "Click scanner to link local secure enclave"}
                        </p>

                        {/* Fallback */}
                        <div className="flex items-center gap-2 text-xs text-white/30 cursor-pointer hover:text-white/50 transition-colors">
                            <Lock size={12} />
                            <span>Continue with traditional TOTP Authentication instead</span>
                        </div>
                    </>
                )}
            </motion.div>

            <div className="w-full flex justify-between pt-8">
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
