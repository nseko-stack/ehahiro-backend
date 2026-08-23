const { supabase } = require('../config/supabase');

const formatPrice = (p) => {
    if (!p) return null;
    return {
        ...p,
        crop_name: p.crop?.name || '',
        market_name: p.market?.name || '',
        location: p.market?.location || '',
        agent_name: p.agent?.name || ''
    };
};

class Price {
    static async create(priceData) {
        const { data, error } = await supabase
            .from('prices')
            .insert([{
                crop_id: priceData.crop_id,
                market_id: priceData.market_id,
                price: parseFloat(priceData.price),
                agent_id: priceData.agent_id,
                date: priceData.date || new Date().toISOString()
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async findTodayByCropMarket(cropId, marketId) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const { data, error } = await supabase
            .from('prices')
            .select('*')
            .eq('crop_id', cropId)
            .eq('market_id', marketId)
            .gte('date', startOfDay.toISOString())
            .order('date', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        return data || null;
    }

    static async upsertToday(cropId, marketId, price, agentId) {
        const existing = await this.findTodayByCropMarket(cropId, marketId);
        if (existing) {
            const { error } = await supabase
                .from('prices')
                .update({
                    price: parseFloat(price),
                    agent_id: agentId,
                    date: new Date().toISOString()
                })
                .eq('id', existing.id);
            if (error) throw error;
            return { id: existing.id, updated: true };
        } else {
            const id = await this.create({
                crop_id: cropId,
                market_id: marketId,
                price: parseFloat(price),
                agent_id: agentId
            });
            return { id, updated: false };
        }
    }

    static async findAll() {
        const { data, error } = await supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .order('date', { ascending: false })
            .limit(50);
        if (error) throw error;
        return (data || []).map(formatPrice);
    }

    static async findByCrop(cropId) {
        const { data, error } = await supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .eq('crop_id', cropId)
            .order('date', { ascending: false });
        if (error) throw error;
        return (data || []).map(formatPrice);
    }

    static async findTodaysPrices() {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const { data, error } = await supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .gte('date', startOfDay.toISOString())
            .order('price', { ascending: false });
        if (error) throw error;
        return (data || []).map(formatPrice);
    }

    static async findByAgent(agentId) {
        const { data, error } = await supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .eq('agent_id', agentId)
            .order('date', { ascending: false })
            .limit(20);
        if (error) throw error;
        return (data || []).map(formatPrice);
    }

    static async findHistorical(cropId = null, marketId = null, days = 30) {
        const daysInt = parseInt(days) || 30;
        const pastDate = new Date(Date.now() - daysInt * 24 * 60 * 60 * 1000).toISOString();

        let query = supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .gte('date', pastDate);

        if (cropId) {
            query = query.eq('crop_id', cropId);
        }
        if (marketId) {
            query = query.eq('market_id', marketId);
        }

        const { data, error } = await query.order('date', { ascending: true });
        if (error) throw error;
        return (data || []).map(formatPrice);
    }

    static async update(priceId, price) {
        const { data, error } = await supabase
            .from('prices')
            .update({
                price: parseFloat(price),
                date: new Date().toISOString()
            })
            .eq('id', priceId)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async delete(priceId) {
        const { error } = await supabase
            .from('prices')
            .delete()
            .eq('id', priceId);
        if (error) throw error;
        return true;
    }

    static async findById(priceId) {
        const { data, error } = await supabase
            .from('prices')
            .select('*, crop:crops(id, name), market:markets(id, name, location), agent:users(id, name)')
            .eq('id', priceId)
            .maybeSingle();
        if (error) throw error;
        return formatPrice(data);
    }
}

module.exports = Price;