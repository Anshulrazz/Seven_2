const express = require('express');
const { createWorkspace, getWorkspaces, getWorkspaceById } = require('../cantroller/workspace');
const { createResidential, getResidentialById, deleteResidential,getAllResidential,updateResidential } = require('../cantroller/res');
const router = express.Router();

router.post('/workspace', createWorkspace);
router.get('/workspace', getWorkspaces);
router.get('/workspace/:id', getWorkspaceById);
router.post('/residential', createResidential);
router.get('/residential', getAllResidential);
router.get('/residential/:id', getResidentialById);
router.delete('/residential/:id', deleteResidential);
router.put('/residential/:id', updateResidential); // Assuming you have an updateResidential function

module.exports = router;

	
