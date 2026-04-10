const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    donorId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Donor', 
        required: true 
    },
    date: { 
        type: Date, 
        default: Date.now 
    },
    units: { 
        type: Number, 
        default: 1 
    },
    location: { 
        type: String, 
        required: true 
    },
    status: { 
        type: String, 
        enum: ['Pending', 'Completed', 'Cancelled'],
        default: 'Completed'
    },
    notes: { 
        type: String 
    }
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);
