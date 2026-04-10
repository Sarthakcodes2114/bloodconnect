const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Donor = require('../models/Donor');

// Donor Login
router.post('/login', async (req, res) => {
    try {
        const { identifier, password } = req.body; // Renamed 'email' to 'identifier' for clarity

        // Find donor by email OR name
        const donor = await Donor.findOne({
            $or: [
                { email: identifier },
                { name: identifier }
            ]
        });
        if (!donor) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, donor.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create JWT
        const token = jwt.sign(
            { id: donor._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            token,
            donor: {
                id: donor._id,
                name: donor.name,
                email: donor.email,
                bloodGroup: donor.bloodGroup
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

const Admin = require('../models/Admin');

// Admin Login
router.post('/admin-login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(401).json({ message: 'Invalid admin' });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (isMatch) return res.json({ message: 'Login successful', username: admin.username });
        
        res.status(401).json({ message: 'Incorrect Password' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Fetch all admin usernames (for login selection)
router.get('/admins', async (req, res) => {
    try {
        const admins = await Admin.find({}, 'username');
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
