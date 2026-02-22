"use client";

import { MapContainer, TileLayer, Polyline, Popup, Marker, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import { Route } from "@/lib/types";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";


export interface MapImplementationProps {
    routes: Route[];
    selectedRouteId: number | null;
    currentPosition?: [number, number] | null;
    isDeviated?: boolean;
}

function AutoZoom({ routes, currentPosition }: { routes: Route[]; currentPosition?: [number, number] | null }) {
    const map = useMap();

    useEffect(() => {
        if (!map || routes.length === 0) return;

        const bounds = L.latLngBounds([]);
        routes.forEach(route => {
            route.coordinates.forEach(coord => bounds.extend(coord));
        });

        if (currentPosition) {
            bounds.extend(currentPosition);
        }

        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [map, routes, currentPosition]);

    return null;
}

const MapImplementation = ({ routes, selectedRouteId, currentPosition, isDeviated }: MapImplementationProps) => {
    useEffect(() => {
        // Fix Leaflet icons
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
            iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
            shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
        });
    }, []);

    const firstRoute = routes?.[0];

    // Safety check: Don't render if no route data is available
    if (!firstRoute || !firstRoute.coordinates || firstRoute.coordinates.length === 0) {
        return (
            <div className="w-full h-[450px] bg-slate-800/50 rounded-2xl border border-white/10 flex items-center justify-center">
                <p className="text-slate-400">Map data unavailable</p>
            </div>
        );
    }

    const center = currentPosition || firstRoute.coordinates[0];

    return (
        <div className="w-full h-[450px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative z-0">
            <MapContainer
                center={center}
                zoom={13}
                scrollWheelZoom={true}
                style={{ height: "450px", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <AutoZoom routes={routes} currentPosition={currentPosition} />

                {routes.map((route) => {
                    const getRouteColor = () => {
                        if (isDeviated) return "#ef4444";
                        if (route.id === selectedRouteId) return "#ef4444";

                        switch (route.riskLevel) {
                            case "Low": return "#10b981";
                            case "Medium": return "#f59e0b";
                            case "High": return "#ef4444";
                            default: return "#3b82f6";
                        }
                    };

                    return (
                        <Polyline
                            key={route.id}
                            positions={route.coordinates}
                            pathOptions={{
                                color: getRouteColor(),
                                weight: route.id === selectedRouteId ? 6 : 3,
                                opacity: route.id === selectedRouteId ? 1 : 0.6,
                            }}
                        >
                            <Popup>
                                <div className="text-slate-900 font-semibold">
                                    {route.riskLevel} Risk Route ({route.riskScore}%)
                                </div>
                            </Popup>
                        </Polyline>
                    );
                })}

                {currentPosition && (
                    <CircleMarker
                        center={currentPosition}
                        radius={8}
                        pathOptions={{
                            fillColor: "#3b82f6",
                            fillOpacity: 1,
                            color: "white",
                            weight: 2
                        }}
                    >
                        <Popup>Your Current Location</Popup>
                    </CircleMarker>
                )}

                <Marker position={firstRoute.coordinates[0]}>
                    <Popup>Start Location</Popup>
                </Marker>

                <Marker position={firstRoute.coordinates[firstRoute.coordinates.length - 1]}>
                    <Popup>Destination</Popup>
                </Marker>
            </MapContainer>
        </div>
    );
};

export default MapImplementation;
