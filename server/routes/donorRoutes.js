const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const Donor = require('../models/Donor');
const Donation = require('../models/Donation');

// Register a new donor
router.post('/register', async (req, res) => {
    try {
        const { name, bloodGroup, phone, location, email, password } = req.body;
        
        // Check if donor already exists
        let exists = await Donor.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: 'Donor with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newDonor = new Donor({ 
            name, 
            bloodGroup, 
            phone, 
            location, 
            email, 
            password: hashedPassword 
        });
        await newDonor.save();
        console.log(`New donor registered: ${name} (${email})`);
        res.status(201).json({ message: 'Donor registered successfully!', donor: { name, email } });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering donor', error: error.message });
    }
});

// Get logged-in donor's history
router.get('/history', auth, async (req, res) => {
    try {
        const history = await Donation.find({ donorId: req.donor.id }).sort({ date: -1 });
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching history', error: error.message });
    }
});

// Declare a new donation (Pending approval)
router.post('/history', auth, async (req, res) => {
    try {
        const { location, units, status } = req.body;
        const newDonation = new Donation({
            donorId: req.donor.id,
            location,
            units,
            status: status || 'Pending'
        });
        await newDonation.save();
        res.status(201).json(newDonation);
    } catch (error) {
        res.status(500).json({ message: 'Error declaring donation', error: error.message });
    }
});

// Update donor profile details
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, phone, location, email } = req.body;
        
        const donor = await Donor.findById(req.donor.id);
        if (!donor) return res.status(404).json({ message: 'Donor not found' });

        if (name && name !== donor.name) {
            if (donor.nameChangeCount >= 2) {
                return res.status(400).json({ message: 'You have reached the maximum name change limit of 2 times.' });
            }
            if (name.length < 2) {
                return res.status(400).json({ message: 'Name must be at least 2 letters long.' });
            }
            donor.name = name;
            donor.nameChangeCount = (donor.nameChangeCount || 0) + 1;
        }
        
        if (phone && !/^\d{10}$/.test(phone)) {
            return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
        }

        if (email && email !== donor.email) {
            const existing = await Donor.findOne({ email, _id: { $ne: req.donor.id } });
            if (existing) {
                return res.status(400).json({ message: 'Email is already in use by another account.' });
            }
            donor.email = email;
        }

        if (phone) donor.phone = phone;
        if (location) donor.location = location;

        await donor.save();
        
        const updatedDonor = donor.toObject();
        delete updatedDonor.password;

        res.status(200).json({ message: 'Profile updated successfully!', donor: updatedDonor });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
});

// Search for donors
router.get('/search', async (req, res) => {
    try {
        const { bloodGroup, location } = req.query;
        let query = {};
        if (bloodGroup) query.bloodGroup = bloodGroup;
        if (location) query.location = { $regex: location, $options: 'i' };

        const donors = await Donor.find(query);
        res.status(200).json(donors);
    } catch (error) {
        res.status(500).json({ message: 'Error searching donors', error: error.message });
    }
});

// Get all donations globally (For Admin Panel)
router.get('/all-donations', async (req, res) => {
    try {
        const donations = await Donation.find().populate('donorId', 'name bloodGroup phone').sort({ date: -1 });
        res.status(200).json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all donations', error: error.message });
    }
});

// Get all donors
router.get('/', async (req, res) => {
    try {
        const donors = await Donor.find();
        res.status(200).json(donors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching donors', error: error.message });
    }
});

// Delete a donor
router.delete('/:id', async (req, res) => {
    try {
        await Donor.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Donor deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting donor', error: error.message });
    }
});

module.exports = router;
