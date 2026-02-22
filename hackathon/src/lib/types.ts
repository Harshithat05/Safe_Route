
export interface Contact {
    id: string;
    name: string;
    phone: string;
}

export interface UserProfile {
    id: string;
    name: string;
    phone: string;
    contacts: Contact[];
}

export type Route = {
    id: number;
    coordinates: [number, number][];
    distance: string;
    duration: string;
    riskScore: number;
    riskLevel: "Low" | "Medium" | "High";
    riskColor: string;
    riskReasons: string[];
};

export type Location = {
    lat: number;
    lon: number;
    display_name: string;
};
