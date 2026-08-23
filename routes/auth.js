const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'agri-price-tracker-super-secret-jwt-key-2024';

router.post('/register', async (req, res) => {
    try {
        const { name, phone, role, location, email } = req.body;
        if (!name || !phone) {
            return res.status(400).json({ error: 'Name and phone number are required' });
        }

        const trimmedPhone = phone.replace(/\s+/g, '');
        
        // Check if user exists
        const existingUser = await User.findByPhone(trimmedPhone);
        if (existingUser) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        const userRole = role || 'farmer';
        const userId = await User.create({ 
            name, 
            phone: trimmedPhone, 
            role: userRole, 
            location: location || '', 
            email: email || '' 
        });

        const createdUser = await User.findById(userId);
        const token = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
        
        res.status(201).json({ 
            token, 
            user: createdUser || { id: userId, name, phone: trimmedPhone, role: userRole, location, email } 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { phone } = req.body;
        if (!phone) {
            return res.status(400).json({ error: 'Phone number is required' });
        }

        const trimmedPhone = phone.replace(/\s+/g, '');
        console.log('Login attempt with phone:', trimmedPhone);
        const user = await User.findByPhone(trimmedPhone);
        
        if (!user) {
            return res.status(400).json({ error: 'Invalid phone number or user not registered' });
        }

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            token, 
            user: { 
                id: user.id, 
                name: user.name, 
                phone: user.phone, 
                role: user.role, 
                location: user.location, 
                email: user.email 
            } 
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(400).json({ error: error.message });
    }
});

// Get current user profile
router.get('/me', auth, async (req, res) => {
    try {
        res.json({ user: req.user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;