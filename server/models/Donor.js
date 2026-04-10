const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    nameChangeCount: { type: Number, default: 0 },
    bloodGroup: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: String, required: true },
    email: { type: String, unique: true },
    password: { type: String, required: true },
    available: { type: Boolean, default: true },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);
