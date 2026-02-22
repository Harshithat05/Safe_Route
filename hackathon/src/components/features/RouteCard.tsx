import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Shield, Clock, MapPin, AlertTriangle, Zap, Users, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RouteOption {
    id: string;
    name: string;
    type: "safest" | "fastest" | "well-lit" | "crowded" | "low-risk" | "shortest";
    distance: string;
    duration: string;
    riskScore: number; // 0-100
    riskLevel: "Low" | "Medium" | "High";
    riskColor: string;
    riskReasons: string[];
}

interface RouteCardProps {
    route: RouteOption;
    onStart: (routeId: string) => void;
    isRecommended?: boolean;
}

export function RouteCard({ route, onStart, isRecommended }: RouteCardProps) {
    const riskLabel = route.riskLevel + " Risk";
    const riskColor = route.riskColor;

    const getRiskStyles = (level: string) => {
        switch (level) {
            case "Low": return { bg: "bg-emerald-500/20", border: "border-emerald-500/30" };
            case "Medium": return { bg: "bg-amber-500/20", border: "border-amber-500/30" };
            case "High": return { bg: "bg-red-500/20", border: "border-red-500/30" };
            default: return { bg: "bg-slate-500/20", border: "border-slate-500/30" };
        }
    };

    const riskStyles = getRiskStyles(route.riskLevel);

    const getRouteIcon = (type: RouteOption["type"]) => {
        switch (type) {
            case "safest": return <Shield className="text-emerald-400" />;
            case "fastest": return <Zap className="text-blue-400" />;
            case "well-lit": return <Lightbulb className="text-yellow-400" />;
            case "crowded": return <Users className="text-purple-400" />;
            default: return <MapPin className="text-slate-400" />;
        }
    };

    return (
        <GlassCard className={cn(
            "relative transition-all hover:scale-[1.02]",
            isRecommended ? "border-emerald-500/50 shadow-emerald-900/20" : ""
        )}>
            {isRecommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-emerald-600 rounded-full text-xs font-bold text-white shadow-lg">
                    Reasonable Recommendation
                </div>
            )}

            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/10">
                        {getRouteIcon(route.type)}
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-white">{route.name}</h3>
                        <p className="text-sm text-slate-400 capitalize">{route.type.replace("-", " ")} Route</p>
                    </div>
                </div>
                <div className={cn("px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1", riskStyles.bg, riskStyles.border, riskColor)}>
                    <AlertTriangle size={12} />
                    {riskLabel} ({route.riskScore}%)
                </div>
            </div>

            {route.riskReasons && route.riskReasons.length > 0 && (
                <div className="mb-4 space-y-1">
                    {route.riskReasons.map((reason: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-400">
                            <div className={cn("w-1 h-1 rounded-full", riskColor.replace('text-', 'bg-'))} />
                            <span>{reason}</span>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2 text-slate-300">
                    <Clock size={16} className="text-blue-400" />
                    <span>{route.duration}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                    <MapPin size={16} className="text-purple-400" />
                    <span>{route.distance}</span>
                </div>
            </div>

            <Button
                className={cn("w-full", isRecommended ? "bg-emerald-600 hover:bg-emerald-500" : "")}
                onClick={() => onStart(route.id)}
            >
                Start Journey
            </Button>
        </GlassCard>
    );
}
