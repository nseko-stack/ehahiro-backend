const { supabase } = require('../config/supabase');
const { verifySession } = require('../config/jwt');

const auth = async (req, res, next) => {
    try {
        const header = req.header('Authorization');
        if (!header) return res.status(401).json({ error: 'No token provided' });

        const token = header.replace(/^Bearer\s+/i, '');
        if (!token) return res.status(401).json({ error: 'No token provided' });

        const decoded = verifySession(token);
        const { data: user, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at, is_active')
            .eq('id', decoded.id)
            .maybeSingle();

        if (error || !user) return res.status(401).json({ error: 'User not found' });
        if (user.is_active === false) {
            return res.status(401).json({ error: 'Account is deactivated' });
        }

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
