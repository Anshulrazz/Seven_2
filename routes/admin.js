const express = require('express');
const router = express.Router();
const { createAdmin, updateAvailability,removeAdmin,getStats, getContacts,getEmails,getRequirements } = require('../cantroller/admin')

router.post('/makeadmin', createAdmin);
router.post('/removeadmin',removeAdmin);
router.get('/getStats', getStats);
router.put('/updateAvailability/:id', updateAvailability);
router.get('/contacts', getContacts);
router.get('/emails', getEmails);
router.get('/requirements', getRequirements);



module.exports = router;

