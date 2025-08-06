const Workspace = require('../models/Workspace');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

exports.createWorkspace = [
    async (req, res) => {
        try {
            const { workspaceName, workspaceType, capacity, address, pricePerHour, pricePerDay, amenities, description, images } = req.body;

            // Filter out invalid URLs (only allow HTTP/HTTPS URLs)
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

            const downloadedImages = [];
            for (let i = 0; i < validImages.length; i++) {
                const imageUrl = validImages[i];

                try {
                    // Download the image
                    const response = await axios({
                        url: imageUrl,
                        method: 'GET',
                        responseType: 'stream',
                    });

                    const fileName = `${Date.now()}-${i}.jpg`; // Adjust extension as needed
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

            const workspace = await Workspace.create({
                workspaceName,
                workspaceType,
                capacity,
                address,
                images: downloadedImages,
                pricePerHour,
                pricePerDay,
                amenities,
                description,
            });

            res.status(201).json({ success: true, workspace });
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, message: error.message });
        }
    },
];



// Controller to get all workspaces
exports.getWorkspaces = async (req, res) => {
    try {
        const workspaces = await Workspace.find();
        console.log('Fetched Workspaces:', workspaces);
        res.status(200).json({ success: true, workspaces });
    } catch (error) {
        console.error('Error Fetching Workspaces:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


// get sapce by id

exports.getWorkspaceById = async (req, res) => {
    try {
        const workspace = await Workspace.findById(req.params.id);
        res.status(200).json({ success: true, workspace });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};