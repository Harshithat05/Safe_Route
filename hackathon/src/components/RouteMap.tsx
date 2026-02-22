"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { Route } from "@/lib/types";

// Types for components we'll import dynamically
import type { MapImplementationProps } from "./MapImplementation";

// Define props outside for easier sharing
interface RouteMapProps {
    routes: Route[];
    selectedRouteId: number | null;
    currentPosition?: [number, number] | null;
    isDeviated?: boolean;
}

// Dynamically import the Map implementation to avoid SSR issues with Leaflet
const MapContent = dynamic<any>(
    () => import("./MapImplementation"),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-[450px] bg-slate-800/50 rounded-2xl border border-white/10 flex items-center justify-center">
                <div className="text-slate-400 flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p>Loading Map...</p>
                </div>
            </div>
        )
    }
);

export default function RouteMap(props: RouteMapProps) {
    return <MapContent {...props} />;
}