import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

// Types based on English column names.
// NOTE: the columns below marked optional (abbreviation, type, city, district,
// website, email, phone, address, codigo_dges, is_active, duration_semesters,
// total_credits, code, scientific_area) do NOT exist on the current
// `institutions`/`courses` tables per src/integrations/supabase/types.ts
// (confirmed against supabase/migrations/20260116000000_initial_schema.sql).
// They are kept optional — instead of removed — because a separate migration
// file (20260118000001_normalize_columns_to_english.sql) references them,
// which suggests either a schema that was planned but never applied, or a
// live schema the generated types haven't caught up with. Either way, this
// can't be resolved without Supabase dashboard access, so they're left
// optional rather than guessed at. See task-5-6-report.md.
export interface Institution {
  id: string;
  name: string;
  abbreviation?: string | null;
  type?: string | null;
  city?: string | null;
  district?: string | null;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  codigo_dges?: string | null;
  logo_url?: string | null;
  slug?: string | null;
  country?: string | null;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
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
  is_active?: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  institution?: Institution;
}

export interface CoursePlan {
  id: string;
  course_id: string | null;
  subject_code: string;
  subject_name: string;
  credits: number | null;
  semester: number | null;
  year: number | null;
  is_mandatory: boolean | null;
  prerequisites: string[] | null;
  created_at: string;
  updated_at: string;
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
// COURSE PLANS (curriculum)
// ==========================================

export async function getCoursePlanByCourse(courseId: string): Promise<CoursePlan[]> {
  const { data, error } = await supabase
    .from('course_plans')
    .select('*')
    .eq('course_id', courseId)
    .order('year')
    .order('semester')
    .order('subject_name');

  if (error) throw error;
  return (data || []) as CoursePlan[];
}

export async function getCoursePlanUpTo(
  courseId: string,
  year: number,
  semester: number
): Promise<CoursePlan[]> {
  const { data, error } = await supabase
    .from('course_plans')
    .select('*')
    .eq('course_id', courseId)
    .order('year')
    .order('semester')
    .order('subject_name');

  if (error) throw error;

  const allPlans = (data || []) as CoursePlan[];

  return allPlans.filter(plan => {
    if ((plan.year || 0) < year) return true;
    if ((plan.year || 0) === year && (plan.semester || 0) <= semester) return true;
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
    const base = slugify(plan.subject_name);
    let slug = base;
    let counter = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${counter++}`;
    usedSlugs.add(slug);
    return {
      user_id: userId,
      name: plan.subject_name,
      slug,
      abbreviation: plan.subject_code || plan.subject_name.substring(0, 4).toUpperCase(),
      code: plan.subject_code,
      credits: plan.credits,
      semester: plan.semester,
      academic_year: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
      color: getColorForSubject(plan.subject_name),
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
