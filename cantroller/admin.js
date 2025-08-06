const User = require('../models/User');
const Contact = require('../models/Contact');
const Emails = require('../models/Emails');
const Requirement = require('../models/Requirment');
const Workspace = require('../models/Workspace');
const Business = require('../models/Business');

exports.createAdmin = async (req, res) => {
    try {
        // Extract email from request body
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: "User does not exist" });
        }

        // Update the user to set isAdmin to true
        const admin = await User.updateOne(
            { email }, // Filter condition
            { $set: { isAdmin: true } } // Update object
        );

        res.status(200).json({ success: true, admin });
    } catch (error) {
        let message = error.message;

        if (error.code === 11000) {
            message = "Duplicate key error: A user with this email already exists.";
        }

        res.status(500).json({ success: false, message });
    }
};


//update ablaibality of busniss
exports.updateAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || id.length !== 24) { // Validate MongoDB ObjectId format
      console.warn(`Invalid ID format: ${id}`);
      return res.status(400).json({ success: false, message: "Invalid Business ID" });
    }

    // Find the business and toggle availability in a single update
    const result = await Business.updateOne(
      { _id: id },
      [{ $set: { isAvailable: { $not: "$isAvailable" } } }] // Toggle availability
    );

    if (result.matchedCount === 0) {
      console.warn(`Business with ID ${id} not found`);
      return res.status(404).json({ success: false, message: "Business not found" });
    }

    console.log(`✅ Business ID ${id} availability updated`);

    return res.status(200).json({ 
      success: true, 
      message: "Business availability updated successfully"
    });

  } catch (error) {
    console.error(`❌ Error updating availability for ID ${req.params.id}:`, error);

    return res.status(500).json({ 
      success: false, 
      message: "Internal server error",
      error: error.message // Debugging info (remove in production)
    });
  }
};

//get all contacts
exports.getContacts = async (req, res) => {
    try {
        const contacts = await Contact.find();
        res.status(200).json({ success: true, contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
//get all emails
exports.getEmails = async (req, res) => {
    try {
        const emails = await Emails.find();
        res.status(200).json({ success: true, emails });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//get all requirements
exports.getRequirements = async (req, res) => {
    try {
        const requirements = await Requirement.find();
        res.status(200).json({ success: true, requirements });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalWorkspaces = await Workspace.countDocuments();
        const totalBusinessCenters = await Business.countDocuments();
        const totalContacts = await Contact.countDocuments();
        const totalEmails = await Emails.countDocuments();
        const totalRequirements = await Requirement.countDocuments();
        const totalPropertiesAvailable = await Business.countDocuments({ isAvailable: true });
        const totalPropertiesUnavailable = await Business.countDocuments({ isAvailable: false });
        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalWorkspaces,
                totalBusinessCenters,
                totalContacts,
                totalEmails,
                totalRequirements,
                totalPropertiesAvailable,
                totalPropertiesUnavailable
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

exports.removeAdmin = async (req, res) => {
    try {
        // Extract email from request body
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: "User does not exist" });
        }

        // Update the user to remove admin privileges
        const result = await User.updateOne(
            { email }, // Filter condition
            { $set: { isAdmin: false } } // Update object
        );

        res.status(200).json({ success: true, message: "Admin privileges removed successfully", result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
