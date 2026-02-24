import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { FileSignature, Eraser, Check } from "lucide-react";
import { toast } from "sonner";

interface ComplianceStepProps {
    onNext: () => void;
    onBack: () => void;
}

export function ComplianceStep({ onNext, onBack }: ComplianceStepProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.strokeStyle = "#FFCDA2";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
    }, []);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        ctx.beginPath();
        ctx.moveTo(clientX - rect.left, clientY - rect.top);
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        ctx.lineTo(clientX - rect.left, clientY - rect.top);
        ctx.stroke();
        setHasSignature(true);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasSignature(false);
    };

    const handleSignDoc = () => {
        if (!hasSignature) {
            toast.error("Please provide your signature before proceeding.");
            return;
        }
        toast.success("HIPAA Agreement signed & notarized.");
        onNext();
    };

    return (
        <div className="flex flex-col items-center max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4 mb-4">
                <div className="mx-auto h-16 w-16 bg-[#FFCDA2]/10 rounded-full flex items-center justify-center text-[#FFCDA2] mb-6">
                    <FileSignature size={32} />
                </div>
                <h2 className="text-3xl font-serif font-black tracking-tight">HIPAA & Digital Agreement</h2>
                <p className="text-white/60 text-sm">
                    Review the Kognith Platform Non-Disclosure and HIPAA compliance standards. Draw your signature below to legally bind your account to hospital compliance modules.
                </p>
            </div>

            <div className="w-full bg-[#242424] border border-white/10 rounded-xl p-6 h-48 overflow-y-auto text-xs text-white/50 space-y-4 custom-scrollbar">
                <p><strong>Section 1: Data Privacy & PHI</strong></p>
                <p>By accessing Kognith, you agree to handle all Protected Health Information (PHI) in accordance with the Health Insurance Portability and Accountability Act (HIPAA). You will not export, photograph, or transmit patient data outside of the secure Kognith ecosystem.</p>
                <p><strong>Section 2: Audit Logging</strong></p>
                <p>You acknowledge that every read, write, and deletion of a patient record is immutably logged and visibly attributed to your digital identity (`user_id`).</p>
                <p><strong>Section 3: Device Security</strong></p>
                <p>You agree to lock your workstation when unattended and utilize biometric or multi-factor authentication upon shift commencement.</p>
            </div>

            <div className="w-full space-y-3">
                <div className="flex justify-between items-center px-2">
                    <span className="text-sm font-bold tracking-widest uppercase text-[#FFCDA2]">E-Signature</span>
                    {hasSignature && (
                        <button onClick={clearSignature} className="text-xs flex items-center gap-1 text-white/40 hover:text-white transition-colors">
                            <Eraser size={12} /> Clear
                        </button>
                    )}
                </div>

                <div className="w-full h-40 bg-[#1A1A1A] border-2 border-dashed border-[#FFCDA2]/30 rounded-2xl relative overflow-hidden group">
                    <canvas
                        ref={canvasRef}
                        width={600}
                        height={160}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full h-full cursor-crosshair touch-none"
                    />
                    {!hasSignature && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-white/20 uppercase tracking-widest text-xs font-bold font-serif">
                            Sign Here
                        </div>
                    )}
                </div>
            </div>

            <div className="w-full flex justify-between pt-8 items-center">
                <button
                    onClick={onBack}
                    className="px-6 py-3 text-sm font-bold text-white/50 hover:text-white transition-colors"
                >
                    Back
                </button>
                <button
                    onClick={handleSignDoc}
                    disabled={!hasSignature}
                    className="h-14 px-8 rounded-full bg-[#FFCDA2] text-black font-bold text-sm tracking-widest uppercase flex items-center gap-3 hover:bg-[#FFCDA2]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,205,162,0.3)]"
                >
                    Agree & Sign <Check size={18} />
                </button>
            </div>
        </div>
    );
}
