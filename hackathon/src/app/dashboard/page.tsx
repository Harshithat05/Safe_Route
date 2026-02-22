"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { RouteCard } from "@/components/features/RouteCard";
import { Modal } from "@/components/ui/modal";
import { PinModal } from "@/components/features/PinModal";
import { Search, ShieldCheck, MapPin, Navigation, AlertCircle } from "lucide-react";
import { geocodeAddress, fetchRoutes, searchAddress, logJourneyStart } from "@/lib/api";
import { Route, Location } from "@/lib/types";
import RouteMap from "@/components/RouteMap";

export default function DashboardPage() {
    const router = useRouter();
    const { user, startJourney } = useAppStore();

    const [fromLocation, setFromLocation] = useState("");
    const [toLocation, setToLocation] = useState("");
    const [fromSuggestions, setFromSuggestions] = useState<Location[]>([]);
    const [toSuggestions, setToSuggestions] = useState<Location[]>([]);
    const [showFromSuggestions, setShowFromSuggestions] = useState(false);
    const [showToSuggestions, setShowToSuggestions] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);
    const [isGuardianModalOpen, setIsGuardianModalOpen] = useState(false);
    const [isPinModalOpen, setIsPinModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // ... existing handlers ...

    const handleStartRequest = (routeId: string | number) => {
        setSelectedRouteId(Number(routeId));
        setIsGuardianModalOpen(true);
    };

    const confirmGuardianMode = () => {
        setIsGuardianModalOpen(false);
        setIsPinModalOpen(true);
    };

    const handlePinSuccess = async (pin: string) => {
        if (selectedRouteId !== null) {
            const selectedRoute = routes.find(r => r.id === selectedRouteId);
            if (selectedRoute) {
                // Log to backend (async fire-and-forget for hackathon app but we'll await for safety)
                await logJourneyStart({
                    userId: user.id,
                    routeId: String(selectedRoute.id),
                    riskScore: selectedRoute.riskScore,
                    emergencyContacts: user.contacts.map(c => c.phone)
                });

                startJourney(selectedRoute, pin);
                setIsPinModalOpen(false);
                router.push("/journey");
            }
        }
    };

    // ... rest of the component ...

    const handleSearchFrom = async (query: string) => {
        setFromLocation(query);
        if (query.length >= 3) {
            const results = await searchAddress(query);
            setFromSuggestions(results);
            setShowFromSuggestions(true);
        } else {
            setFromSuggestions([]);
            setShowFromSuggestions(false);
        }
    };

    const handleSearchTo = async (query: string) => {
        setToLocation(query);
        if (query.length >= 3) {
            const results = await searchAddress(query);
            setToSuggestions(results);
            setShowToSuggestions(true);
        } else {
            setToSuggestions([]);
            setShowToSuggestions(false);
        }
    };

    const selectFromSuggestion = (suggestion: Location) => {
        setFromLocation(suggestion.display_name);
        setShowFromSuggestions(false);
    };

    const selectToSuggestion = (suggestion: Location) => {
        setToLocation(suggestion.display_name);
        setShowToSuggestions(false);
    };

    // API-based Route Generator
    const handleFindRoutes = async () => {
        if (!fromLocation || !toLocation) return;

        setIsSearching(true);
        setError(null);
        setRoutes([]);
        setSelectedRouteId(null);

        try {
            // 1. Geocode both addresses
            const startLoc = await geocodeAddress(fromLocation);
            const endLoc = await geocodeAddress(toLocation);

            if (!startLoc || !endLoc) {
                setError("Could not find one or both locations. Please try a more specific address.");
                setIsSearching(false);
                return;
            }

            // 2. Fetch routes
            const fetchedRoutes = await fetchRoutes(
                [startLoc.lat, startLoc.lon],
                [endLoc.lat, endLoc.lon]
            );

            if (fetchedRoutes.length === 0) {
                setError("No routes found between these locations.");
            } else {
                setRoutes(fetchedRoutes);
            }
        } catch (err) {
            console.error(err);
            setError("An error occurred while fetching routes. Please try again.");
        } finally {
            setIsSearching(false);
        }
    };


    return (
        <main className="min-h-screen p-4 md:p-8 pb-24 relative overflow-y-auto">
            {/* Header */}
            <header className="flex justify-between items-center mb-8 max-w-5xl mx-auto w-full">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="text-blue-400" size={32} />
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                        SafeRoute
                    </h1>
                </div>
            </header>

            <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">

                {/* Search Section */}
                <GlassCard className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
                            <Input
                                className="pl-10"
                                placeholder="From Location (e.g. Home)"
                                value={fromLocation}
                                onChange={(e) => handleSearchFrom(e.target.value)}
                                onFocus={() => fromSuggestions.length > 0 && setShowFromSuggestions(true)}
                            />
                            {showFromSuggestions && fromSuggestions.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-slate-900 border border-white/10 rounded-lg shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                                    {fromSuggestions.map((suggestion, index) => (
                                        <button
                                            key={index}
                                            className="w-full text-left p-3 text-sm text-slate-300 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors"
                                            onClick={() => selectFromSuggestion(suggestion)}
                                        >
                                            {suggestion.display_name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <Navigation className="absolute left-3 top-3 text-slate-400" size={18} />
                            <Input
                                className="pl-10"
                                placeholder="To Location (e.g. Office)"
                                value={toLocation}
                                onChange={(e) => handleSearchTo(e.target.value)}
                                onFocus={() => toSuggestions.length > 0 && setShowToSuggestions(true)}
                            />
                            {showToSuggestions && toSuggestions.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-slate-900 border border-white/10 rounded-lg shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                                    {toSuggestions.map((suggestion, index) => (
                                        <button
                                            key={index}
                                            className="w-full text-left p-3 text-sm text-slate-300 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors"
                                            onClick={() => selectToSuggestion(suggestion)}
                                        >
                                            {suggestion.display_name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <Button
                        className="w-full md:w-auto md:ml-auto block"
                        onClick={handleFindRoutes}
                        isLoading={isSearching}
                        disabled={!fromLocation || !toLocation}
                    >
                        Find Safe Routes
                    </Button>
                </GlassCard>
                {/* Error Message */}
                {error && (
                    <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                        <AlertCircle size={20} />
                        <p>{error}</p>
                    </div>
                )}

                {/* Map Section */}
                {routes.length > 0 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-white">Route Visualization</h2>
                            <p className="text-sm text-slate-400">Highlighting safest route in red</p>
                        </div>
                        <RouteMap routes={routes} selectedRouteId={selectedRouteId} />
                    </div>
                )}

                {/* Results Section */}
                {routes.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
                        {routes.map((route) => (
                            <RouteCard
                                key={route.id}
                                route={{
                                    ...route,
                                    id: String(route.id),
                                    name: route.id === 0 ? "Alternative A" : route.id === 1 ? "Alternative B" : "Alternative C",
                                    type: route.id === 0 ? "safest" : route.id === 1 ? "fastest" : "well-lit"
                                }}
                                isRecommended={route.id === 0}
                                onStart={handleStartRequest}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Guardian Mode Modal */}
            <Modal
                isOpen={isGuardianModalOpen}
                onClose={() => setIsGuardianModalOpen(false)}
                title="Enable Guardian Mode?"
            >
                <div className="space-y-4">
                    <p className="text-slate-300">
                        Guardian Mode will actively monitor your location and automatically alert your emergency contacts if you deviate from the safe route or stop unexpectedly.
                    </p>

                    <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="text-blue-400 shrink-0 mt-1" size={20} />
                            <div>
                                <h4 className="font-semibold text-blue-200">Active Monitoring</h4>
                                <p className="text-sm text-blue-300/80">
                                    Your location is shared securely with verified contacts only during this journey.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            variant="ghost"
                            className="flex-1"
                            onClick={() => setIsGuardianModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500"
                            onClick={confirmGuardianMode}
                        >
                            Start Journey
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* PIN Setup Modal */}
            <PinModal
                isOpen={isPinModalOpen}
                onClose={() => setIsPinModalOpen(false)}
                onSuccess={handlePinSuccess}
                title="🔐 Set Your Safety PIN"
                description="This 4-digit PIN will be required to end your journey safely. If an incorrect PIN is entered later, an emergency alert will be triggered."
                mode="setup"
            />
        </main>
    );
}
