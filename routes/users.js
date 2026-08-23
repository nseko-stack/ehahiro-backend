const express = require('express');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');
const { supabase } = require('../config/supabase');
const router = express.Router();

router.get('/', auth, requireRole(['admin']), async (req, res) => {
    try {
        const users = await User.findAll();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/stats', auth, requireRole(['admin']), async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const startOfDayIso = startOfDay.toISOString();

        // 1. Total farmers count
        const { count: totalFarmers } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'farmer');

        // 2. Total agents count
        const { count: totalAgents } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'agent');

        // 3. Prices recorded today count
        const { count: totalPricesToday } = await supabase
            .from('prices')
            .select('*', { count: 'exact', head: true })
            .gte('date', startOfDayIso);

        // 4. SMS sent today count
        const { count: smsSentToday } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('type', 'sms')
            .gte('created_at', startOfDayIso);

        // 5. Avg Maize Price today (or latest if none today)
        const { data: maizeCrop } = await supabase
            .from('crops')
            .select('id')
            .ilike('name', 'maize')
            .maybeSingle();

        let avgMaizePrice = 0;
        if (maizeCrop) {
            let { data: maizePrices } = await supabase
                .from('prices')
                .select('price')
                .eq('crop_id', maizeCrop.id)
                .gte('date', startOfDayIso);

            if (!maizePrices || maizePrices.length === 0) {
                // Fallback to recent maize prices if no prices logged yet today
                const recent = await supabase
                    .from('prices')
                    .select('price')
                    .eq('crop_id', maizeCrop.id)
                    .order('date', { ascending: false })
                    .limit(10);
                maizePrices = recent.data || [];
            }

            if (maizePrices.length > 0) {
                const total = maizePrices.reduce((sum, p) => sum + parseFloat(p.price || 0), 0);
                avgMaizePrice = Math.round(total / maizePrices.length);
            }
        }
        
        res.json({
            totalFarmers: totalFarmers || 0,
            totalAgents: totalAgents || 0,
            totalPricesToday: totalPricesToday || 0,
            smsSentToday: smsSentToday || 0,
            avgMaizePrice
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get recent activity (ADMIN only)
router.get('/activity', auth, requireRole(['admin']), async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        
        // 1. Get recent user registrations
        const { data: usersData } = await supabase
            .from('users')
            .select('id, name, role, created_at')
            .order('created_at', { ascending: false })
            .limit(limit);
        
        // 2. Get recent price updates
        const { data: pricesData } = await supabase
            .from('prices')
            .select('id, price, date, crop:crops(name), market:markets(name), agent:users(name)')
            .order('date', { ascending: false })
            .limit(limit);
        
        // 3. Get recent notifications
        const { data: notificationsData } = await supabase
            .from('notifications')
            .select('id, message, type, created_at, user:users(name)')
            .order('created_at', { ascending: false })
            .limit(limit);
        
        // Format and combine
        const newUsers = (usersData || []).map(u => ({
            id: `user_${u.id}`,
            name: u.name,
            role: u.role,
            type: 'user_registration',
            timestamp: u.created_at
        }));

        const priceUpdates = (pricesData || []).map(p => ({
            id: `price_${p.id}`,
            crop_name: p.crop?.name || '',
            market_name: p.market?.name || '',
            price: p.price,
            agent_name: p.agent?.name || '',
            type: 'price_update',
            timestamp: p.date
        }));

        const notifications = (notificationsData || []).map(n => ({
            id: `notif_${n.id}`,
            message: n.message,
            notification_type: n.type,
            user_name: n.user?.name || '',
            type: 'notification',
            timestamp: n.created_at
        }));

        const activities = [...newUsers, ...priceUpdates, ...notifications]
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
        
        res.json(activities);
    } catch (error) {
        console.error('Activity error:', error);
        res.status(500).json({ error: error.message });
    }
});


router.delete('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        await User.delete(id);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { name, phone, email, role, location } = req.body;
        if (!name || !phone || !role) {
            return res.status(400).json({ error: 'Name, phone and role are required' });
        }

        const trimmedPhone = phone.replace(/\s+/g, '');
        const existingUser = await User.findByPhone(trimmedPhone);
        if (existingUser) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        const userId = await User.create({ name, phone: trimmedPhone, email, role, location });
        const createdUser = await User.findById(userId);
        res.status(201).json({ message: 'User created successfully', user: createdUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, role, location } = req.body;
        const trimmedPhone = phone.replace(/\s+/g, '');
        const success = await User.update(id, { name, phone: trimmedPhone, role, location });
        if (!success) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;