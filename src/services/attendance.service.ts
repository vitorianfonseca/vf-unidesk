import { supabase } from '@/integrations/supabase/client';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Attendance {
  id: string;
  user_id: string;
  subject_id: string;
  date: string;
  status: AttendanceStatus;
  notes: string | null;
  created_at: string;
}

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number; // percentage
}

export const attendanceService = {
  // Get all attendance records for the current user
  async getAll(): Promise<Attendance[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .order('date', { ascending: false });

    if (error) throw error;
    return data as Attendance[];
  },

  // Get attendance for a specific subject
  async getBySubject(subjectId: string): Promise<Attendance[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('subject_id', subjectId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data as Attendance[];
  },

  // Get single attendance by id
  async getById(id: string): Promise<Attendance | null> {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Attendance | null;
  },

  // Create new attendance record
  async create(attendance: Omit<Attendance, 'id' | 'created_at' | 'user_id'>): Promise<Attendance> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('attendance')
      .insert({
        ...attendance,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Attendance;
  },

  // Update attendance
  async update(id: string, updates: Partial<Attendance>): Promise<Attendance> {
    const { data, error } = await supabase
      .from('attendance')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Attendance;
  },

  // Delete attendance
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('attendance')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Calculate attendance statistics for a subject
  calculateStats(records: Attendance[]): AttendanceStats {
    const total = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const late = records.filter(r => r.status === 'late').length;
    const excused = records.filter(r => r.status === 'excused').length;

    // Attendance rate = (present + late) / (total - excused) * 100
    const validTotal = total - excused;
    const attendanceRate = validTotal > 0
      ? Math.round(((present + late) / validTotal) * 100)
      : 100;

    return {
      total,
      present,
      absent,
      late,
      excused,
      attendanceRate,
    };
  },

  // Subscribe to attendance changes for real-time updates
  subscribeToChanges(userId: string, callback: () => void) {
    return supabase
      .channel('attendance-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
