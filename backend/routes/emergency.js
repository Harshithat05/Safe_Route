const express = require('express');
const router = express.Router();
const { journeys, escalationTimers } = require('../data/store');

/**
 * Triggers actual escalation logic (Simulated)
 */
function triggerEscalation(userId, location) {
    const journey = journeys.get(userId);
    if (!journey) return;

    console.log(`\n🚨 [EMERGENCY] Escalation triggered for user ${userId}`);
    console.log(`📍 Location shared: https://maps.google.com/?q=${location[0]},${location[1]}`);

    if (journey.emergencyContacts && journey.emergencyContacts.length > 0) {
        journey.emergencyContacts.forEach(contact => {
            console.log(`📱 [SMS] Alert sent to guardian ${contact}: "SafeRoute Emergency! User is off-route. Track: https://maps.google.com/?q=${location[0]},${location[1]}"`);
            console.log(`📞 [VOICE] Simulated call placed to ${contact}...`);
        });
    } else {
        console.log(`📱 [SMS] No designated contacts. Alerting local support desk...`);
    }

    journey.status = 'emergency';
}

// POST /deviation-alert
router.post('/deviation-alert', (req, res) => {
    const { userId, currentLocation } = req.body;

    if (!userId || !currentLocation) {
        return res.status(400).json({ error: 'Missing userId or currentLocation' });
    }

    const journey = journeys.get(userId);
    if (!journey) {
        return res.status(404).json({ error: 'Journey not found' });
    }

    // Log deviation
    journey.deviations.push({
        location: currentLocation,
        time: new Date()
    });
    journey.status = 'deviation';

    console.log(`⚠️ [Alert] Deviation detected for user ${userId} at ${currentLocation}`);

    // Clear existing timer if any
    if (escalationTimers.has(userId)) {
        clearTimeout(escalationTimers.get(userId));
    }

    // Start 60-second escalation timer
    const timer = setTimeout(() => {
        console.log(`⏰ [Timer] 60-second safety check expired for user ${userId}. Escalating...`);
        triggerEscalation(userId, currentLocation);
        escalationTimers.delete(userId);
    }, 60000);

    escalationTimers.set(userId, timer);

    res.json({ message: 'Deviation logged. 60s safety check timer started.' });
});

// POST /confirm-safe
router.post('/confirm-safe', (req, res) => {
    const { userId } = req.body;

    if (escalationTimers.has(userId)) {
        clearTimeout(escalationTimers.get(userId));
        escalationTimers.delete(userId);

        const journey = journeys.get(userId);
        if (journey) journey.status = 'monitoring';

        console.log(`✅ [Safety] User ${userId} confirmed safe. Escalation cancelled.`);
        return res.json({ message: 'Escalation cancelled. Stay safe!' });
    }

    res.status(400).json({ error: 'No active escalation timer for this user' });
});

// POST /emergency-escalation (Manual trigger)
router.post('/emergency-escalation', (req, res) => {
    const { userId, currentLocation } = req.body;

    if (escalationTimers.has(userId)) {
        clearTimeout(escalationTimers.get(userId));
        escalationTimers.delete(userId);
    }

    triggerEscalation(userId, currentLocation || [0, 0]);
    res.json({ message: 'Emergency escalation triggered' });
});

// POST /emergency/trigger (Specifically requested alias)
router.post('/emergency/trigger', (req, res) => {
    const { userId, currentLocation } = req.body;

    if (escalationTimers.has(userId)) {
        clearTimeout(escalationTimers.get(userId));
        escalationTimers.delete(userId);
    }

    triggerEscalation(userId, currentLocation || [0, 0]);
    res.json({ message: 'Emergency alert triggered and contacts notified' });
});

module.exports = router;
