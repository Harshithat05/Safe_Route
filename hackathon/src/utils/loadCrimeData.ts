export type CrimePoint = {
    lat: number;
    lng: number;
    severity: number;
};

export async function loadCrimeData(): Promise<CrimePoint[]> {
    try {
        const response = await fetch("/data/crime_data.csv");
        const csvData = await response.text();

        const lines = csvData.split("\n");
        const crimePoints: CrimePoint[] = [];

        // Skip header line
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const [lat, lng, severity] = line.split(",").map(parseFloat);

            if (!isNaN(lat) && !isNaN(lng) && !isNaN(severity)) {
                crimePoints.push({ lat, lng, severity });
            }
        }

        return crimePoints;
    } catch (error) {
        console.error("Error loading crime data:", error);
        return [];
    }
}
