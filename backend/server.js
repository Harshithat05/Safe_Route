require('dotenv').config();
const express = require('express');
const cors = require('cors');

const journeyRoutes = require('./routes/journey');
const emergencyRoutes = require('./routes/emergency');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', journeyRoutes);
app.use('/api', emergencyRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'SafeRoute Backend Prototype is running' });
});

app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`🚀 SafeRoute Backend running on port ${PORT}`);
    console.log(`📍 API Base: http://localhost:${PORT}/api`);
    console.log(`========================================`);
});
