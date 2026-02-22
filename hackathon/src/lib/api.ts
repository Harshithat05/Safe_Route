import { Location, Route } from "./types";
import { calculateRisk, getRiskLevel } from "../utils/calculateRisk";
import { loadCrimeData, CrimePoint } from "../utils/loadCrimeData";

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";
const ORS_BASE_URL = "https://api.openrouteservice.org/v2/directions/driving-car";

// Cache for crime data
let cachedCrimeData: CrimePoint[] | null = null;

async function getCrimeData(): Promise<CrimePoint[]> {
    if (cachedCrimeData) return cachedCrimeData;
    cachedCrimeData = await loadCrimeData();
    return cachedCrimeData;
}

const MOCK_LOCATIONS: Location[] = [
    { lat: 12.9716, lon: 77.5946, display_name: "Majestic, Bangalore" },
    { lat: 12.9784, lon: 77.6408, display_name: "Indiranagar, Bangalore" },
    { lat: 12.9279, lon: 77.6271, display_name: "Koramangala, Bangalore" },
    { lat: 12.9141, lon: 77.6411, display_name: "HSR Layout, Bangalore" },
    { lat: 13.0285, lon: 77.5891, display_name: "Hebbal, Bangalore" },
    { lat: 12.9592, lon: 77.5731, display_name: "Chamarajpet, Bangalore" },
    { lat: 12.9915, lon: 77.5938, display_name: "Cunningham Road, Bangalore" },
];

export async function geocodeAddress(address: string): Promise<Location | null> {
    try {
        const response = await fetch(
            `${NOMINATIM_BASE_URL}?q=${encodeURIComponent(address)}&format=json&limit=1`,
            {
                headers: { "User-Agent": "SafeRoute-Hackathon-App" },
                signal: AbortSignal.timeout(5000) // 5s timeout
            }
        );
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon),
                display_name: data[0].display_name,
            };
        }
    } catch (error) {
        console.warn("Geocoding failed, using fallback:", error);
    }

    // Fallback: search in mock locations or return first
    const found = MOCK_LOCATIONS.find(loc =>
        loc.display_name.toLowerCase().includes(address.toLowerCase())
    );
    return found || MOCK_LOCATIONS[0];
}

export async function searchAddress(query: string): Promise<Location[]> {
    if (!query || query.length < 3) return [];

    try {
        const response = await fetch(
            `${NOMINATIM_BASE_URL}?q=${encodeURIComponent(query)}&format=json&limit=5`,
            {
                headers: { "User-Agent": "SafeRoute-Hackathon-App" },
                signal: AbortSignal.timeout(5000)
            }
        );
        const data = await response.json();
        return data.map((item: any) => ({
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            display_name: item.display_name,
        }));
    } catch (error) {
        console.warn("Search failed, using fallback:", error);
        return MOCK_LOCATIONS.filter(loc =>
            loc.display_name.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
    }
}

// OpenRouteService API Key - Ideally this should be in an env variable
// For the hackathon, we can use a placeholder or ask the user to provide one.
// THE USER MENTIONED NO PAID APIs, ORS has a free tier.
const ORS_API_KEY = process.env.NEXT_PUBLIC_ORS_API_KEY || "";

export async function fetchRoutes(
    start: [number, number],
    end: [number, number]
): Promise<Route[]> {
    const crimePoints = await getCrimeData();

    if (!ORS_API_KEY) {
        console.warn("⚠️ OpenRouteService API key missing. Using simulated road geometry for demo.");
        return generateRoadMock(start, end, crimePoints);
    }

    try {
        const response = await fetch(ORS_BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: ORS_API_KEY,
            },
            body: JSON.stringify({
                coordinates: [
                    [start[1], start[0]], // longitude, latitude
                    [end[1], end[0]],
                ],
                alternative_routes: {
                    share_factor: 0.6,
                    target_count: 3,
                },
                geometry: true,
                instructions: false,
                preference: "recommended",
                units: "km"
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("ORS API Error:", errorData);
            // Fallback to mock if API fails (quota reached, etc)
            return generateRoadMock(start, end, crimePoints);
        }

        const data = await response.json();

        if (!data.routes || data.routes.length === 0) {
            return generateRoadMock(start, end, crimePoints);
        }

        return data.routes.map((r: any, index: number) => {
            const coordinates = r.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]) as [number, number][];
            const riskData = calculateRisk(coordinates, crimePoints);
            const riskInfo = getRiskLevel(riskData.score);

            return {
                id: index,
                coordinates,
                distance: `${(r.summary.distance).toFixed(1)} km`,
                duration: `${Math.ceil(r.summary.duration / 60)} min`,
                riskScore: riskData.score,
                riskLevel: riskInfo.label,
                riskColor: riskInfo.colorClass,
                riskReasons: riskData.reasons,
            };
        });

    } catch (error) {
        console.error("Routing API call failed, using smart fallback:", error);
        return generateRoadMock(start, end, crimePoints);
    }
}

