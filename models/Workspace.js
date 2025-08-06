const mongoose = require('mongoose');

const WorkspaceSchema = new mongoose.Schema({
    workspaceName: {
        type: String,
        required: true,
        trim: true,
    },
    workspaceType: {
        type: String,
        required: true,
        enum: ['private-office', 'coworking-space', 'meeting-room','commercial-office'],
    },
    capacity: {
        type: Number,
        required: true,
        min: 1,
    },
    address: {
        type: String,
        required: true,
        trim: true,
    },
    images: {
        type: [String], // Array of image URLs
        validate: [arrayLimit, 'Cannot upload more than 5 images'],
    },
    pricePerHour: {
        type: Number,
        required: true,
        min: 0,
    },
    pricePerDay: {
        type: Number,
        min: 0,
    },
    amenities: {
        type: [String],
        enum: ['wifi', 'parking', 'ac', 'printer', 'cafeteria', 'projector'],
        default: [],
    },
    description: {
        type: String,
        trim: true,
    },
}, { timestamps: true });

// Validator to limit the number of images
function arrayLimit(val) {
    return val.length <= 5;
}

module.exports = mongoose.model('Workspace', WorkspaceSchema);
