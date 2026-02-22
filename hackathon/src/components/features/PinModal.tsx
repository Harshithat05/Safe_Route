"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, ShieldAlert, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (pin: string) => void;
    title: string;
    description?: string;
    mode: "setup" | "verify";
    error?: string;
}

export function PinModal({
    isOpen,
    onClose,
    onSuccess,
    title,
    description,
    mode,
    error: externalError,
}: PinModalProps) {
    const [pin, setPin] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setPin("");
            setError(null);
        }
    }, [isOpen]);

    useEffect(() => {
        if (externalError) {
            setError(externalError);
        }
    }, [externalError]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (pin.length !== 4 || !/^\d+$/.test(pin)) {
            setError("PIN must be exactly 4 digits.");
            return;
        }

        onSuccess(pin);
        setError(null);
    };

    const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, "").slice(0, 4);
        setPin(val);
        setError(null);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            className={cn(mode === "verify" ? "border-amber-500/30" : "border-blue-500/30")}
        >
            <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className={cn(
                        "w-16 h-16 rounded-full flex items-center justify-center mb-2",
                        mode === "verify" ? "bg-amber-500/20 text-amber-500" : "bg-blue-500/20 text-blue-500"
                    )}>
                        {mode === "verify" ? <ShieldAlert size={32} /> : <Lock size={32} />}
                    </div>
                    {description && <p className="text-slate-400 text-sm">{description}</p>}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex flex-col items-center">
                        <input
                            type="password"
                            inputMode="numeric"
                            autoFocus
                            value={pin}
                            onChange={handlePinChange}
                            maxLength={4}
                            className="w-48 h-16 text-center text-4xl tracking-widest font-mono bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            placeholder="****"
                        />
                        {error && (
                            <p className="text-red-400 text-xs mt-3 flex items-center gap-1">
                                <ShieldAlert size={12} />
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            className="flex-1"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className={cn(
                                "flex-1",
                                mode === "verify" ? "bg-amber-600 hover:bg-amber-500" : "bg-blue-600 hover:bg-blue-500"
                            )}
                            disabled={pin.length !== 4}
                        >
                            {mode === "verify" ? "Verify PIN" : "Set PIN"}
                        </Button>
                    </div>
                </form>

                {mode === "setup" && (
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2">
                        <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={14} />
                        <p className="text-[10px] text-emerald-300/80">
                            Your PIN is stored locally and will be required to stop the journey safely.
                        </p>
                    </div>
                )}
            </div>
        </Modal>
    );
}
