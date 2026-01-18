-- Normalize all column names to English
-- This migration renames Portuguese column names to English equivalents

-- =====================================================
-- INSTITUTIONS TABLE - Rename columns
-- =====================================================

-- Rename Portuguese columns to English
ALTER TABLE institutions RENAME COLUMN nome TO name;
ALTER TABLE institutions RENAME COLUMN sigla TO abbreviation;
ALTER TABLE institutions RENAME COLUMN tipo TO type;
ALTER TABLE institutions RENAME COLUMN cidade TO city;
ALTER TABLE institutions RENAME COLUMN distrito TO district;
ALTER TABLE institutions RENAME COLUMN morada TO address;
ALTER TABLE institutions RENAME COLUMN telefone TO phone;
ALTER TABLE institutions RENAME COLUMN ativo TO is_active;

-- Add missing columns if they don't exist
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE institutions ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'PT';

-- Generate slugs from name for existing records
UPDATE institutions
SET slug = LOWER(REGEXP_REPLACE(REGEXP_REPLACE(name, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'))
WHERE slug IS NULL OR slug = '';

-- Make slug unique
ALTER TABLE institutions ADD CONSTRAINT institutions_slug_unique UNIQUE (slug);

-- =====================================================
-- COURSES TABLE - Rename columns
-- =====================================================

-- Check and rename columns (some may already be in English)
DO $$
BEGIN
    -- Rename if Portuguese columns exist
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'nome') THEN
        ALTER TABLE courses RENAME COLUMN nome TO name;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'instituicao_id') THEN
        ALTER TABLE courses RENAME COLUMN instituicao_id TO institution_id;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'grau') THEN
        ALTER TABLE courses RENAME COLUMN grau TO degree_level;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'duracao_semestres') THEN
        ALTER TABLE courses RENAME COLUMN duracao_semestres TO duration_semesters;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'ects_total') THEN
        ALTER TABLE courses RENAME COLUMN ects_total TO total_credits;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'codigo_curso') THEN
        ALTER TABLE courses RENAME COLUMN codigo_curso TO code;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'area_cientifica') THEN
        ALTER TABLE courses RENAME COLUMN area_cientifica TO scientific_area;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'ativo') THEN
        ALTER TABLE courses RENAME COLUMN ativo TO is_active;
    END IF;
END $$;

-- Add slug column if it doesn't exist
ALTER TABLE courses ADD COLUMN IF NOT EXISTS slug TEXT;

-- Generate slugs for courses
UPDATE courses
SET slug = LOWER(REGEXP_REPLACE(REGEXP_REPLACE(name, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'))
WHERE slug IS NULL OR slug = '';

-- =====================================================
-- CADEIRAS TABLE - Rename to course_subjects or merge with course_plans
-- =====================================================

-- Check if cadeiras table exists and rename/migrate it
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cadeiras') THEN
        -- Rename table
        ALTER TABLE cadeiras RENAME TO course_subjects;

        -- Rename columns
        ALTER TABLE course_subjects RENAME COLUMN nome TO name;
        ALTER TABLE course_subjects RENAME COLUMN codigo TO code;
        ALTER TABLE course_subjects RENAME COLUMN semestre TO semester;
        ALTER TABLE course_subjects RENAME COLUMN ano_curricular TO curriculum_year;
        ALTER TABLE course_subjects RENAME COLUMN ativa TO is_active;

        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_subjects' AND column_name = 'curso_id') THEN
            ALTER TABLE course_subjects RENAME COLUMN curso_id TO course_id;
        END IF;

        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_subjects' AND column_name = 'area_cientifica') THEN
            ALTER TABLE course_subjects RENAME COLUMN area_cientifica TO scientific_area;
        END IF;

        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_subjects' AND column_name = 'horas_contacto') THEN
            ALTER TABLE course_subjects RENAME COLUMN horas_contacto TO contact_hours;
        END IF;

        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_subjects' AND column_name = 'horas_totais') THEN
            ALTER TABLE course_subjects RENAME COLUMN horas_totais TO total_hours;
        END IF;
    END IF;
END $$;

-- =====================================================
-- Update foreign key references if needed
-- =====================================================

-- Update courses foreign key to institutions
DO $$
BEGIN
    -- Drop old constraint if exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'cursos_instituicao_id_fkey'
    ) THEN
        ALTER TABLE courses DROP CONSTRAINT cursos_instituicao_id_fkey;
        ALTER TABLE courses ADD CONSTRAINT courses_institution_id_fkey
            FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE;
    END IF;
END $$;

-- =====================================================
-- Create indexes for new column names
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_institutions_name ON institutions(name);
CREATE INDEX IF NOT EXISTS idx_institutions_slug ON institutions(slug);
CREATE INDEX IF NOT EXISTS idx_institutions_type ON institutions(type);
CREATE INDEX IF NOT EXISTS idx_institutions_is_active ON institutions(is_active);

CREATE INDEX IF NOT EXISTS idx_courses_name ON courses(name);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);
CREATE INDEX IF NOT EXISTS idx_courses_institution_id ON courses(institution_id);
CREATE INDEX IF NOT EXISTS idx_courses_is_active ON courses(is_active);
