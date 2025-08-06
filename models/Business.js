const mongoose = require('mongoose');

const BusinessSchema = new mongoose.Schema({
    title: { type: String, required: true },
    BC: { type: String, required: true },
    address: { type: String, required: true },
    rent: { type: Number, required: true },
    type: { type: String, required: true },
    furnishing: { type: String, required: true },
    capacity: { type: Number, required: true },
    propertyUid: { type: String, required: true },
    status: { type: String, required: true },
    builtUpArea: { type: Number, required: true },
    parking: { type: Number, required: true },
    amenities: { type: [String], required: true },
    description: { type: String, required: true },
    images: {
        type: [String], // Array of image URLs
        validate: [arrayLimit, 'Cannot upload more than 5 images']
    },
    isAvailable: { type: Boolean, default: true },
    googleMapLink: { type: String, required: true },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

function arrayLimit(val) {
    return val.length <= 1
5;
}

module.exports = mongoose.model('Business', BusinessSchema);

