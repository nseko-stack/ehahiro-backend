const { supabase } = require('../config/supabase');

class Subscription {
    static async create(userId, cropId, marketId) {
        const { data, error } = await supabase
            .from('subscriptions')
            .insert([{ 
                user_id: userId, 
                crop_id: cropId, 
                market_id: marketId 
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async findByUserId(userId) {
        const { data, error } = await supabase
            .from('subscriptions')
            .select('*, crop:crops(id, name), market:markets(id, name, location)')
            .eq('user_id', userId)
            .order('id', { ascending: false });
        if (error) throw error;
        
        return (data || []).map(s => ({
            ...s,
            crop_name: s.crop?.name || '',
            market_name: s.market?.name || '',
            location: s.market?.location || ''
        }));
    }

    static async delete(subscriptionId) {
        const { error } = await supabase
            .from('subscriptions')
            .delete()
            .eq('id', subscriptionId);
        if (error) throw error;
        return true;
    }

    static async findSubscribedUsers(cropId, marketId) {
        const { data, error } = await supabase
            .from('subscriptions')
            .select('user_id, user:users(id, name, phone, is_active)')
            .eq('crop_id', cropId)
            .eq('market_id', marketId);
        if (error) throw error;

        const usersMap = new Map();
        (data || []).forEach(item => {
            if (item.user && item.user.is_active !== false && !usersMap.has(item.user.id)) {
                usersMap.set(item.user.id, {
                    id: item.user.id,
                    name: item.user.name,
                    phone: item.user.phone
                });
            }
        });

        return Array.from(usersMap.values());
    }

    static async exists(userId, cropId, marketId) {
        const { data, error } = await supabase
            .from('subscriptions')
            .select('id')
            .eq('user_id', userId)
            .eq('crop_id', cropId)
            .eq('market_id', marketId)
            .limit(1);
        if (error) throw error;
        return data && data.length > 0;
    }
}

module.exports = Subscription;

