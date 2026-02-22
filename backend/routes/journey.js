const express = require('express');
const router = express.Router();
const { journeys } = require('../data/store');

// POST /start-journey
router.post('/start-journey', (req, res) => {
    const { userId, routeId, riskScore, emergencyContacts } = req.body;

    if (!userId || !routeId) {
        return res.status(400).json({ error: 'Missing userId or routeId' });
    }

    const journey = {
        userId,
        routeId,
        riskScore,
        emergencyContacts: emergencyContacts || [],
        startTime: new Date(),
        status: 'monitoring',
        deviations: []
    };

    journeys.set(userId, journey);
    console.log(`[Journey] Started for user ${userId} on route ${routeId}`);

    res.json({ message: 'Journey started', journey });
});

module.exports = router;
