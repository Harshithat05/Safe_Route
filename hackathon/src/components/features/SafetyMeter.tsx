import { cn } from "@/lib/utils";
import React from "react";

interface SafetyMeterProps {
    score: number;
    label?: string;
    size?: "xs" | "sm" | "md" | "lg";
    className?: string;
}

export function SafetyMeter({ score, label, size = "md", className }: SafetyMeterProps) {
    const getColor = (s: number) => {
        if (s >= 80) return "text-emerald-400 stroke-emerald-500";
        if (s >= 50) return "text-amber-400 stroke-amber-500";
        return "text-red-400 stroke-red-500";
    };

    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const sizeClasses = {
        xs: "w-12 h-12 text-[10px]",
        sm: "w-24 h-24 text-xl",
        md: "w-32 h-32 text-2xl",
        lg: "w-48 h-48 text-4xl",
    };

    return (
        <div className={cn("flex flex-col items-center justify-center", className)}>
            <div className={cn("relative flex items-center justify-center font-bold", sizeClasses[size], getColor(score))}>
                {/* Background Circle */}
                <svg className="absolute w-full h-full transform -rotate-90">
                    <circle
                        cx="50%"
                        cy="50%"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-700 opacity-20"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="50%"
                        cy="50%"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-in-out"
                    />
                </svg>
                <span>{score}%</span>
            </div>
            {label && <p className="mt-2 text-slate-400 text-sm font-medium">{label}</p>}
        </div>
    );
}
