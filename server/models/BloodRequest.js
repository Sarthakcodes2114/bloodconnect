const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
    patientName: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    hospital: { type: String, required: true },
    urgency: { 
        type: String, 
        enum: ['Normal', 'Urgent', 'Emergency'],
        default: 'Normal'
    },
    phone: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['Pending', 'Fulfilled', 'Rejected'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema, 'Request Blood');
