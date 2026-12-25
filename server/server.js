require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const startScanQueue = require('./services/scanQueue');

const app = express();

//Midlleware
app.use(cookieParser());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Accessibility Audit Platform API is running!');
});
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'accessibility-api',
        timestamp: new Date().toISOString()
    });
});


//ROUTES
const authRoutes = require('./routes/auth.route');
const scanRoutes = require('./routes/scan.route');

app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});
// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error(err);

    res.status(err.status || 500).json({
        success: false,
        message: err.status
            ? err.message
            : 'Internal server error'
    });
});



const PORT = env.PORT;

const startServer = async () => {
    try {
        await connectDB();

        await startScanQueue();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
};

startServer();
