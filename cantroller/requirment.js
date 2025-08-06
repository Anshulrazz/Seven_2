const Requirement = require('../models/Requirment');

// Controller to create a new requirement
exports.createRequirement = async (req, res) => {
    try {
        const { name, company, email, message, budget, location, moveInDate, phone, requirementType, seatingCapacity, workspaceType } = req.body;
        const requirement = await Requirement.create({ name, company, email, message, budget, location, moveInDate, phone, requirementType, seatingCapacity, workspaceType });
        res.status(201).json(requirement)
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Controller to get all requirements
exports.getRequirements = async (req, res) => {
    try {
        const requirements = await Requirement.find();
        res.status(200).json(requirements);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


