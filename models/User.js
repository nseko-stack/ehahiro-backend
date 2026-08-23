const { supabase } = require('../config/supabase');

class User {
    static async findByPhone(phone) {
        const trimmedPhone = phone ? phone.replace(/\s+/g, '') : '';
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('phone', trimmedPhone)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }

    static async create(userData) {
        const trimmedPhone = userData.phone ? userData.phone.replace(/\s+/g, '') : '';
        const { data, error } = await supabase
            .from('users')
            .insert([{
                name: userData.name,
                phone: trimmedPhone,
                email: userData.email || null,
                role: userData.role,
                location: userData.location || null
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async findAll() {
        const { data, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    }

    static async findById(id) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }

    static async findAllByRole(role) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('role', role);
        if (error) throw error;
        return data || [];
    }

    static async update(id, userData) {
        const updatePayload = {};
        if (userData.name !== undefined) updatePayload.name = userData.name;
        if (userData.phone !== undefined) updatePayload.phone = userData.phone.replace(/\s+/g, '');
        if (userData.email !== undefined) updatePayload.email = userData.email;
        if (userData.role !== undefined) updatePayload.role = userData.role;
        if (userData.location !== undefined) updatePayload.location = userData.location;

        const { data, error } = await supabase
            .from('users')
            .update(updatePayload)
            .eq('id', id)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async delete(id) {
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', id);
        if (error) throw error;
        return true;
    }
}

module.exports = User;