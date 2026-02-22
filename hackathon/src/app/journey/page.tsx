"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { SafetyMeter } from "@/components/features/SafetyMeter";
import { Modal } from "@/components/ui/modal";
import { PinModal } from "@/components/features/PinModal";
import RouteMap from "@/components/RouteMap";
import { ShieldCheck, Phone, MapPin, AlertTriangle, CheckCircle, Navigation, ShieldAlert, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { checkDeviation } from "@/utils/deviation";
import { reportDeviation, confirmSafety, emergencyEscalation, triggerEmergency } from "@/lib/api";
import { simulateSmsAlerts } from "@/utils/emergency";

export default function JourneyPage() {
    const router = useRouter();
    const {
        user,
        journey,
        endJourney,
        updateJourneyStatus,
        updateProgress,
        setConfidenceScore,
        setEmergencyTriggered,
        updateLocation,
        setDeviated
    } = useAppStore();

    const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
    const [isEndPinModalOpen, setIsEndPinModalOpen] = useState(false);
    const [pinError, setPinError] = useState<string | undefined>();
    const [attempts, setAttempts] = useState(0);
    const [countdown, setCountdown] = useState(60);
    const [timer, setTimer] = useState(0);

    // Simulation refs
    const countdownInterval = useRef<NodeJS.Timeout | null>(null);
    const simulationInterval = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!journey.isActive || !journey.activeRoute) {
            router.push("/dashboard");
        }
    }, [journey.isActive, journey.activeRoute, router]);

    // Live Movement Simulation
    useEffect(() => {
        if (!journey.isActive || !journey.activeRoute || journey.emergencyTriggered) return;

        simulationInterval.current = setInterval(() => {
            setTimer(prev => prev + 1);
        }, 1000);

        return () => {
            if (simulationInterval.current) clearInterval(simulationInterval.current);
        };
    }, [journey.isActive, journey.activeRoute, journey.emergencyTriggered]);

    useEffect(() => {
        if (!journey.isActive || !journey.activeRoute || journey.emergencyTriggered) return;

        const coords = journey.activeRoute.coordinates;
        // Each step moves 1 coord per second, but let's scale it
        const currentIndex = Math.min(timer, coords.length - 1);
        let currentPos = coords[currentIndex];

        // FORCED DEVIATION: After 10 seconds, push the marker away
        if (timer >= 10 && timer < 25) {
            currentPos = [currentPos[0] + 0.008, currentPos[1] + 0.008]; // ~1km away
        }

        updateLocation(currentPos);
        updateProgress(Math.round((currentIndex / (coords.length - 1)) * 100));

        // DEVIAITON DETECTION
        const { isDeviated, minDistance } = checkDeviation(currentPos, coords, 0.5);

        if (isDeviated && !journey.isDeviated) {
            setDeviated(true);
            updateJourneyStatus("deviation");
            setConfidenceScore(40);

            // Notify backend about deviation (starts 60s safety check timer)
            reportDeviation(user.id, currentPos);

            // Auto-trigger safety check modal if not already open
            if (!isAlertModalOpen) {
                setIsAlertModalOpen(true);
                startCountdown();
            }
        } else if (!isDeviated && journey.isDeviated) {
            setDeviated(false);
            updateJourneyStatus("monitoring");
            setConfidenceScore(100);

            // Notify backend that user is back on track
            confirmSafety(user.id);
        }
    }, [timer, journey.isActive, journey.activeRoute, journey.emergencyTriggered, journey.isDeviated, updateLocation, updateProgress, setDeviated, updateJourneyStatus, setConfidenceScore, isAlertModalOpen]);

    const startCountdown = () => {
        setCountdown(60);
        if (countdownInterval.current) clearInterval(countdownInterval.current);

        countdownInterval.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 0) {
                    if (countdownInterval.current) clearInterval(countdownInterval.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    // Handle timeout escalation
    useEffect(() => {
        if (isAlertModalOpen && countdown === 0 && !journey.emergencyTriggered) {
            handleEscalation();
        }
    }, [countdown, isAlertModalOpen, journey.emergencyTriggered]);

    const handlePinStopSuccess = (enteredPin: string) => {
        if (enteredPin === journey.safetyPin) {
            endJourney();
            router.push("/dashboard");
        } else {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);

            if (newAttempts >= 2) {
                console.log("🚨 COVERT EMERGENCY: Incorrect PIN entered multiple times.");
                handleEscalation();
            } else {
                setPinError("Incorrect PIN. Please try again.");
            }
        }
    };

    const handleNeedHelp = async () => {
        const { currentLocation } = journey;
        const contacts = user.contacts || [];

        console.log("🚀 Initializing Enhanced Emergency Logic...");

        if (currentLocation) {
            // 1. Simulate SMS sending
            await simulateSmsAlerts(contacts, currentLocation[0], currentLocation[1]);

            // 2. Notify backend using the new specifically requested endpoint
            await triggerEmergency(user.id, currentLocation);
        } else {
            console.warn("Location not available for emergency broadcast.");
        }

        // 3. Activate the existing Emergency Activated screen
        handleEscalation();
    };

    const handleSOS = () => {
        handleNeedHelp();
    };

    const handleEndJourneyAttempt = () => {
        setIsEndPinModalOpen(true);
    };

    const handleEscalation = () => {
        setIsAlertModalOpen(false);
        setIsEndPinModalOpen(false);
        setEmergencyTriggered(true);
        updateJourneyStatus("emergency");
        setConfidenceScore(10);

        console.log("🚨 EMERGENCY ALERT TRIGGERED");
        console.log(`📍 BROADCAST: Emergency SOS at ${journey.currentLocation}`);

        // Notify backend of manual escalation
        if (journey.currentLocation) {
            emergencyEscalation(user.id, journey.currentLocation);
        }

        if (countdownInterval.current) clearInterval(countdownInterval.current);
        if (simulationInterval.current) clearInterval(simulationInterval.current);
    };

    const handleImSafe = () => {
        setIsAlertModalOpen(false);
        confirmSafety(user.id);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
    };

    if (!journey.isActive || !journey.activeRoute) return null;

    if (journey.emergencyTriggered) {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-red-950/30 animate-pulse relative overflow-hidden">
                <div className="absolute inset-0 bg-red-600/10 z-0" />
                <div className="z-10 text-center space-y-8 max-w-md w-full">
                    <div className="mx-auto w-24 h-24 bg-red-600 rounded-full flex items-center justify-center animate-ping">
                        <AlertTriangle className="text-white" size={48} />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-3xl font-bold text-white uppercase tracking-tighter">Emergency Activated</h1>
                        <p className="text-red-200">Simulated alerts have been sent to your guardians.</p>
                    </div>

                    <GlassCard className="space-y-4 border-red-500/50 bg-red-900/20 text-left">
                        <div className="flex items-center gap-3 text-red-100 font-medium">
                            <ShieldAlert className="text-red-400" size={20} />
                            <span>SOS Broadcast Active</span>
                        </div>
                        <div className="text-xs text-red-300 space-y-1">
                            <p>• Guardian notified via SMS</p>
                            <p>• Live location tracking shared</p>
                            <p>• Support desk alerted</p>
                        </div>
                    </GlassCard>

                    <Button variant="outline" className="w-full border-red-400 text-red-400 hover:bg-red-900/50" onClick={endJourney}>
                        Deactivate & Return Home
                    </Button>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen p-4 md:p-8 flex flex-col relative overflow-hidden">
            {/* Deviation Alert Header */}
            <AnimatePresence>
                {journey.isDeviated && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white p-3 text-center flex items-center justify-center gap-2 font-bold shadow-lg"
                    >
                        <AlertCircle size={20} />
                        ⚠️ You are deviating from the safe route!
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex justify-between items-center mb-8 bg-black/20 p-4 rounded-xl backdrop-blur-md sticky top-0 z-10 border border-white/5">
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${journey.isDeviated ? 'bg-red-500' : 'bg-emerald-500'}`} />
                    <span className={`text-sm font-medium tracking-wider ${journey.isDeviated ? 'text-red-400' : 'text-emerald-400'}`}>
                        {journey.isDeviated ? 'DEVIATION DETECTED' : 'JOURNEY ACTIVE'}
                    </span>
                </div>
                <div className="flex gap-2">
                    <Button variant="danger" size="sm" className="bg-red-600 text-white border-none shadow-lg shadow-red-900/20" onClick={handleSOS}>SOS</Button>
                    <Button variant="ghost" size="sm" className="text-slate-300" onClick={handleEndJourneyAttempt}>Stop Journey</Button>
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center max-w-lg mx-auto w-full gap-8">
                {/* Map Integration */}
                <div className="w-full">
                    <RouteMap
                        routes={[journey.activeRoute]}
                        selectedRouteId={Number(journey.activeRouteId)}
                        currentPosition={journey.currentLocation}
                        isDeviated={journey.isDeviated}
                    />
                </div>

                {/* Status Card */}
                <GlassCard className="w-full space-y-4">
                    <div className="flex justify-between items-center text-sm text-slate-400">
                        <span>Current Safety Status</span>
                        <div className="flex items-center gap-2">
                            <SafetyMeter score={journey.confidenceScore} label="" size="xs" />
                            <span className={journey.isDeviated ? 'text-red-400' : 'text-emerald-400'}>
                                {journey.isDeviated ? 'At Risk' : 'Safe'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-1000 ${journey.isDeviated ? 'bg-red-500' : 'bg-emerald-500'}`}
                                style={{ width: `${journey.progress}%` }}
                            />
                        </div>
                        <span className="text-xs text-white font-mono">{journey.progress}%</span>
                    </div>
                </GlassCard>
            </div>

            {/* PIN Verification Modal */}
            <PinModal
                isOpen={isEndPinModalOpen}
                onClose={() => setIsEndPinModalOpen(false)}
                onSuccess={handlePinStopSuccess}
                title="Enter Safety PIN"
                description="Please enter your 4-digit PIN to safely end this journey."
                mode="verify"
                error={pinError}
            />

            {/* Safety Check Modal */}
            <Modal
                isOpen={isAlertModalOpen}
                onClose={() => { }}
                title="Safety Check"
            >
                <div className="text-center space-y-6">
                    <div className="mx-auto w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                        <AlertCircle size={32} />
                    </div>
                    <div>
                        <p className="text-white text-lg font-semibold">Deviation Detected!</p>
                        <p className="text-slate-400 text-sm mt-1">We noticed you moved away from your selected safe route. Are you okay?</p>
                    </div>

                    <div className="text-4xl font-mono font-bold text-red-500 animate-pulse">
                        00:{countdown < 10 ? `0${countdown}` : countdown}
                    </div>

                    <div className="flex gap-3">
                        <Button className="flex-1 bg-emerald-600 hover:bg-emerald-500" onClick={handleImSafe}>I'm Safe</Button>
                        <Button variant="danger" className="flex-1" onClick={handleNeedHelp}>Need Help</Button>
                    </div>
                </div>
            </Modal>
        </main>
    );
}
