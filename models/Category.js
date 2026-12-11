const { supabase } = require('../config/supabase');

class Category {
    static async findAll() {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name', { ascending: true });
        if (error) throw error;
        return data || [];
    }

    static async findById(categoryId) {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .eq('id', categoryId)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }

    static async create(categoryData) {
        const { data, error } = await supabase
            .from('categories')
            .insert([{ name: categoryData.name.trim() }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async update(categoryId, categoryData) {
        const { data, error } = await supabase
            .from('categories')
            .update({ name: categoryData.name.trim() })
            .eq('id', categoryId)
            .select('id');
        if (error) throw error;
        return data && data.length > 0;
    }

    static async delete(categoryId) {
        const { data, error } = await supabase
            .from('categories')
            .delete()
            .eq('id', categoryId)
            .select('id');
        if (error) throw error;
        return data && data.length > 0;
    }
}

module.exports = Category;
