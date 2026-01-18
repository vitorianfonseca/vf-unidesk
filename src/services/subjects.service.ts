
import { supabase } from '@/integrations/supabase/client';
import type { Subject } from '@/types/subjects';

export const subjectsService = {
	async getAll(): Promise<Subject[]> {
		const { data, error } = await supabase
			.from('subjects')
			.select('*')
			.order('created_at', { ascending: false });
		if (error) throw error;
		return data || [];
	},

	async getById(id: string): Promise<Subject | null> {
		const { data, error } = await supabase
			.from('subjects')
			.select('*')
			.eq('id', id)
			.single();
		if (error) throw error;
		return data || null;
	},

	async getByCode(code: string): Promise<Subject | null> {
		const { data, error } = await supabase
			.from('subjects')
			.select('*')
			.eq('code', code)
			.single();
		if (error) throw error;
		return data || null;
	},

	async create(subject: Omit<Subject, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Subject> {
		// Obter o user_id do usuário autenticado
		const { data: authData, error: authError } = await supabase.auth.getUser();
		if (authError || !authData?.user?.id) throw authError || new Error('Usuário não autenticado');
		const user_id = authData.user.id;

		const subjectWithUser = { ...subject, user_id };
		const { data, error } = await supabase
			.from('subjects')
			.insert([subjectWithUser])
			.select()
			.single();
		if (error) throw error;
		return data;
	},

	async update(id: string, updates: Partial<Subject>): Promise<Subject> {
		const { data, error } = await supabase
			.from('subjects')
			.update(updates)
			.eq('id', id)
			.select()
			.single();
		if (error) throw error;
		return data;
	},

	async delete(id: string): Promise<void> {
		const { error } = await supabase
			.from('subjects')
			.delete()
			.eq('id', id);
		if (error) throw error;
	},

	subscribeToChanges(userId: string, callback: () => void) {
		// Real-time subscription (if enabled in Supabase)
		return supabase
			.channel('public:subjects')
			.on('postgres_changes', { event: '*', schema: 'public', table: 'subjects', filter: `user_id=eq.${userId}` }, callback)
			.subscribe();
	},
};
