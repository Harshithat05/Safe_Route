export type CrimeZone = {
    lat: number
    lng: number
    severity: number  // 1–10
}

export const crimeZones: CrimeZone[] = [
    // Example data for Bengaluru (Yelahanka area and others)
    { lat: 13.1000, lng: 77.5900, severity: 8 },
    { lat: 13.0850, lng: 77.5850, severity: 6 },
    { lat: 13.0950, lng: 77.6100, severity: 9 },
    { lat: 12.9716, lng: 77.5946, severity: 7 }, // MG Road area
    { lat: 12.9279, lng: 77.6271, severity: 5 }, // Koramangala
    { lat: 13.0285, lng: 77.5419, severity: 4 }, // Yeswanthpur
];
