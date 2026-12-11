const { supabase } = require('../config/supabase');

class User {
    static async findByPhone(phone) {
        const trimmedPhone = phone ? phone.replace(/\s+/g, '') : '';
        const { data, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at')
            .eq('phone', trimmedPhone)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }

    static async findForAuthentication(phone) {
        const trimmedPhone = phone ? phone.replace(/\s+/g, '') : '';
        const { data, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at, password_hash, is_active')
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
                location: userData.location || null,
                password_hash: userData.passwordHash
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async findAll(includeInactive = false) {
        let query = supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at, is_active')
            .order('created_at', { ascending: false });
        if (!includeInactive) query = query.eq('is_active', true);
        const { data, error } = await query;
        if (error) throw error;
        return data || [];
    }

    static async findById(id) {
        const { data, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at, is_active')
            .eq('id', id)
            .maybeSingle();
        if (error) throw error;
        return data || null;
    }

    static async findAllByRole(role) {
        const { data, error } = await supabase
            .from('users')
            .select('id, name, phone, email, role, location, created_at, is_active')
            .eq('role', role)
            .eq('is_active', true);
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
        if (userData.passwordHash !== undefined) updatePayload.password_hash = userData.passwordHash;
        if (userData.isActive !== undefined) updatePayload.is_active = userData.isActive;

        const { data, error } = await supabase
            .from('users')
            .update(updatePayload)
            .eq('id', id)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async deactivate(id) {
        const { data, error } = await supabase
            .from('users')
            .update({ is_active: false })
            .eq('id', id)
            .select('id');
        if (error) throw error;
        return data && data.length > 0;
    }
}

module.exports = User;
