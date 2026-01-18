-- Seed: Sample courses for Universidade do Porto
-- This is a sample to demonstrate the data structure
-- Full course data should be scraped from DGES or institution websites

-- Get the UP institution ID
DO $$
DECLARE
    up_id UUID;
    leic_id UUID;
BEGIN
    -- Get Universidade do Porto ID
    SELECT id INTO up_id FROM instituicoes WHERE sigla = 'UP' LIMIT 1;

    IF up_id IS NULL THEN
        RAISE NOTICE 'Universidade do Porto not found, skipping course seeding';
        RETURN;
    END IF;

    -- ==========================================
    -- SAMPLE COURSES - FEUP (Faculdade de Engenharia)
    -- ==========================================

    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, ects_total, codigo_curso, area_cientifica, regime, link_oficial)
    VALUES
    (up_id, 'Engenharia Informática e Computação', 'Mestrado Integrado', 10, 300, '9459', 'Informática', 'Diurno', 'https://sigarra.up.pt/feup/pt/cur_geral.cur_view?pv_curso_id=742'),
    (up_id, 'Engenharia Eletrotécnica e de Computadores', 'Mestrado Integrado', 10, 300, '9460', 'Engenharia Eletrotécnica', 'Diurno', 'https://sigarra.up.pt/feup/pt/cur_geral.cur_view?pv_curso_id=741'),
    (up_id, 'Engenharia Mecânica', 'Mestrado Integrado', 10, 300, '9461', 'Engenharia Mecânica', 'Diurno', 'https://sigarra.up.pt/feup/pt/cur_geral.cur_view?pv_curso_id=743'),
    (up_id, 'Engenharia Civil', 'Mestrado Integrado', 10, 300, '9462', 'Engenharia Civil', 'Diurno', 'https://sigarra.up.pt/feup/pt/cur_geral.cur_view?pv_curso_id=744'),
    (up_id, 'Engenharia Química', 'Mestrado Integrado', 10, 300, '9463', 'Engenharia Química', 'Diurno', 'https://sigarra.up.pt/feup/pt/cur_geral.cur_view?pv_curso_id=745');

    -- Get LEIC ID for curriculum seeding
    SELECT id INTO leic_id FROM cursos WHERE codigo_curso = '9459' AND instituicao_id = up_id LIMIT 1;

    IF leic_id IS NULL THEN
        RAISE NOTICE 'LEIC course not found, skipping curriculum seeding';
        RETURN;
    END IF;

    -- ==========================================
    -- SAMPLE CURRICULUM - LEIC 1º Ano
    -- ==========================================

    -- 1º Ano, 1º Semestre
    INSERT INTO cadeiras (curso_id, nome, codigo, semestre, ano_curricular, ects, tipo, area_cientifica)
    VALUES
    (leic_id, 'Álgebra', 'ALGE', 1, 1, 6, 'Obrigatória', 'Matemática'),
    (leic_id, 'Análise Matemática I', 'AM1', 1, 1, 6, 'Obrigatória', 'Matemática'),
    (leic_id, 'Fundamentos da Programação', 'FP', 1, 1, 6, 'Obrigatória', 'Programação'),
    (leic_id, 'Física I', 'F1', 1, 1, 6, 'Obrigatória', 'Física'),
    (leic_id, 'Microprocessadores e Computadores Pessoais', 'MPCP', 1, 1, 6, 'Obrigatória', 'Sistemas');

    -- 1º Ano, 2º Semestre
    INSERT INTO cadeiras (curso_id, nome, codigo, semestre, ano_curricular, ects, tipo, area_cientifica)
    VALUES
    (leic_id, 'Análise Matemática II', 'AM2', 2, 1, 6, 'Obrigatória', 'Matemática'),
    (leic_id, 'Programação', 'PROG', 2, 1, 6, 'Obrigatória', 'Programação'),
    (leic_id, 'Física II', 'F2', 2, 1, 6, 'Obrigatória', 'Física'),
    (leic_id, 'Matemática Discreta', 'MD', 2, 1, 6, 'Obrigatória', 'Matemática'),
    (leic_id, 'Teoria da Computação', 'TC', 2, 1, 6, 'Obrigatória', 'Fundamentos');

    -- ==========================================
    -- SAMPLE CURRICULUM - LEIC 2º Ano
    -- ==========================================

    -- 2º Ano, 1º Semestre
    INSERT INTO cadeiras (curso_id, nome, codigo, semestre, ano_curricular, ects, tipo, area_cientifica)
    VALUES
    (leic_id, 'Algoritmos e Estruturas de Dados', 'AED', 1, 2, 6, 'Obrigatória', 'Programação'),
    (leic_id, 'Bases de Dados', 'BD', 1, 2, 6, 'Obrigatória', 'Dados'),
    (leic_id, 'Arquitetura de Computadores', 'AC', 1, 2, 6, 'Obrigatória', 'Sistemas'),
    (leic_id, 'Probabilidades e Estatística', 'PE', 1, 2, 6, 'Obrigatória', 'Matemática'),
    (leic_id, 'Sistemas Operativos', 'SO', 1, 2, 6, 'Obrigatória', 'Sistemas');

    -- 2º Ano, 2º Semestre
    INSERT INTO cadeiras (curso_id, nome, codigo, semestre, ano_curricular, ects, tipo, area_cientifica)
    VALUES
    (leic_id, 'Linguagens e Tecnologias Web', 'LTW', 2, 2, 6, 'Obrigatória', 'Web'),
    (leic_id, 'Redes de Computadores', 'RC', 2, 2, 6, 'Obrigatória', 'Redes'),
    (leic_id, 'Conceção e Análise de Algoritmos', 'CAL', 2, 2, 6, 'Obrigatória', 'Programação'),
    (leic_id, 'Programação Orientada a Objetos', 'POO', 2, 2, 6, 'Obrigatória', 'Programação'),
    (leic_id, 'Laboratório de Bases de Dados e Aplicações Web', 'LBAW', 2, 2, 6, 'Obrigatória', 'Web');

    RAISE NOTICE 'Sample courses and curriculum seeded successfully for Universidade do Porto';
END $$;
