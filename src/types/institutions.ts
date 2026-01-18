// Re-export types from the service for backwards compatibility
export type {
  Institution,
  Course,
  CoursePlan,
  Instituicao,
  Curso,
} from '@/services/institutions.service';

// Legacy types for backwards compatibility (Portuguese names)
export type Cadeira = {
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
  // Map old field names
  nome?: string;
  codigo?: string;
  ano_curricular?: number;
  ects?: number;
  ativa?: boolean;
};

export interface CadeirasPorSemestre {
  ano: number;
  semestre: 1 | 2;
  cadeiras: Cadeira[];
}

// Alias em inglês para compatibilidade
export type CurriculumSubject = Cadeira;
export type CurriculumBySemester = CadeirasPorSemestre;
