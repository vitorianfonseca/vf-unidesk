import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as service from '@/services/institutions.service';

// ==========================================
// HOOKS INSTITUTIONS
// ==========================================

export function useInstitutions() {
  return useQuery({
    queryKey: ['institutions'],
    queryFn: service.getInstitutions,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function useInstitution(id: string | undefined) {
  return useQuery({
    queryKey: ['institutions', id],
    queryFn: () => service.getInstitutionById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}

// ==========================================
// HOOKS COURSES
// ==========================================

export function useCoursesByInstitution(institutionId: string | undefined) {
  return useQuery({
    queryKey: ['courses', 'institution', institutionId],
    queryFn: () => service.getCoursesByInstitution(institutionId!),
    enabled: !!institutionId,
    staleTime: 1000 * 60 * 60,
  });
}

export function useCourse(id: string | undefined) {
  return useQuery({
    queryKey: ['courses', id],
    queryFn: () => service.getCourseById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}

export function useSearchCourses(query: string) {
  return useQuery({
    queryKey: ['courses', 'search', query],
    queryFn: () => service.searchCourses(query),
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 5,
  });
}

// ==========================================
// HOOKS COURSE PLANS (curriculum)
// ==========================================

export function useCoursePlan(courseId: string | undefined) {
  return useQuery({
    queryKey: ['course_plans', courseId],
    queryFn: () => service.getCoursePlanByCourse(courseId!),
    enabled: !!courseId,
    staleTime: 1000 * 60 * 60,
  });
}

export function useCoursePlanUpTo(
  courseId: string | undefined,
  year: number | undefined,
  semester: number | undefined
) {
  return useQuery({
    queryKey: ['course_plans', 'up_to', courseId, year, semester],
    queryFn: () => service.getCoursePlanUpTo(courseId!, year!, semester!),
    enabled: !!courseId && !!year && !!semester,
    staleTime: 1000 * 60 * 60,
  });
}

// ==========================================
// ONBOARDING MUTATION
// ==========================================

export function useCreateSubjectsForUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      courseId,
      currentYear,
      currentSemester,
    }: {
      userId: string;
      courseId: string;
      currentYear: number;
      currentSemester: number;
    }) => {
      return service.createSubjectsForUser(
        userId,
        courseId,
        currentYear,
        currentSemester
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
}

// ==========================================
// Legacy aliases (Portuguese names for backwards compatibility)
// ==========================================
export const useInstituicoes = useInstitutions;
export const useInstituicao = useInstitution;
export const useCursosPorInstituicao = useCoursesByInstitution;
export const useCurso = useCourse;
export const usePesquisarCursos = useSearchCourses;
export const useCadeiras = useCoursePlan;
export const useCadeirasAteAnoSemestre = useCoursePlanUpTo;
export const useCriarCadeirasUtilizador = useCreateSubjectsForUser;
