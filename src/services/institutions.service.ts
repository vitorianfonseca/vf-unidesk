import { supabase } from '@/integrations/supabase/client';
import type { Instituicao, Curso, Cadeira, CadeirasPorSemestre } from '@/types/institutions';

// ==========================================
// INSTITUIÇÕES
// ==========================================

export async function getInstituicoes(): Promise<Instituicao[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('instituicoes')
    .select('*')
    .eq('ativo', true)
    .order('nome');
  
  if (error) throw error;
  return (data || []) as Instituicao[];
}

export async function getInstituicoesPorTipo(tipo: Instituicao['tipo']): Promise<Instituicao[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('instituicoes')
    .select('*')
    .eq('tipo', tipo)
    .eq('ativo', true)
    .order('nome');
  
  if (error) throw error;
  return (data || []) as Instituicao[];
}

export async function getInstituicaoPorId(id: string): Promise<Instituicao | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('instituicoes')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Instituicao | null;
}

// ==========================================
// CURSOS
// ==========================================

export async function getCursosPorInstituicao(instituicaoId: string): Promise<Curso[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cursos')
    .select('*')
    .eq('instituicao_id', instituicaoId)
    .eq('ativo', true)
    .order('nome');
  
  if (error) throw error;
  return (data || []) as Curso[];
}

export async function getCursoPorId(id: string): Promise<Curso | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cursos')
    .select(`
      *,
      instituicao:instituicoes(*)
    `)
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Curso | null;
}

export async function pesquisarCursos(query: string): Promise<Curso[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cursos')
    .select(`
      *,
      instituicao:instituicoes(nome, sigla)
    `)
    .or(`nome.ilike.%${query}%,codigo_curso.ilike.%${query}%`)
    .eq('ativo', true)
    .limit(20);
  
  if (error) throw error;
  return (data || []) as Curso[];
}

// ==========================================
// CADEIRAS
// ==========================================

export async function getCadeirasPorCurso(cursoId: string): Promise<Cadeira[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cadeiras')
    .select('*')
    .eq('curso_id', cursoId)
    .eq('ativa', true)
    .order('ano_curricular')
    .order('semestre')
    .order('nome');
  
  if (error) throw error;
  return (data || []) as Cadeira[];
}

export async function getCadeirasPorAnoSemestre(
  cursoId: string, 
  ano: number, 
  semestre: 1 | 2
): Promise<Cadeira[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cadeiras')
    .select('*')
    .eq('curso_id', cursoId)
    .eq('ano_curricular', ano)
    .eq('semestre', semestre)
    .eq('ativa', true)
    .order('nome');
  
  if (error) throw error;
  return (data || []) as Cadeira[];
}

export async function getCadeirasAteAnoSemestre(
  cursoId: string, 
  ano: number, 
  semestre: 1 | 2
): Promise<Cadeira[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('cadeiras')
    .select('*')
    .eq('curso_id', cursoId)
    .eq('ativa', true)
    .order('ano_curricular')
    .order('semestre')
    .order('nome');
  
  if (error) throw error;
  
  const todasCadeiras = (data || []) as Cadeira[];
  
  // Filtrar: ano < ano OU (ano = ano E semestre <= semestre)
  return todasCadeiras.filter(cadeira => {
    if (cadeira.ano_curricular < ano) return true;
    if (cadeira.ano_curricular === ano && cadeira.semestre <= semestre) return true;
    return false;
  });
}

// Organiza cadeiras por semestre
export function organizarCadeirasPorSemestre(cadeiras: Cadeira[]): CadeirasPorSemestre[] {
  const agrupadas = new Map<string, Cadeira[]>();
  
  for (const cadeira of cadeiras) {
    const key = `${cadeira.ano_curricular}-${cadeira.semestre}`;
    if (!agrupadas.has(key)) {
      agrupadas.set(key, []);
    }
    agrupadas.get(key)!.push(cadeira);
  }
  
  const resultado: CadeirasPorSemestre[] = [];
  for (const [key, lista] of agrupadas) {
    const [ano, semestre] = key.split('-').map(Number);
    resultado.push({
      ano,
      semestre: semestre as 1 | 2,
      cadeiras: lista
    });
  }
  
  return resultado.sort((a, b) => {
    if (a.ano !== b.ano) return a.ano - b.ano;
    return a.semestre - b.semestre;
  });
}

// ==========================================
// ONBOARDING - Criar cadeiras para utilizador
// ==========================================

export async function criarCadeirasParaUtilizador(
  userId: string,
  cursoId: string,
  anoCurricular: number,
  semestreAtual: 1 | 2
): Promise<void> {
  // 1. Obter cadeiras do plano até ao semestre atual
  const cadeiras = await getCadeirasAteAnoSemestre(cursoId, anoCurricular, semestreAtual);
  
  if (cadeiras.length === 0) {
    console.log('Nenhuma cadeira encontrada no plano curricular');
    return;
  }
  
  // 2. Criar subjects na tabela do utilizador
  const subjectsToCreate = cadeiras.map(c => ({
    user_id: userId,
    name: c.nome,
    abbreviation: c.codigo || c.nome.substring(0, 4).toUpperCase(),
    code: c.codigo,
    professor: null,
    color: getCorPorArea(c.area_cientifica),
    year: c.ano_curricular,
    semester: c.semestre,
    ects: c.ects,
  }));
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('subjects')
    .insert(subjectsToCreate);
  
  if (error) {
    console.error('Erro ao criar cadeiras:', error);
    throw error;
  }
  
  console.log(`${subjectsToCreate.length} cadeiras criadas para o utilizador`);
}

// Cores default por área
function getCorPorArea(area?: string): string {
  const cores: Record<string, string> = {
    'Programação': '#3B82F6',
    'Matemática': '#8B5CF6',
    'Física': '#F59E0B',
    'Sistemas': '#10B981',
    'Redes': '#06B6D4',
    'IA': '#EC4899',
    'Dados': '#6366F1',
    'Web': '#F97316',
    'Segurança': '#EF4444',
    'Fundamentos': '#6B7280',
    'Gestão': '#84CC16',
    'Economia': '#22C55E',
    'Engenharia': '#14B8A6',
  };
  
  return cores[area || ''] || '#6366F1';
}
