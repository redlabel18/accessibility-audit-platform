const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();


const app = express();

//Midlleware
const cookieParser = require('cookie-parser');
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Accessibility Audit Platform API is running!');
});


//ROUTES
const authRoutes = require('./routes/auth.route');

app.use('/api/auth', authRoutes);




const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();

