import { supabase } from '@/integrations/supabase/client';
import type { Summary, SummaryOptions } from '@/types/ai.types';
import { logger } from '@/lib/logger';

/**
 * Summaries Service
 * Handles CRUD operations for AI-generated summaries
 */

export interface CreateSummaryDto {
  noteId: string;
  content: string;
  style: SummaryOptions['style'];
  length: SummaryOptions['length'];
}

/**
 * Get all summaries for a note
 */
export async function getSummariesByNote(noteId: string): Promise<Summary[]> {
  try {
    const { data, error } = await supabase
      .from('ai_summaries')
      .select('*')
      .eq('note_id', noteId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      noteId: row.note_id,
      content: row.summary,
      style: row.style,
      length: row.length,
      createdAt: row.created_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch summaries', error);
    throw error;
  }
}

/**
 * Get the most recent summary for a note with specific options
 */
export async function getLatestSummary(
  noteId: string,
  options: SummaryOptions
): Promise<Summary | null> {
  try {
    const { data, error } = await supabase
      .from('ai_summaries')
      .select('*')
      .eq('note_id', noteId)
      .eq('style', options.style)
      .eq('length', options.length)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw error;
    }

    return {
      id: data.id,
      noteId: data.note_id,
      content: data.summary,
      style: data.style,
      length: data.length,
      createdAt: data.created_at,
    };
  } catch (error) {
    logger.error('Failed to fetch latest summary', error);
    return null;
  }
}

/**
 * Create a new summary
 */
export async function createSummary(dto: CreateSummaryDto): Promise<Summary> {
  try {
    const { data, error } = await supabase
      .from('ai_summaries')
      .insert({
        note_id: dto.noteId,
        summary: dto.content,
        style: dto.style,
        length: dto.length,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      noteId: data.note_id,
      content: data.summary,
      style: data.style,
      length: data.length,
      createdAt: data.created_at,
    };
  } catch (error) {
    logger.error('Failed to create summary', error);
    throw error;
  }
}

/**
 * Delete a summary
 */
export async function deleteSummary(summaryId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('ai_summaries')
      .delete()
      .eq('id', summaryId);

    if (error) throw error;
  } catch (error) {
    logger.error('Failed to delete summary', error);
    throw error;
  }
}
