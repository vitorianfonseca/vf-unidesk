// Tipos para as tabelas - Schema Português

export type TipoInstituicao = 'Universidade Pública' | 'Universidade Privada' | 'Instituto Politécnico' | 'Instituto Universitário';
export type GrauCurso = 'Licenciatura' | 'Mestrado' | 'Mestrado Integrado' | 'Doutoramento' | 'CTeSP' | 'Pós-Graduação';
export type TipoCadeira = 'Obrigatória' | 'Optativa' | 'Livre' | 'Estágio' | 'Dissertação' | 'Projeto';
export type RegimeCurso = 'Diurno' | 'Noturno' | 'Pós-Laboral' | 'Misto';

export interface Instituicao {
  id: string;
  nome: string;
  sigla?: string;
  tipo: TipoInstituicao;
  cidade: string;
  distrito?: string;
  website?: string;
  email?: string;
  telefone?: string;
  morada?: string;
  codigo_dges?: string;
  logo_url?: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Curso {
  id: string;
  instituicao_id: string;
  nome: string;
  grau: GrauCurso;
  duracao_semestres: number;
  ects_total?: number;
  codigo_curso?: string;
  area_cientifica?: string;
  departamento?: string;
  coordenador?: string;
  regime?: RegimeCurso;
  lingua_ensino?: string;
  vagas_anuais?: number;
  nota_ultimo_colocado?: number;
  propinas_anuais?: number;
  link_oficial?: string;
  descricao?: string;
  objetivos?: string;
  saidas_profissionais?: string;
  acreditado: boolean;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  // Relação
  instituicao?: Instituicao;
}

export interface Cadeira {
  id: string;
  curso_id: string;
  nome: string;
  codigo?: string;
  semestre: 1 | 2;
  ano_curricular: number;
  ects: number;
  horas_contacto?: number;
  horas_totais?: number;
  tipo?: TipoCadeira;
  area_cientifica?: string;
  departamento?: string;
  docente_responsavel?: string;
  objetivos?: string;
  conteudo_programatico?: string;
  bibliografia?: string;
  metodos_avaliacao?: string;
  prerequisitos?: string;
  lingua_ensino?: string;
  link_ficha?: string;
  ativa: boolean;
  created_at: string;
  updated_at: string;
  // Relação
  curso?: Curso;
}

// Tipos para queries
export interface InstituicaoComCursos extends Instituicao {
  cursos: Curso[];
}

export interface CursoComCadeiras extends Curso {
  cadeiras: Cadeira[];
}

// Tipo para onboarding
export interface OnboardingSelection {
  instituicao_id: string;
  curso_id: string;
  ano_curricular: number;
  semestre_atual: 1 | 2;
}

// Tipo para o plano curricular organizado por semestre
export interface CadeirasPorSemestre {
  ano: number;
  semestre: 1 | 2;
  cadeiras: Cadeira[];
}

// Alias em inglês para compatibilidade
export type Institution = Instituicao;
export type Course = Curso;
export type CurriculumSubject = Cadeira;
export type CurriculumBySemester = CadeirasPorSemestre;