/**
 * Generates a "Smart Mock" route that follows road-like geometry 
 * by creating multiple intermediate points with slight offsets.
 */
function generateRoadMock(
    start: [number, number],
    end: [number, number],
    crimePoints: CrimePoint[]
): Route[] {
    const generatePath = (variation: number) => {
        const points: [number, number][] = [];
        const steps = 30; // High resolution for road-like appearance

        for (let i = 0; i <= steps; i++) {
            const ratio = i / steps;
            const lat = start[0] + (end[0] - start[0]) * ratio;
            const lon = start[1] + (end[1] - start[1]) * ratio;

            // Add slight "wobble" to simulate road turns (stronger in middle)
            const wobble = Math.sin(ratio * Math.PI) * variation;
            points.push([lat + wobble, lon + wobble]);
        }
        return points;
    };

    const mockData = [
        { id: 0, coords: generatePath(0.005), dist: "4.2 km", dur: "12 min" },
        { id: 1, coords: generatePath(-0.008), dist: "5.1 km", dur: "15 min" },
        { id: 2, coords: generatePath(0.012), dist: "6.3 km", dur: "18 min" }
    ];

    return mockData.map(m => {
        const riskData = calculateRisk(m.coords, crimePoints);
        const riskInfo = getRiskLevel(riskData.score);
        return {
            id: m.id,
            coordinates: m.coords,
            distance: m.dist,
            duration: m.dur,
            riskScore: riskData.score,
            riskLevel: riskInfo.label,
            riskColor: riskInfo.colorClass,
            riskReasons: riskData.reasons,
        };
    });
}

const BACKEND_URL = "http://localhost:5000/api";

export async function logJourneyStart(data: {
    userId: string;
    routeId: string;
    riskScore: number;
    emergencyContacts: string[];
}) {
    try {
        const response = await fetch(`${BACKEND_URL}/start-journey`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        return await response.json();
    } catch (err) {
        console.error("Backend login error:", err);
    }
}

export async function reportDeviation(userId: string, currentLocation: [number, number]) {
    try {
        const response = await fetch(`${BACKEND_URL}/deviation-alert`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, currentLocation }),
        });
        return await response.json();
    } catch (err) {
        console.error("Backend alert error:", err);
    }
}

export async function confirmSafety(userId: string) {
    try {
        const response = await fetch(`${BACKEND_URL}/confirm-safe`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
        });
        return await response.json();
    } catch (err) {
        console.error("Backend confirmation error:", err);
    }
}

export async function emergencyEscalation(userId: string, currentLocation: [number, number]) {
    try {
        const response = await fetch(`${BACKEND_URL}/emergency-escalation`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, currentLocation }),
        });
        return await response.json();
    } catch (err) {
        console.error("Backend escalation error:", err);
    }
}

export async function triggerEmergency(userId: string, currentLocation: [number, number]) {
    try {
        const response = await fetch(`${BACKEND_URL}/emergency/trigger`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, currentLocation }),
        });
        return await response.json();
    } catch (err) {
        console.error("Backend trigger error:", err);
    }
}
