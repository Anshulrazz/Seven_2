const mongoose = require('mongoose');

//name, company, email, budget, location, message, moveInDate, phone, requirementType, seatingCapacity, workspaceType
const requirementSchema = new mongoose.Schema({
    name: { type: String, required: true },
    company: { type: String, required: true },
    email: { type: String, required: true },
    budget: { type: Number, required: true },
    location: { type: String, required: true },
    message: { type: String, required: true },
    moveInDate: { type: Date, required: true },
    phone: { type: String, required: true },
    requirementType: { type: String, required: true },
    seatingCapacity: { type: Number, required: true },
    workspaceType: { type: String, required: true },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model('Requirement', requirementSchema);
