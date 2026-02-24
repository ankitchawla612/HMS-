import { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { motion } from "framer-motion";
import { Camera, Check, RefreshCcw } from "lucide-react";
import { AuthUser } from "@/context/AuthContext";

interface IdentityStepProps {
    user: AuthUser | null;
    onNext: () => void;
    onBack: () => void;
}

export function IdentityStep({ user, onNext, onBack }: IdentityStepProps) {
    const webcamRef = useRef<Webcam>(null);
    const [imgSrc, setImgSrc] = useState<string | null>(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setImgSrc(imageSrc);
        }
    }, [webcamRef, setImgSrc]);

    const retake = () => {
        setImgSrc(null);
    };

    return (
        <div className="flex flex-col items-center max-w-xl mx-auto space-y-8">
            <div className="text-center space-y-4 mb-4">
                <div className="mx-auto h-16 w-16 bg-[#FFCDA2]/10 rounded-full flex items-center justify-center text-[#FFCDA2] mb-6">
                    <Camera size={32} />
                </div>
                <h2 className="text-3xl font-serif font-black tracking-tight">Identity Verification</h2>
                <p className="text-white/60 text-sm">
                    Please align your face within the frame to capture your digital avatar.
                    This photo will be printed directly onto your physical hospital security badge.
                </p>
            </div>

            <div className="w-full max-w-sm aspect-square relative rounded-[40px] overflow-hidden border-4 border-white/10 bg-[#1A1A1A] flex items-center justify-center shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
                {imgSrc ? (
                    <motion.img
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        src={imgSrc}
                        alt="Captured avatar"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <>
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            onUserMedia={() => setIsCameraReady(true)}
                            className="w-full h-full object-cover"
                            videoConstraints={{
                                width: 500,
                                height: 500,
                                facingMode: "user"
                            }}
                        />
                        {/* Target Overlay */}
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                            <motion.div
                                animate={isCameraReady ? { scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] } : {}}
                                transition={{ duration: 3, repeat: Infinity }}
                                className="w-64 h-64 rounded-full border-2 border-dashed border-[#FFCDA2]/50"
                            />
                        </div>
                    </>
                )}
            </div>

            <div className="flex gap-4">
                {imgSrc ? (
                    <>
                        <button
                            onClick={retake}
                            className="h-12 px-6 rounded-full bg-white/10 text-white font-bold text-sm tracking-widest flex items-center gap-2 hover:bg-white/20 transition-colors"
                        >
                            <RefreshCcw size={16} /> Retake
                        </button>
                        <button
                            onClick={onNext}
                            className="h-12 px-6 rounded-full bg-[#FFCDA2] text-black font-bold text-sm tracking-widest flex items-center gap-2 hover:bg-[#FFCDA2]/90 transition-colors shadow-[0_0_20px_rgba(255,205,162,0.3)]"
                        >
                            <Check size={18} /> Looks Good
                        </button>
                    </>
                ) : (
                    <button
                        onClick={capture}
                        disabled={!isCameraReady}
                        className="h-14 px-8 rounded-full bg-[#FFCDA2] text-black font-bold text-sm tracking-widest uppercase flex items-center gap-3 hover:bg-[#FFCDA2]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Camera size={18} /> Capture Photo
                    </button>
                )}
            </div>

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
