const express = require('express');
const router = express.Router();
const { register, login, logout, myProfile,forgotPassword,resetPassword,getUsers } = require('../cantroller/auth');
const { authMiddleware } = require('../middleware/authMiddleware');


router.get('/users',getUsers);
router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', authMiddleware, myProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset/:token', resetPassword);
router.get("/password/reset/:token", (req, res) => {
    res.sendFile(path.join(__dirname, "../views/index.html"));
  });
module.exports = router;
