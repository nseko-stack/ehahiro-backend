const { supabase } = require('../config/supabase');

class Notification {
    static async create(userId, message, type = 'in_app') {
        const { data, error } = await supabase
            .from('notifications')
            .insert([{
                user_id: userId,
                message,
                type,
                is_read: false,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();
        if (error) throw error;
        return data.id;
    }

    static async findByUserId(userId) {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(50);
        if (error) throw error;
        return data || [];
    }

    static async markAsRead(notificationId, userId) {
        const { data, error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', notificationId)
            .eq('user_id', userId)
            .select();
        if (error) throw error;
        return data && data.length > 0;
    }

    static async markAllAsRead(userId) {
        const { data, error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('is_read', false)
            .select();
        if (error) throw error;
        return data ? data.length : 0;
    }

    static async getUnreadCount(userId) {
        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);
        if (error) throw error;
        return count || 0;
    }

    static async createBulk(userIds, message, type = 'in_app') {
        if (!userIds || userIds.length === 0) return [];
        const rows = userIds.map(uid => ({
            user_id: uid,
            message,
            type,
            is_read: false,
            created_at: new Date().toISOString()
        }));

        const { data, error } = await supabase
            .from('notifications')
            .insert(rows)
            .select();
        if (error) throw error;
        return data || [];
    }
}

module.exports = Notification;