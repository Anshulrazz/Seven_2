const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid'); // Import UUID for unique IDs
const Business = require('../models/Business'); // Adjust as per your project structure

exports.createBusiness = async (req, res) => {
    try {
        // Generate a unique UID for the Business Center
        const generateUniqueSWid = (wid) => {
            let SWid;
            do {
                const randomNum = Math.floor(100 + Math.random() * 900); // Generates a 3-digit number
                SWid = `SW${randomNum}`;
            } while (SWid === wid); // Regenerate if it matches `wid`

            return SWid;
        };

        const wid = Business?.propertyUid;
        const SWid = generateUniqueSWid(wid);

        console.log(SWid); // Output: Unique SWid that doesn't match wid



        const { images = [] } = req.body;

        // Validate image URLs
        const validImages = images.filter((url, index) => {
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                console.error(`Invalid image URL at index ${index}: ${url}`);
                return true;
            }
            return true;
        });

        if (validImages.length === 0) {
            return res.status(400).json({ success: false, message: 'No valid images provided.' });
        }
        // Download images
        const downloadedImages = [];
        for (let i = 0; i < validImages.length; i++) {
            const imageUrl = validImages[i];

            try {
                const response = await axios({
                    url: imageUrl,
                    method: 'GET',
                    responseType: 'stream',
                });

                const fileName = `${Date.now()}-${i}.jpg`;
                const filePath = path.join(__dirname, '../uploads', fileName);
                const writer = fs.createWriteStream(filePath);

                response.data.pipe(writer);

                await new Promise((resolve, reject) => {
                    writer.on('finish', resolve);
                    writer.on('error', reject);
                });

                downloadedImages.push(`/uploads/${fileName}`);
            } catch (error) {
                console.error(`Failed to download image at index ${i}: ${imageUrl}`, error.message);
            }
        }

        if (downloadedImages.length === 0) {
            return res.status(400).json({ success: false, message: 'Failed to download valid images.' });
        }

        // Create business entry
        const newBusinessData = {
            title: req.body.title,
            BC: req.body.BC, // Assign the generated UID
            address: req.body.address,
            rent: req.body.rent,
            type: req.body.type,
            furnishing: req.body.furnishing,
            capacity: req.body.capacity,
            propertyUid: SWid,
            status: req.body.status,
            builtUpArea: req.body.builtUpArea,
            parking: req.body.parking,
            amenities: req.body.amenities,
            description: req.body.description,
            googleMapLink: req.body.googleMapLink,
            images: downloadedImages, // Store uploaded image URLs
        };

        const business = await Business.create(newBusinessData);

        res.status(201).json({
            success: true,
            message: "Business Uploaded Successfully",
            business,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// Get all businesses
exports.getBusinesses = async (req, res) => {
    try {
        const businesses = await Business.find().sort({ createdAt: -1 });
        res.status(200).json(businesses);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get a single business by ID
exports.getBusinessById = async (req, res) => {
    try {
        const id = req.params.id;
        const business = await Business.findById(id);
        if (!business) {
            return res.status(404).json({ error: 'Business not found' });
        }
        res.status(200).json(business);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Update a business by ID
exports.updateBusinessById = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, address, rent, type, furnishing, capacity, propertyUid, status, builtUpArea, parking, amenities, description, images, googleMapLink } = req.body;
        const business = await Business.findByIdAndUpdate(id, { title, address, rent, type, furnishing, capacity, propertyUid, status, builtUpArea, parking, amenities, description, images, googleMapLink }, { new: true, runValidators: true });
        if (!business) {
            return res.status(404).json({ error: 'Business not found' });
        }
        res.status(200).json(business);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Delete a business by ID
exports.deleteBusinessById = async (req, res) => {
    try {
        const id = req.params.id;
        const business = await Business.findByIdAndDelete(id);
        if (!business) {
            return res.status(404).json({ error: 'Business not found' });
        }
        res.status(200).json({ message: 'Business deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

//search property by propertyUid const Business = require("../models/Business"); // Ensure correct model import

exports.searchProperty = async (req, res) => {
    try {
        const { propertyUid } = req.params; // Use req.params instead of req.body

        if (!propertyUid) {
            return res.status(400).json({ error: "Property UID is required" });
        }

        // Search propertyUid case-sensitive (modify if case-insensitive needed)
        const business = await Business.findOne({ propertyUid: propertyUid.trim() });

        if (!business) {
            return res.status(404).json({ error: "Business not found" });
        }

        res.status(200).json({ message: "Business found", data: business });

    } catch (error) {
        console.error("Error searching property:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

//count all businesses
exports.countBusinesses = async (req, res) => {
    try {
        const count = await Business.count();
        res.status(200).json({ count });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
