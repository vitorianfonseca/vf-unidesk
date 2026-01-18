-- Migration: Create Portuguese tables for institutions, courses, and curriculum
-- This schema matches the TypeScript types in src/types/institutions.ts

-- Drop existing English tables if they exist (we'll use Portuguese names)
DROP TABLE IF EXISTS course_plans CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;

-- ==========================================
-- INSTITUIÇÕES (Portuguese Universities/Polytechnics)
-- ==========================================

CREATE TABLE IF NOT EXISTS instituicoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    sigla TEXT,
    tipo TEXT NOT NULL CHECK (tipo IN ('Universidade Pública', 'Universidade Privada', 'Instituto Politécnico', 'Instituto Universitário')),
    cidade TEXT NOT NULL,
    distrito TEXT,
    website TEXT,
    email TEXT,
    telefone TEXT,
    morada TEXT,
    codigo_dges TEXT,
    logo_url TEXT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster searches
CREATE INDEX IF NOT EXISTS idx_instituicoes_nome ON instituicoes(nome);
CREATE INDEX IF NOT EXISTS idx_instituicoes_sigla ON instituicoes(sigla);
CREATE INDEX IF NOT EXISTS idx_instituicoes_tipo ON instituicoes(tipo);
CREATE INDEX IF NOT EXISTS idx_instituicoes_cidade ON instituicoes(cidade);

-- ==========================================
-- CURSOS (Degree Programs)
-- ==========================================

CREATE TABLE IF NOT EXISTS cursos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    instituicao_id UUID NOT NULL REFERENCES instituicoes(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    grau TEXT NOT NULL CHECK (grau IN ('Licenciatura', 'Mestrado', 'Mestrado Integrado', 'Doutoramento', 'CTeSP', 'Pós-Graduação')),
    duracao_semestres INTEGER NOT NULL,
    ects_total INTEGER,
    codigo_curso TEXT,
    area_cientifica TEXT,
    departamento TEXT,
    coordenador TEXT,
    regime TEXT CHECK (regime IN ('Diurno', 'Noturno', 'Pós-Laboral', 'Misto')),
    lingua_ensino TEXT DEFAULT 'Português',
    vagas_anuais INTEGER,
    nota_ultimo_colocado DECIMAL(5,2),
    propinas_anuais DECIMAL(10,2),
    link_oficial TEXT,
    descricao TEXT,
    objetivos TEXT,
    saidas_profissionais TEXT,
    acreditado BOOLEAN DEFAULT true,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for courses
CREATE INDEX IF NOT EXISTS idx_cursos_instituicao ON cursos(instituicao_id);
CREATE INDEX IF NOT EXISTS idx_cursos_nome ON cursos(nome);
CREATE INDEX IF NOT EXISTS idx_cursos_grau ON cursos(grau);
CREATE INDEX IF NOT EXISTS idx_cursos_codigo ON cursos(codigo_curso);

-- ==========================================
-- CADEIRAS (Curriculum Subjects)
-- ==========================================

CREATE TABLE IF NOT EXISTS cadeiras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    codigo TEXT,
    semestre INTEGER NOT NULL CHECK (semestre IN (1, 2)),
    ano_curricular INTEGER NOT NULL CHECK (ano_curricular BETWEEN 1 AND 6),
    ects INTEGER NOT NULL,
    horas_contacto INTEGER,
    horas_totais INTEGER,
    tipo TEXT CHECK (tipo IN ('Obrigatória', 'Optativa', 'Livre', 'Estágio', 'Dissertação', 'Projeto')),
    area_cientifica TEXT,
    departamento TEXT,
    docente_responsavel TEXT,
    objetivos TEXT,
    conteudo_programatico TEXT,
    bibliografia TEXT,
    metodos_avaliacao TEXT,
    prerequisitos TEXT,
    lingua_ensino TEXT DEFAULT 'Português',
    link_ficha TEXT,
    ativa BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for curriculum
CREATE INDEX IF NOT EXISTS idx_cadeiras_curso ON cadeiras(curso_id);
CREATE INDEX IF NOT EXISTS idx_cadeiras_ano_semestre ON cadeiras(ano_curricular, semestre);
CREATE INDEX IF NOT EXISTS idx_cadeiras_nome ON cadeiras(nome);
CREATE INDEX IF NOT EXISTS idx_cadeiras_codigo ON cadeiras(codigo);

-- ==========================================
-- RLS POLICIES
-- ==========================================

ALTER TABLE instituicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadeiras ENABLE ROW LEVEL SECURITY;

-- Everyone can read institutions, courses, and curriculum (public data)
DROP POLICY IF EXISTS "Public read access for instituicoes" ON instituicoes;
CREATE POLICY "Public read access for instituicoes"
    ON instituicoes FOR SELECT
    TO authenticated, anon
    USING (true);

DROP POLICY IF EXISTS "Public read access for cursos" ON cursos;
CREATE POLICY "Public read access for cursos"
    ON cursos FOR SELECT
    TO authenticated, anon
    USING (true);

DROP POLICY IF EXISTS "Public read access for cadeiras" ON cadeiras;
CREATE POLICY "Public read access for cadeiras"
    ON cadeiras FOR SELECT
    TO authenticated, anon
    USING (true);

-- Only admins can modify (using service role or specific admin check)
-- For now, we'll use service role for seeding data

-- ==========================================
-- TRIGGERS for updated_at
-- ==========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_instituicoes_updated_at ON instituicoes;
CREATE TRIGGER update_instituicoes_updated_at
    BEFORE UPDATE ON instituicoes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_cursos_updated_at ON cursos;
CREATE TRIGGER update_cursos_updated_at
    BEFORE UPDATE ON cursos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_cadeiras_updated_at ON cadeiras;
CREATE TRIGGER update_cadeiras_updated_at
    BEFORE UPDATE ON cadeiras
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
