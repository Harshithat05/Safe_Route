import { getDistance } from "./distance";

/**
 * Checks if the user has deviated from the safe route.
 * @param currentPos Current [lat, lng] of the user.
 * @param routeCoords Array of [lat, lng] coordinates comprising the route.
 * @param threshold Departure threshold in kilometers (default 0.5 km).
 * @returns Object containing isDeviated and the minimum distance found.
 */
export function checkDeviation(
    currentPos: [number, number],
    routeCoords: [number, number][],
    threshold: number = 0.5
): { isDeviated: boolean; minDistance: number } {
    if (!routeCoords || routeCoords.length === 0) {
        return { isDeviated: false, minDistance: 0 };
    }

    let minDistance = Infinity;

    // Efficiency: In a real app we'd only check nearby segments, 
    // but for simulation we'll check against all points.
    for (const coord of routeCoords) {
        const distance = getDistance(currentPos, coord);
        if (distance < minDistance) {
            minDistance = distance;
        }

        // Early exit if we are very close to any point
        if (minDistance < 0.05) break;
    }

    return {
        isDeviated: minDistance > threshold,
        minDistance
    };
}
