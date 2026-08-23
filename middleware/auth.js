const jwt = require('jsonwebtoken');
const { supabase } = require('../config/supabase');

const JWT_SECRET = process.env.JWT_SECRET || 'agri-price-tracker-super-secret-jwt-key-2024';

const auth = async (req, res, next) => {
    try {
        const header = req.header('Authorization');
        if (!header) return res.status(401).json({ error: 'No token provided' });

        const token = header.replace(/^Bearer\s+/i, '');
        if (!token) return res.status(401).json({ error: 'No token provided' });

        const decoded = jwt.verify(token, JWT_SECRET);
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', decoded.id)
            .maybeSingle();
            
        if (error || !user) return res.status(401).json({ error: 'User not found' });
        
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};

const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: `Role ${req.user ? req.user.role : 'unknown'} not authorized` });
        }
        next();
    };
};

module.exports = { auth, requireRole };