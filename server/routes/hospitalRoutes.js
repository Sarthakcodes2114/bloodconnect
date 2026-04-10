const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Hospital = require('../models/Hospital');
const Donation = require('../models/Donation');
const Camp = require('../models/Camp');

// Get all hospitals (for Admin) - Move to top
router.get('/', async (req, res) => {
    try {
        const hospitals = await Hospital.find();
        res.json(hospitals);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Hospital Registration
router.post('/register', async (req, res) => {
    try {
        const { name, location, email, password, phone } = req.body;
        
        // Validation: No numbers in name
        if (/\d/.test(name)) return res.status(400).json({ message: 'Hospital name should not contain numbers' });

        let hospital = await Hospital.findOne({ email });
        if (hospital) return res.status(400).json({ message: 'Hospital already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        hospital = new Hospital({ name, location, email, password: hashedPassword, phone });
        await hospital.save();
        res.status(201).json({ message: 'Hospital registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Hospital Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const hospital = await Hospital.findOne({ email });
        if (!hospital) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, hospital.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: hospital._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, hospital: { id: hospital._id, name: hospital.name, email: hospital.email } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get pending donations for a specific hospital
router.get('/pending-donations', async (req, res) => {
    try {
        const { hospitalName } = req.query;
        let query = { status: 'Pending' };
        
        // If hospitalName is provided, filter by location (case-insensitive fuzzy)
        if (hospitalName) {
            query.location = { $regex: hospitalName, $options: 'i' };
        }

        const donations = await Donation.find(query).populate('donorId', 'name email bloodGroup phone');
        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Approve a donation
router.post('/approve-donation', async (req, res) => {
    try {
        const { donationId, hospitalId } = req.body;
        const donation = await Donation.findById(donationId);
        if (!donation) return res.status(404).json({ message: 'Donation record not found' });

        donation.status = 'Completed';
        // We'll store the hospital who approved it
        donation.notes = `Approved by hospital: ${hospitalId}`;
        await donation.save();
        
        res.json({ message: 'Donation approved successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});
// Reject a donation
router.post('/reject-donation', async (req, res) => {
    try {
        const { donationId } = req.body;
        const donation = await Donation.findById(donationId);
        if (!donation) return res.status(404).json({ message: 'Donation record not found' });

        donation.status = 'Rejected';
        await donation.save();
        res.json({ message: 'Donation rejected successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET donation history for hospital to view past donations
router.get('/history', async (req, res) => {
    try {
        const { status, bloodGroup, page = 1, limit = 10 } = req.query;
        
        let query = { status: 'Completed' };
        
        // Optional: Filter by status
        if (status && status !== 'all') {
            query.status = status;
        }

        const skip = (page - 1) * limit;
        
        const history = await Donation.find(query)
            .populate('donorId', 'name email bloodGroup phone')
            .sort({ date: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Donation.countDocuments(query);

        // Filter by blood group if provided
        let filteredHistory = history;
        if (bloodGroup) {
            filteredHistory = history.filter(d => d.donorId && d.donorId.bloodGroup === bloodGroup);
        }

        res.json({
            success: true,
            history: filteredHistory.map(d => ({
                _id: d._id,
                donorName: d.donorId?.name || 'Unknown',
                donorEmail: d.donorId?.email || 'N/A',
                bloodGroup: d.donorId?.bloodGroup || 'N/A',
                donationDate: d.date,
                units: d.units,
                location: d.location,
                status: d.status,
                notes: d.notes,
                timestamp: d.createdAt
            })),
            pagination: {
                current: parseInt(page),
                total: Math.ceil(total / limit),
                totalRecords: total
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

// Delete a hospital (Admin only)
router.delete('/:id', async (req, res) => {
    try {
        await Hospital.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hospital deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Register a new blood camp
router.post('/camp', async (req, res) => {
    try {
        const { hospitalName, campName, date, location, description } = req.body;
        
        // Validation: No numbers in campName
        if (/\d/.test(campName)) return res.status(400).json({ message: 'Camp name should not contain numbers' });

        const newCamp = new Camp({ hospitalName, campName, date, location, description });
        await newCamp.save();
        res.status(201).json({ message: 'Camp registered successfully', camp: newCamp });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get all public blood camps
router.get('/camps', async (req, res) => {
    try {
        const camps = await Camp.find({ date: { $gte: new Date() } }).sort({ date: 1 });
        res.status(200).json(camps);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Patient Database: Get blood requests for a specific hospital
router.get('/patient-requests', async (req, res) => {
    try {
        const { hospitalName } = req.query;
        if (!hospitalName) return res.status(400).json({ message: 'Hospital name is required' });

        const BloodRequest = require('../models/BloodRequest');
        // Search for blood requests where hospital name matches (fuzzy)
        const requests = await BloodRequest.find({ 
            hospital: { $regex: hospitalName, $options: 'i' },
            status: 'Pending'
        }).sort({ createdAt: -1 });

        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Patient Database: Mark request as fulfilled
router.post('/fulfill-request', async (req, res) => {
    try {
        const { requestId } = req.body;
        const BloodRequest = require('../models/BloodRequest');
        const request = await BloodRequest.findById(requestId);
        if (!request) return res.status(404).json({ message: 'Blood request not found' });

        request.status = 'Fulfilled';
        await request.save();
        res.json({ message: 'Blood request marked as fulfilled (Patient got the blood)' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Patient Database: Get fulfilled blood requests (history) for a specific hospital
router.get('/patient-history', async (req, res) => {
    try {
        const { hospitalName } = req.query;
        if (!hospitalName) return res.status(400).json({ message: 'Hospital name is required' });

        const BloodRequest = require('../models/BloodRequest');
        const history = await BloodRequest.find({ 
            hospital: { $regex: hospitalName, $options: 'i' },
            status: 'Fulfilled'
        }).sort({ updatedAt: -1 });

        res.json(history);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
