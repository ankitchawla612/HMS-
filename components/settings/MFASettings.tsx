"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { QRCodeSVG } from "qrcode.react";
import { Shield, Key, CheckCircle, AlertTriangle, Trash2, Smartphone } from "lucide-react";
import { toast } from "sonner";

export function MFASettings() {
    const { mfa, session } = useAuth();
    const [factors, setFactors] = useState<any[]>([]);
    const [enrollmentData, setEnrollmentData] = useState<any>(null);
    const [verificationCode, setVerificationCode] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const fetchFactors = async () => {
        try {
            const data = await mfa.getFactors();
            setFactors(data.all || []);
        } catch (error) {
            console.error("Failed to fetch MFA factors", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (session?.user) {
            fetchFactors();
        }
    }, [session?.user]);

    const handleEnroll = async () => {
        try {
            const data = await mfa.enroll();
            setEnrollmentData(data);
            toast.info("Authenticator setup started. Scan the QR code.");
        } catch (error: any) {
            toast.error(error.message || "Enrollment failed");
        }
    };

    const handleVerify = async () => {
        if (!verificationCode || !enrollmentData) return;
        setIsVerifying(true);
        try {
            await mfa.verify(enrollmentData.id, enrollmentData.totp.challenge_id, verificationCode);
            toast.success("MFA enabled successfully!");
            setEnrollmentData(null);
            setVerificationCode("");
            fetchFactors();
        } catch (error: any) {
            toast.error(error.message || "Verification failed. Check the code.");
        } finally {
            setIsVerifying(false);
        }
    };

    const handleUnenroll = async (factorId: string) => {
        if (!confirm("Are you sure you want to disable MFA? This will reduce your account security.")) return;
        try {
            await mfa.unenroll(factorId);
            toast.success("MFA disabled.");
            fetchFactors();
        } catch (error: any) {
            toast.error(error.message || "Failed to disable MFA");
        }
    };

    if (isLoading) return <div className="p-8 text-center text-muted">Checking security status...</div>;

    const activeFactor = factors.find(f => f.status === 'verified');

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Shield size={20} /></div>
                <div>
                    <h3 className="font-bold text-[#2D2D2D]">Two-Factor Authentication (MFA)</h3>
                    <p className="text-xs text-muted font-medium">Add an extra layer of security to your clinical account.</p>
                </div>
            </div>

            {activeFactor ? (
                <div className="bg-green-50 border border-green-100 p-6 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                            <CheckCircle size={24} />
                        </div>
                        <div>
                            <p className="font-bold text-green-900">MFA is Active</p>
                            <p className="text-xs text-green-700">Protected by {activeFactor.friendly_name || 'Authenticator App'}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => handleUnenroll(activeFactor.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-xl transition-colors"
                        title="Disable MFA"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            ) : !enrollmentData ? (
                <div className="bg-white border border-[#E2D9D0] p-6 rounded-2xl">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="h-24 w-24 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                            <Smartphone size={48} />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <p className="font-bold text-[#2D2D2D] mb-1">Protect Your Account</p>
                            <p className="text-xs text-muted mb-4 leading-relaxed">
                                Use an authenticator app (like Google Authenticator or Microsoft Authenticator)
                                to generate secure codes for logging in.
                            </p>
                            <button
                                onClick={handleEnroll}
                                className="bg-[#2D2D2D] text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-[#404040] transition-colors flex items-center gap-2 mx-auto md:mx-0"
                            >
                                <Key size={16} />
                                Set Up Authenticator
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white border border-[#E2D9D0] p-8 rounded-[32px] shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex flex-col items-center text-center max-w-md mx-auto">
                        <h4 className="font-bold text-[#2D2D2D] text-lg mb-2">Scan QR Code</h4>
                        <p className="text-xs text-muted mb-6">Open your authenticator app and scan this code to link your account.</p>

                        <div className="p-4 bg-white border-2 border-gray-50 rounded-2xl mb-6 shadow-inner">
                            <QRCodeSVG value={enrollmentData.totp.qr_code} size={200} />
                        </div>

                        <div className="w-full space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase text-muted tracking-widest block mb-2">Enter 6-digit code</label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    className="w-full text-center text-2xl font-bold tracking-[0.5em] py-3 border border-[#E2D9D0] rounded-xl focus:ring-2 focus:ring-[#2D2D2D] outline-none"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setEnrollmentData(null)}
                                    className="flex-1 py-3 text-sm font-bold text-muted hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={verificationCode.length !== 6 || isVerifying}
                                    onClick={handleVerify}
                                    className="flex-[2] bg-[#2D2D2D] text-white py-3 rounded-xl text-sm font-bold hover:bg-[#404040] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                >
                                    {isVerifying ? "Verifying..." : "Enable MFA"}
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 flex items-start gap-2 text-left p-3 bg-amber-50 rounded-xl border border-amber-100">
                            <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                            <p className="text-[10px] text-amber-800 leading-normal font-medium">
                                <strong>Safety Hint:</strong> Save your recovery codes. If you lose access to your device, you may be locked out of your account.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
