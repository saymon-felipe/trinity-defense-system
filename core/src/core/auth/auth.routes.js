const express = require('express');
const router = express.Router();
const authService = require('./auth.service');
const { verifyToken } = require('../../shared/middlewares/auth.middleware');

router.post('/register', async (req, res) => {
  try {
    const { username, password, role, accessLevel } = req.body;
    const newUser = await authService.registerUser(username, password, role, accessLevel);
    res.status(201).json({ status: 'SUCCESS', data: newUser });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const authData = await authService.login(username, password);
    res.status(200).json({ status: 'SUCCESS', data: authData });
  } catch (error) {
    res.status(401).json({ status: 'ERROR', message: error.message });
  }
});

router.get('/me', verifyToken, async (req, res) => {
  res.status(200).json({ 
    status: 'SUCCESS', 
    data: { 
      id: req.user.id, 
      username: req.user.username, 
      role: req.user.role, 
      access_level: req.user.access_level 
    } 
  });
});

module.exports = router;