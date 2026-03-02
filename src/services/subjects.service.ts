
import { supabase } from '@/integrations/supabase/client';
import type { Subject } from '@/types/subjects';

function generateSlug(name: string): string {
	return name
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '') // strip diacritics
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '') || 'cadeira';
}

async function uniqueSlug(name: string, userId: string, excludeId?: string): Promise<string> {
	const base = generateSlug(name);
	let candidate = base;
	let counter = 2;
	while (true) {
		let query = supabase
			.from('subjects')
			.select('id')
			.eq('user_id', userId)
			.eq('slug', candidate);
		if (excludeId) query = query.neq('id', excludeId);
		const { data } = await query.maybeSingle();
		if (!data) return candidate;
		candidate = `${base}-${counter++}`;
	}
}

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

	async getBySlug(slug: string): Promise<Subject | null> {
		const { data, error } = await supabase
			.from('subjects')
			.select('*')
			.eq('slug', slug)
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

	async create(subject: Omit<Subject, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'slug'>): Promise<Subject> {
		const { data: authData, error: authError } = await supabase.auth.getUser();
		if (authError || !authData?.user?.id) throw authError || new Error('Usuário não autenticado');
		const user_id = authData.user.id;
		const slug = await uniqueSlug(subject.name, user_id);
		const { data, error } = await supabase
			.from('subjects')
			.insert([{ ...subject, user_id, slug }])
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
		return supabase
			.channel('public:subjects')
			.on('postgres_changes', { event: '*', schema: 'public', table: 'subjects', filter: `user_id=eq.${userId}` }, callback)
			.subscribe();
	},
};
