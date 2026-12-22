const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();
const cookieParser = require('cookie-parser');


const app = express();

//Midlleware
app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Accessibility Audit Platform API is running!');
});


//ROUTES
const authRoutes = require('./routes/auth.route');
const scanRoutes = require('./routes/scan.route');

app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);




const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();

