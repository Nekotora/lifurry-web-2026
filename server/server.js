import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Helper to wrap response
const success = (data) => ({ success: true, data });
const error = (msg) => ({ success: false, error: msg });

// Mock Data
const MOCK_CONTENT = [];

// API Routes
app.get('/api/public/contents', (req, res) => {
    console.log(`GET /api/public/contents query:`, req.query);
    res.json(success(MOCK_CONTENT));
});

app.get('/api/public/contents/:slug', (req, res) => {
    console.log(`GET /api/public/contents/${req.params.slug}`);
    // Return empty config for now
    res.json(success({ metadata: '{}', titleCn: 'Mock Title', contentCn: 'Mock Content' }));
});

app.get('/api/users/profile', (req, res) => {
    // Simulate not logged in or return mock user if needed
    // res.status(401).json(error('Not authorized'));
    // Or return null data for "guest"
    res.json(success(null));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Mock Server running on http://localhost:${PORT}`);
});
