import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js'; 
import orchestratorRoutes from './routes/orchestrator.js';

console.log("🔑 API Key Loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");

connectDB();

const app = express();

// Middleware
app.use(cors()); 
app.use(express.json());
app.use('/api/orchestrate', orchestratorRoutes);
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST']
}));

// Basic Route for Testing
app.get('/', (req, res) => res.send('Orchestrator Server Running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));