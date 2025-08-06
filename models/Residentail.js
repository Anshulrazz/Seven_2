const mongoose = require('mongoose');

const ResidentialSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    area: {
        type: Number,
        required: true,
        min: 1,
    },
    bhk: {
        type: Number,
        required: true,
    },
    washroom: {
        type: Number,
        required: true,
    },
    balconies: {
        type: Number,
        required: true,
    },
    furnishedStatus: {
        type: String,
        required: true,
        enum: ['Unfurnished', 'Semi-Furnished', 'Fully-Furnished'],
    },
    propertyUid:{
        type: String,
        required: true,
        unique: true
    },
    carpetAreaInSqft: {
        type: Number,
        required: true,
        min: 1,
    },
    pricePerSqft: {
        type: Number,
        required: true,
        min: 0,
    },
    floor: {
        type: Number,
        required: true,
    },
    totalFloors: {
        type: Number,
        required: true,
    },
    transactionType: {
        type: String,
        required: true,
        enum: ['New', 'Resale'],
    },
    status: {
        type: String,
        required: true,
        enum: ['Under Construction', 'Ready to Move'],
    },
    ageOfConstruction: {
        type: String,
        required: true,
    },
    contactOwner: {
        type: Boolean,
        default: false,
    },
    lastContactMade: {
        type: Date,
        default: Date.now,
    },
    priceBreakup: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
        trim: true,
    },
    landmarks: {
        type: String,
        required: true,
    },
    offer: {
        type: String,
    },
    images: {
        type: [String],
        validate: [arrayLimit, 'Cannot upload more than 5 images'],
    },
    description: {
        type: String,
        trim: true,
    },
}, { timestamps: true });

// Validator to limit the number of images
function arrayLimit(val) {
    return val.length <= 15;
}

module.exports = mongoose.model('Residential', ResidentialSchema);
