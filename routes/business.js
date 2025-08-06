const express = require('express');
const { createBusiness, getBusinesses,countBusinesses, getBusinessById,searchProperty, updateBusinessById, deleteBusinessById } = require('../cantroller/business');
const router = express.Router();

router.get('/', getBusinesses);
router.get('/:id', getBusinessById);
router.post('/', createBusiness);
router.put('/:id', updateBusinessById);
router.delete('/:id', deleteBusinessById);
router.get('/findbyid/:propertyUid', searchProperty); 
router.get('/countall', countBusinesses); 


module.exports = router;