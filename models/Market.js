const { supabase } = require('../config/supabase');

class Market {
    static async findAll() {
        const { data, error } = await supabase
            .from('markets')
            .select('*')
            .order('name', { ascending: true });
        if (error) throw error;
        return data || [];
    }

    static async create(marketData) {
        const { data, error } = await supabase
            .from('markets')
            .insert([{
                name: marketData.name,
                location: marketData.location || null
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async update(marketId, marketData) {
        const updatePayload = {};
        if (marketData.name !== undefined) updatePayload.name = marketData.name;
        if (marketData.location !== undefined) updatePayload.location = marketData.location;

        const { data, error } = await supabase
            .from('markets')
            .update(updatePayload)
            .eq('id', marketId)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async delete(marketId) {
        const { error } = await supabase
            .from('markets')
            .delete()
            .eq('id', marketId);
        if (error) throw error;
        return true;
    }

    static async findById(marketId) {
        const { data, error } = await supabase
            .from('markets')
            .select('*')
            .eq('id', marketId)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }
}

module.exports = Market;

