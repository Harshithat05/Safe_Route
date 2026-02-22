const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const userId = 'test-user-123';

async function testBackend() {
    console.log('--- Starting SafeRoute Backend Verification ---');

    try {
        // 1. Start Journey
        console.log('1. Starting journey...');
        const startRes = await axios.post(`${BASE_URL}/start-journey`, {
            userId,
            routeId: 'route-emerald-1',
            riskScore: 12,
            emergencyContacts: ['+919876543210', '+919999988888']
        });
        console.log('Response:', startRes.data.message);

        // 2. Trigger Deviation
        console.log('\n2. Triggering deviation alert...');
        const alertRes = await axios.post(`${BASE_URL}/deviation-alert`, {
            userId,
            currentLocation: [12.9716, 77.5946]
        });
        console.log('Response:', alertRes.data.message);
        console.log('Note: Escalation timer (60s) is now ticking...');

        // 3. Test Safety Confirmation (Optional skip for full escalation test)
        console.log('\n3. Waiting 5s then confirming safety...');
        await new Promise(r => setTimeout(r, 5000));
        const safeRes = await axios.post(`${BASE_URL}/confirm-safe`, { userId });
        console.log('Response:', safeRes.data.message);

        // 4. Test Final Escalation (Full timer)
        console.log('\n4. Triggering another deviation for full escalation (Simulated)...');
        await axios.post(`${BASE_URL}/deviation-alert`, {
            userId,
            currentLocation: [12.9500, 77.6000]
        });
        console.log('Timer started (Full 60s). Please check node logs in 1 minute.');

        // We won't wait the full minute in this script to save time, 
        // but the console logs will show it if the server stays running.

    } catch (err) {
        console.error('Verification failed:', err.response?.data || err.message);
    }
}

testBackend();
