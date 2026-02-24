"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, Loader2 } from "lucide-react";

export default function AuthPage() {
    const router = useRouter();
    const [view, setView] = useState<"sign_in" | "mfa_challenge">("sign_in");
    const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
    const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);
    const [mfaCode, setMfaCode] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === "SIGNED_IN" && session?.user) {
                // Check if user has AAL1 or AAL2
                const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

                if (error) {
                    console.error("Error fetching AAL", error);
                    return;
                }

                if (data.nextLevel === "aal2" && data.currentLevel !== "aal2") {
                    // User has enrolled in MFA but hasn't verified this session
                    try {
                        setIsLoading(true);
                        const { data: factors } = await supabase.auth.mfa.listFactors();
                        const totpFactor = factors?.all.find(f => f.factor_type === 'totp' && f.status === 'verified');

                        if (totpFactor) {
                            const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: totpFactor.id });
                            if (challengeError) throw challengeError;

                            setMfaFactorId(totpFactor.id);
                            setMfaChallengeId(challenge.id);
                            setView("mfa_challenge");
                        }
                    } catch (e: any) {
                        setError(e.message || "Failed to initialize MFA challenge");
                    } finally {
                        setIsLoading(false);
                    }
                } else {
                    // Fully authenticated
                    router.push("/en/dashboard");
                }
            }
        });

        return () => subscription.unsubscribe();
    }, [router]);

    const handleVerifyMfa = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!mfaFactorId || !mfaChallengeId || mfaCode.length !== 6) {
            setError("Invalid verification code");
            return;
        }

        try {
            setIsLoading(true);
            const { data, error } = await supabase.auth.mfa.verify({
                factorId: mfaFactorId,
                challengeId: mfaChallengeId,
                code: mfaCode
            });

            if (error) throw error;

            // Success, router will be pushed by the onAuthStateChange listener 
            // once the session upgrades to aal2, but we can also push directly:
            router.push("/en/dashboard");
        } catch (e: any) {
            setError(e.message || "Verification failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen grid lg:grid-cols-2 bg-[#FDFCFB]">
            <div className="flex flex-col justify-center p-12 lg:p-24 max-w-xl mx-auto w-full">
                <div className="mb-10">
                    <div className="h-12 w-12 rounded-2xl bg-charcoal text-white flex items-center justify-center font-serif font-black text-2xl mb-6">
                        K
                    </div>
                    <h1 className="text-3xl font-serif font-black text-charcoal mb-2">Kognith Authentication</h1>
                    <p className="text-[#8A7A6A] font-medium text-sm">Secure hospital staff portal.</p>
                </div>

                {view === "sign_in" ? (
                    <div className="bg-white rounded-[32px] p-8 border border-[#E2D9D0] shadow-sm">
                        <Auth
                            supabaseClient={supabase}
                            appearance={{
                                theme: ThemeSupa,
                                variables: {
                                    default: {
                                        colors: {
                                            brand: '#2D2D2D',
                                            brandAccent: '#1a1a1a',
                                        },
                                        radii: {
                                            borderRadiusButton: '12px',
                                            buttonBorderRadius: '12px',
                                            inputBorderRadius: '12px',
                                        }
                                    }
                                }
                            }}
                            providers={[]}
                            theme="light"
                        />
                    </div>
                ) : (
                    <div className="bg-white rounded-[32px] p-8 border border-[#E2D9D0] shadow-sm animate-in fade-in slide-in-from-bottom-4">
                        <div className="flex flex-col items-center text-center">
                            <div className="h-16 w-16 mb-4 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
                                <ShieldCheck size={32} />
                            </div>
                            <h2 className="text-xl font-bold text-charcoal mb-2">Two-Factor Authentication</h2>
                            <p className="text-sm text-[#8A7A6A] mb-8">Enter the 6-digit code from your authenticator app to continue.</p>

                            {error && (
                                <div className="w-full bg-red-50 text-red-600 text-xs font-bold p-3 rounded-lg mb-6">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleVerifyMfa} className="w-full space-y-4">
                                <div>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        placeholder="000000"
                                        className="w-full text-center text-3xl font-bold tracking-[0.5em] py-4 border border-[#E2D9D0] rounded-xl focus:ring-2 focus:ring-[#2D2D2D] outline-none"
                                        value={mfaCode}
                                        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={mfaCode.length !== 6 || isLoading}
                                    className="w-full bg-[#2D2D2D] text-white py-4 rounded-xl font-bold hover:bg-[#1a1a1a] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify Code"}
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        await supabase.auth.signOut();
                                        setView("sign_in");
                                    }}
                                    className="w-full py-4 text-sm font-bold text-[#8A7A6A] hover:text-charcoal transition-colors"
                                >
                                    Cancel & Sign Out
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            <div className="hidden lg:block bg-charcoal p-8 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(#FFCDA2 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
                <div className="relative h-full flex flex-col justify-end p-12">
                    <h2 className="text-4xl font-serif font-black text-white mb-6">Secure. Seamless. Specialized.</h2>
                    <p className="text-[#FFCDA2] text-xl font-medium max-w-md">Kognith HMS uses enterprise-grade encryption and strict access controls to protect patient data.</p>
                </div>
            </div>
        </main>
    );
}
