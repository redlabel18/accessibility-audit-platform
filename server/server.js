require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const startScanQueue = require('./services/scanQueue');

const app = express();

app.disable('x-powered-by');
if (env.TRUST_PROXY !== false) {
  app.set('trust proxy', env.TRUST_PROXY);
}

// Security headers (CSP disabled on JSON API so it does not interfere with the Next.js frontend).
app.use(
  helmet({
    contentSecurityPolicy: false,
    hsts: env.COOKIE_SECURE,
  })
);

// Middleware
app.use(cookieParser());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true
}));
app.use(express.json({ limit: env.JSON_BODY_LIMIT }));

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
    if (err?.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON request body'
        });
    }

    if (err?.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            message: 'Request body is too large'
        });
    }

    console.error(err);

    return res.status(err.status || 500).json({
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

        if (env.SCAN_QUEUE_ENABLED) {
            await startScanQueue();
        } else {
            console.log('Scan queue disabled (SCAN_QUEUE_ENABLED=false)');
        }

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
};

startServer();
