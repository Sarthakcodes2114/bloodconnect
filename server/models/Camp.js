const mongoose = require('mongoose');

const campSchema = new mongoose.Schema({
    hospitalName: { type: String, required: true },
    campName: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Camp', campSchema);
