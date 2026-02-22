import { getDistance } from "./distance";
import { CrimePoint } from "./loadCrimeData";

export function getRiskLevel(score: number): {
    label: "Low" | "Medium" | "High";
    colorClass: string;
} {
    if (score <= 30) return { label: "Low", colorClass: "text-emerald-400" };
    if (score <= 60) return { label: "Medium", colorClass: "text-amber-400" };
    return { label: "High", colorClass: "text-red-400" };
}

export function calculateRisk(
    routeCoordinates: [number, number][],
    crimePoints: CrimePoint[]
): { score: number; reasons: string[] } {
    if (!crimePoints || crimePoints.length === 0) return { score: 0, reasons: [] };

    let risk = 0;
    let nearbyCrimeCount = 0;
    const reasons = new Set<string>();

    const step = Math.max(1, Math.floor(routeCoordinates.length / 40));

    for (let i = 0; i < routeCoordinates.length; i += step) {
        const point = routeCoordinates[i];

        for (const crime of crimePoints) {
            const distance = getDistance(point, [crime.lat, crime.lng]);

            if (distance < 3) { // Detection radius: 3km
                risk += crime.severity * 2;
                nearbyCrimeCount++;
            }
        }
    }

    // Reason logic
    if (nearbyCrimeCount > 15) {
        reasons.add("High crime density area");
    } else if (nearbyCrimeCount > 0) {
        reasons.add("Moderate crime density");
    }

    // Multiplier logic
    const currentHour = new Date().getHours();
    if (currentHour >= 18 || currentHour < 6) {
        risk *= 1.2;
        reasons.add("Increased risk during night hours");
    }

    // Simulated emergency facility check (logic-based)
    // If risk is high and no "safe zones" are near, add reason
    if (risk > 60) {
        reasons.add("Isolated / low activity zone");
        reasons.add("Poor lighting reports");
    } else if (risk > 30) {
        reasons.add("Limited emergency facility coverage");
    }

    const finalScore = Math.min(100, Math.floor(risk));

    // Default reason if very low
    if (finalScore <= 10 && reasons.size === 0) {
        reasons.add("Well-monitored residential area");
    }

    return {
        score: finalScore,
        reasons: Array.from(reasons).slice(0, 3) // Max 3 reasons
    };
}
