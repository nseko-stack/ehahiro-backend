const { supabase } = require('../config/supabase');

class Crop {
    static async findAll(categoryId = null) {
        let query = supabase
            .from('crops')
            .select('*, category:categories(id, name)');
        if (categoryId !== null) {
            query = query.eq('category_id', categoryId);
        }
        const { data, error } = await query.order('name', { ascending: true });
        if (error) throw error;
        return data || [];
    }

    static async create(cropData) {
        const crop = { name: cropData.name };
        if (cropData.category_id !== undefined) {
            crop.category_id = cropData.category_id;
        }
        const { data, error } = await supabase
            .from('crops')
            .insert([crop])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async update(cropId, cropData) {
        const updatePayload = {};
        if (cropData.name !== undefined) updatePayload.name = cropData.name;
        if (cropData.category_id !== undefined) updatePayload.category_id = cropData.category_id;

        const { data, error } = await supabase
            .from('crops')
            .update(updatePayload)
            .eq('id', cropId)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async delete(cropId) {
        const { error } = await supabase
            .from('crops')
            .delete()
            .eq('id', cropId);
        if (error) throw error;
        return true;
    }

    static async findById(cropId) {
        const { data, error } = await supabase
            .from('crops')
            .select('*, category:categories(id, name)')
            .eq('id', cropId)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }
}

module.exports = Crop;
