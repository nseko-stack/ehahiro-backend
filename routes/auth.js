const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { signSession } = require('../config/jwt');
const {
    isValidPassword,
    hashPassword,
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_BYTES
} = require('../config/password');
const router = express.Router();

router.post('/register', async (req, res) => {
    try {
        const { name, phone, password, location, email } = req.body;
        if (!name || typeof phone !== 'string' || !isValidPassword(password)) {
            return res.status(400).json({
                error: `Name, phone number and a password of at least ${PASSWORD_MIN_LENGTH} characters (maximum ${PASSWORD_MAX_BYTES} UTF-8 bytes) are required`
            });
        }

        const trimmedPhone = phone.replace(/\s+/g, '');

        // Check if user exists
        const existingUser = await User.findByPhone(trimmedPhone);
        if (existingUser) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        const passwordHash = await hashPassword(password);
        const userId = await User.create({
            name,
            phone: trimmedPhone,
            role: 'farmer',
            passwordHash,
            location: location || '',
            email: email || ''
        });

        const createdUser = await User.findById(userId);
        const token = signSession(userId);

        res.status(201).json({
            token,
            user: createdUser || { id: userId, name, phone: trimmedPhone, role: 'farmer', location, email }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { phone, password } = req.body;
        if (typeof phone !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ error: 'Phone number and password are required' });
        }
        if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
            return res.status(401).json({ error: 'Invalid phone number or password' });
        }

        const trimmedPhone = phone.replace(/\s+/g, '');
        const user = await User.findForAuthentication(trimmedPhone);

        if (!user || user.is_active === false || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: 'Invalid phone number or password' });
        }

        const token = signSession(user.id);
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
