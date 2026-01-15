import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as service from '@/services/institutions.service';
import type { Instituicao, Curso, Cadeira } from '@/types/institutions';

// ==========================================
// HOOKS INSTITUIÇÕES
// ==========================================

export function useInstituicoes() {
  return useQuery({
    queryKey: ['instituicoes'],
    queryFn: service.getInstituicoes,
    staleTime: 1000 * 60 * 60, // 1 hora
  });
}

export function useInstituicoesPorTipo(tipo: Instituicao['tipo']) {
  return useQuery({
    queryKey: ['instituicoes', 'tipo', tipo],
    queryFn: () => service.getInstituicoesPorTipo(tipo),
    staleTime: 1000 * 60 * 60,
  });
}

export function useInstituicao(id: string | undefined) {
  return useQuery({
    queryKey: ['instituicoes', id],
    queryFn: () => service.getInstituicaoPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}

// ==========================================
// HOOKS CURSOS
// ==========================================

export function useCursosPorInstituicao(instituicaoId: string | undefined) {
  return useQuery({
    queryKey: ['cursos', 'instituicao', instituicaoId],
    queryFn: () => service.getCursosPorInstituicao(instituicaoId!),
    enabled: !!instituicaoId,
    staleTime: 1000 * 60 * 60,
  });
}

export function useCurso(id: string | undefined) {
  return useQuery({
    queryKey: ['cursos', id],
    queryFn: () => service.getCursoPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}

export function usePesquisarCursos(query: string) {
  return useQuery({
    queryKey: ['cursos', 'pesquisa', query],
    queryFn: () => service.pesquisarCursos(query),
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 5,
  });
}

// ==========================================
// HOOKS CADEIRAS
// ==========================================

export function useCadeiras(cursoId: string | undefined) {
  return useQuery({
    queryKey: ['cadeiras', cursoId],
    queryFn: () => service.getCadeirasPorCurso(cursoId!),
    enabled: !!cursoId,
    staleTime: 1000 * 60 * 60,
  });
}

export function useCadeirasPorSemestre(cursoId: string | undefined) {
  const { data: cadeiras, ...rest } = useCadeiras(cursoId);
  
  const organizadas = cadeiras 
    ? service.organizarCadeirasPorSemestre(cadeiras)
    : undefined;
  
  return {
    data: organizadas,
    ...rest,
  };
}

export function useCadeirasAteAnoSemestre(
  cursoId: string | undefined,
  ano: number | undefined,
  semestre: 1 | 2 | undefined
) {
  return useQuery({
    queryKey: ['cadeiras', 'ate', cursoId, ano, semestre],
    queryFn: () => service.getCadeirasAteAnoSemestre(cursoId!, ano!, semestre!),
    enabled: !!cursoId && !!ano && !!semestre,
    staleTime: 1000 * 60 * 60,
  });
}

// ==========================================
// ONBOARDING MUTATION
// ==========================================

export function useCriarCadeirasUtilizador() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      userId,
      cursoId,
      anoCurricular,
      semestreAtual,
    }: {
      userId: string;
      cursoId: string;
      anoCurricular: number;
      semestreAtual: 1 | 2;
    }) => {
      return service.criarCadeirasParaUtilizador(
        userId,
        cursoId,
        anoCurricular,
        semestreAtual
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
}

// ==========================================
// ALIAS EM INGLÊS (compatibilidade)
// ==========================================
export const useInstitutions = useInstituicoes;
export const useCoursesByInstitution = useCursosPorInstituicao;
export const useCurriculumUpToYearSemester = useCadeirasAteAnoSemestre;
export const useCreateSubjectsFromCurriculum = useCriarCadeirasUtilizador;
