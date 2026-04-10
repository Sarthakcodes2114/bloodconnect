const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');

// Create a new blood request
router.post('/', async (req, res) => {
    try {
        const { patientName, bloodGroup, hospital, urgency, phone } = req.body;
        const newRequest = new BloodRequest({ patientName, bloodGroup, hospital, urgency, phone });
        await newRequest.save();
        res.status(201).json({ message: 'Blood request submitted successfully!', request: newRequest });
    } catch (error) {
        res.status(500).json({ message: 'Error submitting request', error: error.message });
    }
});

// Fetch all requests
router.get('/', async (req, res) => {
    try {
        const requests = await BloodRequest.find().sort({ createdAt: -1 });
        res.status(200).json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching requests', error: error.message });
    }
});

// Update request status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const request = await BloodRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ message: 'Request not found' });
        
        request.status = status;
        await request.save();
        res.status(200).json({ message: `Request status updated to ${status}`, request });
    } catch (error) {
        res.status(500).json({ message: 'Error updating status', error: error.message });
    }
});

// Delete a request
router.delete('/:id', async (req, res) => {
    try {
        await BloodRequest.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Request deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting request', error: error.message });
    }
});

module.exports = router;
