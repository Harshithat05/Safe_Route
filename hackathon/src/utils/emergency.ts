import { Contact } from "../lib/types";

/**
 * Generates a Google Maps live location link.
 */
export function generateLocationLink(lat: number, lng: number): string {
    return `https://maps.google.com/?q=${lat},${lng}`;
}

/**
 * Formats the emergency alert message.
 */
export function formatEmergencyMessage(lat: number, lng: number): string {
    const mapLink = generateLocationLink(lat, lng);
    return `🚨 EMERGENCY ALERT!\nUser needs help.\nLive Location:\n${mapLink}`;
}

/**
 * Simulates sending an SMS to emergency contacts.
 */
export async function simulateSmsAlerts(contacts: Contact[], lat: number, lng: number) {
    const mapLink = generateLocationLink(lat, lng);

    console.log("%c--- SIMULATING EMERGENCY SMS BROADCAST ---", "color: #ff4444; font-weight: bold; font-size: 14px;");

    for (const contact of contacts) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        console.log(`%cEmergency SMS sent to ${contact.phone} (${contact.name})`, "color: #ff8888;");
        console.log(`%cLocation shared: ${mapLink}`, "color: #aaaaaa; font-style: italic;");
    }

    console.log("%c--- SMS BROADCAST COMPLETE ---", "color: #44ff44; font-weight: bold;");
}
