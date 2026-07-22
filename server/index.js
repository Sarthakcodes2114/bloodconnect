const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood-donation';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

// Basic Route
app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/hospitals', require('./routes/hospitalRoutes'));
app.use('/api/admin-users', require('./routes/adminRoutes'));

// Serve static assets in production
const path = require('path');
if (process.env.NODE_ENV === 'production') {
    // Set static folder
    app.use(express.static(path.join(__dirname, '../client/build')));

    app.get('*', (req, res) => {
        // Don't serve API routes as HTML
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.resolve(__dirname, '../client', 'build', 'index.html'));
        }
    });
}

// Seed a default admin and some samples on startup if none exist
const Admin = require('./models/Admin');
const Camp = require('./models/Camp');
const bcrypt = require('bcryptjs');
mongoose.connection.once('open', async () => {
    try {
        // Admin Seed
        const adminCount = await Admin.countDocuments();
        if (adminCount === 0) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            const defaultAdmin = new Admin({
                username: 'Administrator',
                email: 'admin@bloodconnect.com',
                password: hashedPassword
            });
            await defaultAdmin.save();
            console.log('Default admin account created: Administrator / admin123');
        }

        // Camp Seed
        const campCount = await Camp.countDocuments();
        if (campCount === 0) {
            const now = new Date();
            const sampleCamps = [
                {
                    hospitalName: 'City Central Hospital',
                    campName: 'Mega Blood Donation Drive 2026',
                    date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                    location: 'Community Hall, Downtown',
                    description: 'Join us for our annual mega drive. Refreshments will be provided to all donors.'
                },
                {
                    hospitalName: 'Red Cross Clinic',
                    campName: 'Young Lifesavers Camp',
                    date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                    location: 'University Student Center',
                    description: 'Especial focus on first-time student donors. Free health checkup included.'
                },
                {
                    hospitalName: 'Metro Health Center',
                    campName: 'Neighborhood Blood Watch',
                    date: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
                    location: 'Central Park North Wing',
                    description: 'Bringing life-saving blood closer to our neighborhood.'
                }
            ];
            await Camp.insertMany(sampleCamps);
            console.log('Sample blood camps seeded successfully.');
        }
    } catch (err) {
        console.error('Error seeding data:', err);
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
