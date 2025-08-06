const express = require('express');
const { newContact, getContacts,sendEmail } = require('../cantroller/contact');
const { createRequirement, getRequirements } = require('../cantroller/requirment');
const router = express.Router();

router.post('/contact', newContact);
router.get('/contact', getContacts);
router.post('/requirment', createRequirement);
router.get('/requirment', getRequirements);
router.post('/send-mail', sendEmail)

module.exports = router;
