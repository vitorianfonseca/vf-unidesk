import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

// Types mirror the generated `institutions`/`courses`/`course_subjects` rows
// in src/integrations/supabase/types.ts, which is the source of truth for
// the real schema (regenerated from the live database).
export interface Institution {
  id: string;
  name: string;
  abbreviation?: string | null;
  type: string;
  city: string;
  district?: string | null;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  codigo_dges?: string | null;
  logo_url?: string | null;
  slug?: string | null;
  country?: string | null;
  is_active?: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Course {
  id: string;
  institution_id: string | null;
  name: string;
  slug?: string | null;
  degree_level?: string | null;
  duration_semesters?: number | null;
  total_credits?: number | null;
  code?: string | null;
  scientific_area?: string | null;
  is_active?: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  // Joined data
  institution?: Institution;
}

// `course_plans` was dropped (see migration 20260116000002_pt_schema.sql);
// the curriculum data now lives in `course_subjects`.
export interface CoursePlan {
  id: string;
  course_id: string;
  code: string | null;
  name: string;
  ects: number;
  semester: number;
  curriculum_year: number;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

// ==========================================
// INSTITUTIONS
// ==========================================

export async function getInstitutions(): Promise<Institution[]> {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return (data || []) as Institution[];
}

export async function getInstitutionById(id: string): Promise<Institution | null> {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data as Institution | null;
}

export async function getInstitutionBySlug(slug: string): Promise<Institution | null> {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data as Institution | null;
}

// ==========================================
// COURSES
// ==========================================

export async function getCoursesByInstitution(institutionId: string): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('institution_id', institutionId)
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return (data || []) as Course[];
}

export async function getCourseById(id: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      institution:institutions(*)
    `)
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data as Course | null;
}

// The institution join here only selects `name` (not `*`), so the result
// carries a partial Institution — not the full Course['institution'] shape.
export type CourseSearchResult = Omit<Course, 'institution'> & {
  institution: Pick<Institution, 'name'> | null;
};

export async function searchCourses(query: string): Promise<CourseSearchResult[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      institution:institutions(name)
    `)
    .ilike('name', `%${query}%`)
    .eq('is_active', true)
    .limit(20);

  if (error) throw error;
  return data || [];
}

// ==========================================
// COURSE PLANS (curriculum) — backed by `course_subjects`
// ==========================================

export async function getCoursePlanByCourse(courseId: string): Promise<CoursePlan[]> {
  const { data, error } = await supabase
    .from('course_subjects')
    .select('*')
    .eq('course_id', courseId)
    .order('curriculum_year')
    .order('semester')
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function getCoursePlanUpTo(
  courseId: string,
  year: number,
  semester: number
): Promise<CoursePlan[]> {
  const { data, error } = await supabase
    .from('course_subjects')
    .select('*')
    .eq('course_id', courseId)
    .order('curriculum_year')
    .order('semester')
    .order('name');

  if (error) throw error;

  const allPlans = data || [];

  return allPlans.filter(plan => {
    if (plan.curriculum_year < year) return true;
    if (plan.curriculum_year === year && plan.semester <= semester) return true;
    return false;
  });
}

// ==========================================
// ONBOARDING - Create subjects for user
// ==========================================

export async function createSubjectsForUser(
  userId: string,
  courseId: string,
  currentYear: number,
  currentSemester: number
): Promise<void> {
  const coursePlans = await getCoursePlanUpTo(courseId, currentYear, currentSemester);

  if (coursePlans.length === 0) {
    return;
  }

  const slugify = (name: string) => name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'cadeira';

  const usedSlugs = new Set<string>();
  const subjectsToCreate = coursePlans.map(plan => {
    const base = slugify(plan.name);
    let slug = base;
    let counter = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${counter++}`;
    usedSlugs.add(slug);
    return {
      user_id: userId,
      name: plan.name,
      slug,
      abbreviation: plan.code || plan.name.substring(0, 4).toUpperCase(),
      code: plan.code,
      credits: plan.ects,
      semester: plan.semester,
      academic_year: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
      color: getColorForSubject(plan.name),
    };
  });

  const { error } = await supabase
    .from('subjects')
    .insert(subjectsToCreate);

  if (error) {
    logger.error('Error creating subjects', error);
    throw error;
  }
}

function getColorForSubject(name: string): string {
  const colors = [
    '#3B82F6', '#8B5CF6', '#F59E0B', '#10B981', '#06B6D4',
    '#EC4899', '#6366F1', '#F97316', '#EF4444', '#14B8A6',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

// ==========================================
// Legacy exports (Portuguese names for backwards compatibility)
// ==========================================
export type Instituicao = Institution;
export type Curso = Course;

export const getInstituicoes = getInstitutions;
export const getInstituicaoPorId = getInstitutionById;
export const getCursosPorInstituicao = getCoursesByInstitution;
export const getCursoPorId = getCourseById;
export const pesquisarCursos = searchCourses;
export const criarCadeirasParaUtilizador = createSubjectsForUser;
