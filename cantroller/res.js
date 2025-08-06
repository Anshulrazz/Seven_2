const axios = require('axios');
const fs = require('fs');
const path = require('path'); 
const Residential = require('../models/Residentail.js'); // Assuming the schema is in the models folder

// Create a new residential listing
exports.createResidential = async (req, res) => {
    try {
        const generateUniqueSWid = (wid) => {
            let SWid;
            do {
                const randomNum = Math.floor(100 + Math.random() * 900); // Generates a 3-digit number
                SWid = `SW${randomNum}`;
            } while (SWid === wid); // Regenerate if it matches `wid`

            return SWid;
        };
        const wid = Residential?.propertyUid;
        const SWid = generateUniqueSWid(wid);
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
const residentialData = {
            ...req.body,
            images: downloadedImages,
            propertyUid: SWid, // Add the generated SWid to the request body
        };
        
        // Add the generated SWid to the request body
        const newListing = new Residential(residentialData);
        const savedListing = await newListing.save();
        res.status(201).json({ success: true, savedListing });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get all residential listings
exports.getAllResidential = async (req, res) => {
    try {
        const residential = await Residential.find();
        res.status(200).json({ success: true, residential });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get a single residential listing by ID
exports.getResidentialById = async (req, res) => {
    try {
        const listing = await Residential.findById(req.params.id);
        if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
        res.status(200).json({ success: true, data: listing });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update a residential listing by ID
exports.updateResidential = async (req, res) => {
    try {
        const updatedListing = await Residential.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedListing) return res.status(404).json({ success: false, message: 'Listing not found' });
        res.status(200).json({ success: true, data: updatedListing });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Delete a residential listing by ID
exports.deleteResidential = async (req, res) => {
    try {
        const deletedListing = await Residential.findByIdAndDelete(req.params.id);
        if (!deletedListing) return res.status(404).json({ success: false, message: 'Listing not found' });
        res.status(200).json({ success: true, message: 'Listing deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
//see if the residential listing is available or not

exports.checkAvailability = async (req, res) => {
    try {
        const listing = await Residential.findById(req.params.id);
        if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
        res.status(200).json({ success: true, available: listing.available });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get residential listings by type
exports.getResidentialByType = async (req, res) => {
    try {
        const type = req.params.type;
        const listings = await Residential.find({ type });
        if (!listings || listings.length === 0) return res.status(404).json({ success: false, message: 'No listings found for this type' });
        res.status(200).json({ success: true, data: listings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// Get residential listings by location
exports.getResidentialByLocation = async (req, res) => {
    try {
        const location = req.params.location;
        const listings = await Residential.find({ address: { $regex: location, $options: 'i' } });
        if (!listings || listings.length === 0) return res.status(404).json({ success: false, message: 'No listings found for this location' });
        res.status(200).json({ success: true, data: listings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// Get residential listings by price range
exports.getResidentialByPriceRange = async (req, res) => {
    try {
        const { minPrice, maxPrice } = req.params;
        const listings = await Residential.find({ price: { $gte: minPrice, $lte: maxPrice } });
        if (!listings || listings.length === 0) return res.status(404).json({ success: false, message: 'No listings found in this price range' });
        res.status(200).json({ success: true, data: listings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

