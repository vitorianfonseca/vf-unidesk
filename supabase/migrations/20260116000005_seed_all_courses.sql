-- Auto-generated seed file from DGES data
-- Generated at: 2026-01-16T23:34:28.904Z
-- Source: scraper/dges_courses.json
-- Total institutions in source: 273
-- Total courses in source: 1646

-- Clear existing courses (keep institutions)
TRUNCATE cadeiras CASCADE;
TRUNCATE cursos CASCADE;

-- UMinho (61 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UMinho' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arqueologia', 'Licenciatura', 6, '9006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9006&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Visuais', 'Licenciatura', 6, '9817', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9817&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Aplicada', 'Licenciatura', 6, '9688', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9688&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Geologia', 'Licenciatura', 6, '9012', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9012&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados', 'Licenciatura', 6, 'L188', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L188&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Política', 'Licenciatura', 6, '9019', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9019&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Ambiente', 'Licenciatura', 6, '9379', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9379&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Computação', 'Licenciatura', 6, '9397', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9397&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Criminologia e Justiça Criminal', 'Licenciatura', 6, 'L078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L078&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design e Marketing de Moda', 'Licenciatura', 6, '9499', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9499&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Produto', 'Licenciatura', 6, '8494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8494&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito', 'Licenciatura', 6, '9078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9078&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito (regime pós-laboral)', 'Licenciatura', 6, '8358', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8358&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação', 'Licenciatura', 6, '9353', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9353&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação (regime pós-laboral)', 'Licenciatura', 6, '8427', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8427&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeroespacial', 'Licenciatura', 6, 'L221', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L221&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrónica Industrial e Computadores', 'Licenciatura', 6, 'L218', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L218&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão de Sistemas de Informação', 'Licenciatura', 6, 'L215', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L215&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Materiais', 'Licenciatura', 6, '9096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9096&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Polímeros', 'Licenciatura', 6, 'L229', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L229&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química e Biológica', 'Licenciatura', 6, '9126', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9126&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Telecomunicações e Informática', 'Licenciatura', 6, '9098', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9098&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Têxtil', 'Licenciatura', 6, '9127', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9127&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estatística Aplicada', 'Licenciatura', 6, '9381', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9381&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Culturais', 'Licenciatura', 6, '9134', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9134&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Orientais: Estudos Chineses e Japoneses', 'Licenciatura', 6, 'L147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L147&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Portugueses', 'Licenciatura', 6, '9917', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9917&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física', 'Licenciatura', 6, '9141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9141&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia e Planeamento', 'Licenciatura', 6, '8183', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8183&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia', 'Licenciatura', 6, '9146', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9146&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas Aplicadas', 'Licenciatura', 6, '9192', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9192&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Literaturas Europeias', 'Licenciatura', 6, '9195', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9195&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música', 'Licenciatura', 6, '9214', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9214&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Negócios Internacionais', 'Licenciatura', 6, '9785', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9785&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Optometria e Ciências da Visão', 'Licenciatura', 6, '8184', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8184&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Proteção Civil e Gestão do Território', 'Licenciatura', 6, 'L112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L112&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química', 'Licenciatura', 6, '9223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9223&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Internacionais', 'Licenciatura', 6, '9229', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9229&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro', 'Licenciatura', 6, '9243', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9243&code=1000');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7010');
  END IF;
END $$;

-- UP (58 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UP' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Nutrição', 'Licenciatura', 6, '9554', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9554&code=1101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=1102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura Paisagista', 'Licenciatura', 6, '8258', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8258&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioinformática', 'Licenciatura', 6, '9687', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9687&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Computadores', 'Licenciatura', 6, '9696', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9696&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências e Tecnologia do Ambiente', 'Licenciatura', 6, '9709', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9709&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Agronómica', 'Licenciatura', 6, '9086', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9086&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Geoespacial', 'Licenciatura', 6, 'L096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L096&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física', 'Licenciatura', 6, '9141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9141&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia', 'Licenciatura', 6, '9146', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9146&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Inteligência Artificial e Ciência de Dados', 'Licenciatura', 6, 'L227', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L227&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada', 'Licenciatura', 6, '9385', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9385&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química', 'Licenciatura', 6, '9223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9223&code=1103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=1104');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=1104');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioengenharia', 'Licenciatura', 6, '9540', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9540&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeroespacial', 'Licenciatura', 6, 'L221', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L221&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática e Computação', 'Licenciatura', 6, 'L224', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L224&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Materiais', 'Licenciatura', 6, '9096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9096&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Minas e Geo-Ambiente', 'Licenciatura', 6, 'L236', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L236&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=1105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=1106');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arqueologia', 'Licenciatura', 6, '9006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9006&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência da Informação', 'Licenciatura', 6, '9694', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9694&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Linguagem', 'Licenciatura', 6, '9040', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9040&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia', 'Licenciatura', 6, '9143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9143&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História da Arte', 'Licenciatura', 6, '9182', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9182&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas Aplicadas', 'Licenciatura', 6, '9192', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9192&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Relações Internacionais', 'Licenciatura', 6, '9197', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9197&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Literatura e Estudos Interartes', 'Licenciatura', 6, 'L251', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L251&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=1107');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=1108');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Saúde Digital e Inovação Biomédica', 'Licenciatura', 6, 'L307', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L307&code=1108');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Educação', 'Licenciatura', 6, '9026', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9026&code=1109');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1109');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Meio Aquático', 'Licenciatura', 6, '9708', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9708&code=1110');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Veterinária', 'Mestrado Integrado', 10, '9847', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9847&code=1110');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=1111');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Dentária', 'Mestrado Integrado', 10, '9548', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9548&code=1113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Criminologia', 'Licenciatura', 6, '9066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9066&code=1114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito', 'Licenciatura', 6, '9078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9078&code=1114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Plásticas', 'Licenciatura', 6, '9007', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9007&code=5402');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desenho', 'Licenciatura', 6, '8399', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8399&code=5402');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Comunicação', 'Licenciatura', 6, '9070', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9070&code=5402');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7270');
  END IF;
END $$;

-- UTAD (38 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UTAD' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=1201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Animal', 'Licenciatura', 6, 'L352', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L352&code=1201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências e Tecnologias Florestais', 'Licenciatura', 6, 'L372', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L372&code=1201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enologia', 'Licenciatura', 6, '9752', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9752&code=1201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Veterinária', 'Mestrado Integrado', 10, '9847', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9847&code=1201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Sociocultural', 'Licenciatura', 6, '9005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9005&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cultura e Transformação Digital', 'Licenciatura', 6, 'L312', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L312&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Relações Empresariais', 'Licenciatura', 6, '9196', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9196&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro e Artes Performativas', 'Licenciatura', 6, '9803', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9803&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=1202');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cidades Sustentáveis e Inteligentes', 'Licenciatura', 6, 'L345', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L345&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação e Multimédia', 'Licenciatura', 6, '9052', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9052&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Sustentável', 'Licenciatura', 6, 'L253', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L253&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada e Ciência de Dados', 'Licenciatura', 6, 'L193', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L193&code=1203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioengenharia', 'Licenciatura', 6, '9540', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9540&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Geologia', 'Licenciatura', 6, '9012', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9012&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Ambiente', 'Licenciatura', 6, '9379', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9379&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas', 'Licenciatura', 6, '9351', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9351&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Nutrição', 'Licenciatura', 6, '9554', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9554&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Genética e Biotecnologia', 'Licenciatura', 6, '9761', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9761&code=1204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7080');
  END IF;
END $$;

-- UMa (22 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UMa' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Visuais', 'Licenciatura', 6, '9817', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9817&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação, Cultura e Organizações', 'Licenciatura', 6, '9720', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9720&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design', 'Licenciatura', 6, '9069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9069&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos de Cultura', 'Licenciatura', 6, 'L150', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L150&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Relações Empresariais', 'Licenciatura', 6, '9196', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9196&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1306');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrónica e Telecomunicações', 'Licenciatura', 6, '9107', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9107&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física e Computacional', 'Licenciatura', 6, 'L367', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L367&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=1307');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Educação', 'Licenciatura', 6, '9026', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9026&code=1308');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=1308');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=1308');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Física e Desporto', 'Licenciatura', 6, '9736', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9736&code=1308');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=1308');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=1309');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciclo Básico de Medicina', 'Licenciatura', 6, '8083', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8083&code=1309');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=1320');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direção e Gestão Hoteleira', 'Licenciatura', 6, '9076', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9076&code=1321');
  END IF;
END $$;

-- ULisboa (103 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'ULisboa' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=1501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design', 'Licenciatura', 6, '9069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9069&code=1501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Moda', 'Licenciatura', 6, '9071', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9071&code=1501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arte Multimédia', 'Licenciatura', 6, '9904', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9904&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Arte e do Património', 'Licenciatura', 6, 'L010', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L010&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desenho', 'Licenciatura', 6, '8399', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8399&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Comunicação', 'Licenciatura', 6, '9070', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9070&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Equipamento', 'Licenciatura', 6, '9072', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9072&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Escultura', 'Licenciatura', 6, '9754', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9754&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Pintura', 'Licenciatura', 6, '9790', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9790&code=1502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica e Biofísica', 'Licenciatura', 6, 'L204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L204&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia da Energia e Ambiente', 'Licenciatura', 6, 'L214', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L214&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Geoespacial', 'Licenciatura', 6, 'L096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L096&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estatística Aplicada', 'Licenciatura', 6, '9381', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9381&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física', 'Licenciatura', 6, '9141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9141&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia', 'Licenciatura', 6, '9146', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9146&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada', 'Licenciatura', 6, '9385', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9385&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Meteorologia, Oceanografia e Geofísica', 'Licenciatura', 6, '9212', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9212&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química', 'Licenciatura', 6, '9223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9223&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química Tecnológica', 'Licenciatura', 6, '9226', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9226&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias de Informação', 'Licenciatura', 6, 'L079', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L079&code=1503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito', 'Licenciatura', 6, '9078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9078&code=1504');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito (regime pós-laboral)', 'Licenciatura', 6, '8358', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8358&code=1504');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=1505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arqueologia', 'Licenciatura', 6, '9006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9006&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes e Humanidades', 'Licenciatura', 6, '8413', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8413&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Linguagem', 'Licenciatura', 6, '9040', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9040&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Africanos', 'Licenciatura', 6, '9131', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9131&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Artísticos', 'Licenciatura', 6, '9132', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9132&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Asiáticos', 'Licenciatura', 6, '9914', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9914&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Clássicos', 'Licenciatura', 6, '9133', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9133&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Comparatistas', 'Licenciatura', 6, 'L097', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L097&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos de Cultura e Comunicação Intercultural', 'Licenciatura', 6, 'L288', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L288&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Europeus', 'Licenciatura', 6, '9135', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9135&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Gerais', 'Licenciatura', 6, '8458', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8458&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Portugueses', 'Licenciatura', 6, '9917', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9917&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História da Arte', 'Licenciatura', 6, '9182', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9182&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução', 'Licenciatura', 6, '9252', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9252&code=1506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Nutrição', 'Licenciatura', 6, '9554', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9554&code=1507');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=1507');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Higiene Oral', 'Licenciatura', 6, '9556', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9556&code=1508');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Dentária', 'Mestrado Integrado', 10, '9548', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9548&code=1508');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Prótese Dentária', 'Licenciatura', 6, '9791', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9791&code=1508');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Veterinária', 'Mestrado Integrado', 10, '9847', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9847&code=1509');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=1510');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dança', 'Licenciatura', 6, '9068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9068&code=1510');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão do Desporto', 'Licenciatura', 6, '9162', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9162&code=1510');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Reabilitação Psicomotora', 'Licenciatura', 6, '9841', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9841&code=1510');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=1511');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação e Formação', 'Licenciatura', 6, 'L040', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L040&code=1513');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia', 'Licenciatura', 6, '9143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9143&code=1514');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Planeamento e Gestão do Território', 'Licenciatura', 6, '8411', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8411&code=1514');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura Paisagista', 'Licenciatura', 6, '8258', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8258&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Agronómica', 'Licenciatura', 6, '9086', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9086&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Alimentar', 'Licenciatura', 6, '9087', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9087&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Florestal e dos Recursos Naturais', 'Licenciatura', 6, '8377', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8377&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Zootécnica', 'Licenciatura', 6, '9129', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9129&code=1515');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública (regime pós-laboral)', 'Licenciatura', 6, '8102', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8102&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública e Políticas do Território (regime pós-laboral)', 'Licenciatura', 6, '8363', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8363&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Antropologia', 'Licenciatura', 6, '9448', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9448&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Política', 'Licenciatura', 6, '9019', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9019&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos', 'Licenciatura', 6, '9157', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9157&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos (regime pós-laboral)', 'Licenciatura', 6, '8111', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8111&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Internacionais', 'Licenciatura', 6, '9229', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9229&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Internacionais (regime pós-laboral)', 'Licenciatura', 6, '8364', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8364&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social (regime pós-laboral)', 'Licenciatura', 6, '8014', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8014&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia (regime pós-laboral)', 'Licenciatura', 6, '8109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8109&code=1516');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia (ensino em Inglês)', 'Licenciatura', 6, 'A006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A006&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças (ensino em inglês)', 'Licenciatura', 6, 'A013', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A013&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (ensino em Inglês)', 'Licenciatura', 6, 'A001', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A001&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Economia e à Gestão', 'Licenciatura', 6, '9210', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9210&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Economia e à Gestão (ensino em inglês)', 'Licenciatura', 6, 'A018', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A018&code=1517');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeroespacial', 'Licenciatura', 6, 'L221', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L221&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biológica', 'Licenciatura', 6, '9474', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9474&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física Tecnológica', 'Licenciatura', 6, 'L233', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L233&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática e de Computadores', 'Licenciatura', 6, '9121', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9121&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Materiais', 'Licenciatura', 6, '9096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9096&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Minas e Recursos Energéticos', 'Licenciatura', 6, 'L239', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L239&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Naval e Oceânica', 'Licenciatura', 6, 'L162', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L162&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada e Computação', 'Licenciatura', 6, '9345', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9345&code=1518');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrónica', 'Licenciatura', 6, '9912', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9912&code=1519');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=1519');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Telecomunicações e Informática', 'Licenciatura', 6, '9098', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9098&code=1519');
  END IF;
END $$;

-- UA (57 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UA' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade (regime pós-laboral)', 'Licenciatura', 6, '9869', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9869&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças', 'Licenciatura', 6, '9140', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9140&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças (regime pós-laboral)', 'Licenciatura', 6, '9888', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9888&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing (regime pós-laboral)', 'Licenciatura', 6, '8005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8005&code=3011');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Eletrónica e Mecânica Industrial', 'Licenciatura', 6, 'L194', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L194&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática Aplicada', 'Licenciatura', 6, 'L346', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L346&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Comercial', 'Licenciatura', 6, 'L021', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L021&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Pública', 'Licenciatura', 6, 'L140', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L140&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Qualidade', 'Licenciatura', 6, '8405', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8405&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Secretariado e Comunicação Empresarial', 'Licenciatura', 6, '9235', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9235&code=3012');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=3013');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=3013');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=3013');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia da Fala', 'Licenciatura', 6, '9890', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9890&code=3013');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Automação e Sistemas de Produção', 'Licenciatura', 6, 'L299', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L299&code=3014');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Produto e Tecnologia', 'Licenciatura', 6, 'L138', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L138&code=3014');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Geologia', 'Licenciatura', 6, '9012', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9012&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas', 'Licenciatura', 6, '9351', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9351&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Mar', 'Licenciatura', 6, '9041', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9041&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design', 'Licenciatura', 6, '9069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9069&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeroespacial', 'Licenciatura', 6, 'L221', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L221&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Automação Industrial', 'Licenciatura', 6, 'L202', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L202&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Computacional', 'Licenciatura', 6, 'L223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L223&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Computadores e Informática', 'Licenciatura', 6, 'L217', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L217&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Materiais', 'Licenciatura', 6, '9096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9096&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física', 'Licenciatura', 6, '9141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9141&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia', 'Licenciatura', 6, '9146', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9146&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão e Planeamento em Turismo', 'Licenciatura', 6, 'L187', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L187&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Estudos Editoriais', 'Licenciatura', 6, '9194', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9194&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Relações Empresariais', 'Licenciatura', 6, '9196', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9196&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Meteorologia, Oceanografia e Clima', 'Licenciatura', 6, 'L298', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L298&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Multimédia e Tecnologias da Comunicação', 'Licenciatura', 6, 'L254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L254&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música', 'Licenciatura', 6, '9214', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9214&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química', 'Licenciatura', 6, '9223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9223&code=0300');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução', 'Licenciatura', 6, '9252', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9252&code=0300');
  END IF;
END $$;

-- IPBeja (14 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPBeja' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3021');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência e Tecnologia dos Alimentos', 'Licenciatura', 6, '9350', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9350&code=3021');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=3021');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Audiovisual e Multimédia', 'Licenciatura', 6, '9010', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9010&code=3022');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3022');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3022');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=3022');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3023');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=3023');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas (regime pós-laboral)', 'Licenciatura', 6, '9994', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9994&code=3023');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3023');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3023');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7005');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia Ocupacional', 'Licenciatura', 6, '8138', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8138&code=7005');
  END IF;
END $$;

-- IPCA (24 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPCA' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade (regime pós-laboral)', 'Licenciatura', 6, '9869', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9869&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças', 'Licenciatura', 6, '9140', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9140&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fiscalidade', 'Licenciatura', 6, '9759', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9759&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fiscalidade (regime pós-laboral)', 'Licenciatura', 6, '9990', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9990&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas (regime pós-laboral)', 'Licenciatura', 6, '9994', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9994&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Pública', 'Licenciatura', 6, 'L140', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L140&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria (regime pós-laboral)', 'Licenciatura', 6, '8015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8015&code=3031');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia em Desenvolvimento de Jogos Digitais', 'Licenciatura', 6, '8311', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8311&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática Médica', 'Licenciatura', 6, 'L181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L181&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Sistemas Informáticos', 'Licenciatura', 6, '8409', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8409&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Sistemas Informáticos (regime pós-laboral)', 'Licenciatura', 6, '8417', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8417&code=3032');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Audiovisual', 'Licenciatura', 6, 'L260', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L260&code=3033');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Gráfico', 'Licenciatura', 6, '9470', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9470&code=3033');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Gráfico (regime pós-laboral)', 'Licenciatura', 6, '9873', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9873&code=3033');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Industrial', 'Licenciatura', 6, '9074', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9074&code=3033');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Atividades Turísticas', 'Licenciatura', 6, '8156', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8156&code=3034');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Atividades Turísticas (regime pós-laboral)', 'Licenciatura', 6, '8341', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8341&code=3034');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Hoteleira', 'Licenciatura', 6, '9173', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9173&code=3034');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3036');
  END IF;
END $$;

-- IPB (47 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPB' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Biotecnologia', 'Licenciatura', 6, 'L029', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L029&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Agronómica', 'Licenciatura', 6, '9086', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9086&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Alimentar', 'Licenciatura', 6, '9087', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9087&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Zootécnica', 'Licenciatura', 6, '9129', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9129&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enologia', 'Licenciatura', 6, '9752', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9752&code=3041');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação e Produção Artística', 'Licenciatura', 6, '9933', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9933&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arte e Design', 'Licenciatura', 6, '9898', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9898&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Ambiental', 'Licenciatura', 6, '9082', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9082&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas Estrangeiras: Inglês e Espanhol', 'Licenciatura', 6, '8323', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8323&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas para Relações Internacionais', 'Licenciatura', 6, '8374', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8374&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música em Contextos Comunitários', 'Licenciatura', 6, 'L175', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L175&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Lusófonas e Língua Portuguesa', 'Licenciatura', 6, 'L088', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L088&code=3042');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Energias Renováveis', 'Licenciatura', 6, '9910', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9910&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Negócios Internacionais (Curso Europeu, ensino em Inglês)', 'Licenciatura', 6, 'A004', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A004&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática de Gestão', 'Licenciatura', 6, '9186', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9186&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Biomédica', 'Licenciatura', 6, 'L069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L069&code=3043');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Jogos Digitais', 'Licenciatura', 6, '8309', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8309&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão e Administração Pública', 'Licenciatura', 6, '9165', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9165&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática e Comunicações', 'Licenciatura', 6, '9188', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9188&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Jornalismo e Comunicação', 'Licenciatura', 6, '9773', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9773&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Multimédia', 'Licenciatura', 6, '9213', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9213&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direção e Gestão Hoteleira', 'Licenciatura', 6, '9076', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9076&code=3046');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Osteopatia', 'Licenciatura', 6, 'L136', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L136&code=3046');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Restauração e Tecnologia Alimentar', 'Licenciatura', 6, 'L361', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L361&code=3046');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dietética e Nutrição', 'Licenciatura', 6, '8149', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8149&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem (entrada no 2.º semestre)', 'Licenciatura', 6, '9501', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9501&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gerontologia', 'Licenciatura', 6, '9833', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9833&code=7015');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7016');
  END IF;
END $$;

-- IPCB (31 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPCB' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3051');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia Alimentar', 'Licenciatura', 6, 'L093', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L093&code=3051');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3051');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Proteção Civil', 'Licenciatura', 6, '8397', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8397&code=3051');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto e Atividade Física', 'Licenciatura', 6, '9850', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9850&code=3052');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3052');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Secretariado', 'Licenciatura', 6, '9485', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9485&code=3052');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=3052');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e das Telecomunicações', 'Licenciatura', 6, '9111', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9111&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia das Energias Renováveis', 'Licenciatura', 6, '8463', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8463&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática e Multimédia', 'Licenciatura', 6, 'L275', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L275&code=3053');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=3054');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3054');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Comercial', 'Licenciatura', 6, 'L021', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L021&code=3054');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3054');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3054');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Comunicação e Audiovisual', 'Licenciatura', 6, 'L158', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L158&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Interiores e Equipamento', 'Licenciatura', 6, '9725', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9725&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Moda e Têxtil', 'Licenciatura', 6, '9726', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9726&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Formação Musical, Direção Coral e Instrumental', 'Licenciatura', 6, 'L184', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L184&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Instrumento', 'Licenciatura', 6, '9784', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9784&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Música Eletrónica e Produção Musical', 'Licenciatura', 6, '9816', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9816&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Canto', 'Licenciatura', 6, '9836', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9836&code=3055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7020');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7020');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisiologia Clínica', 'Licenciatura', 6, 'L067', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L067&code=7020');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7020');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=7020');
  END IF;
END $$;

-- IPC (59 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPC' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Florestais e Recursos Naturais', 'Licenciatura', 6, 'L009', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L009&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Alimentar', 'Licenciatura', 6, 'L015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L015&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia e Gestão do Ambiente', 'Licenciatura', 6, 'L348', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L348&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo em Espaços Rurais e Naturais', 'Licenciatura', 6, 'L178', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L178&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Zootecnia', 'Licenciatura', 6, 'L003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L003&code=3061');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Socioeducativa', 'Licenciatura', 6, '9675', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9675&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Socioeducativa (regime pós-laboral)', 'Licenciatura', 6, '8093', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8093&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arte e Design', 'Licenciatura', 6, '9898', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9898&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação e Design Multimédia', 'Licenciatura', 6, '9894', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9894&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Organizacional', 'Licenciatura', 6, '9717', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9717&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Organizacional (regime pós-laboral)', 'Licenciatura', 6, '8342', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8342&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Social', 'Licenciatura', 6, '9054', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9054&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto e Lazer', 'Licenciatura', 6, '9731', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9731&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Musicais Aplicados', 'Licenciatura', 6, 'L163', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L163&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gastronomia', 'Licenciatura', 6, 'L095', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L095&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gerontologia', 'Licenciatura', 6, '9833', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9833&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Língua Gestual Portuguesa', 'Licenciatura', 6, '9774', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9774&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro e Educação', 'Licenciatura', 6, '9899', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9899&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo (regime pós-laboral)', 'Licenciatura', 6, '8114', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8114&code=3062');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Assessoria de Direção', 'Licenciatura', 6, '8276', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8276&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados para a Gestão', 'Licenciatura', 6, 'L310', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L310&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comércio e Relações Económicas Internacionais', 'Licenciatura', 6, 'L056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L056&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Auditoria', 'Licenciatura', 6, '9061', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9061&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Gestão Pública', 'Licenciatura', 6, '9722', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9722&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças e Contabilidade', 'Licenciatura', 6, '8029', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8029&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática de Gestão', 'Licenciatura', 6, '9186', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9186&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing e Negócios Internacionais', 'Licenciatura', 6, 'L023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L023&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria e Administração', 'Licenciatura', 6, '9801', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9801&code=3063');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioengenharia', 'Licenciatura', 6, '9540', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9540&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletromecânica', 'Licenciatura', 6, '9105', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9105&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática (Curso Europeu)', 'Licenciatura', 6, '9770', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9770&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática (regime pós-laboral)', 'Licenciatura', 6, '9885', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9885&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Sustentável das Cidades', 'Licenciatura', 6, 'L155', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L155&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática Industrial', 'Licenciatura', 6, 'L226', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L226&code=3064');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Administração', 'Licenciatura', 6, '9058', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9058&code=3065');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3065');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão e Biociências', 'Licenciatura', 6, 'L305', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L305&code=3065');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão do Território', 'Licenciatura', 6, '9895', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9895&code=3065');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3065');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Audiologia', 'Licenciatura', 6, '8141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8141&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dietética e Nutrição', 'Licenciatura', 6, '8149', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8149&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisiologia Clínica', 'Licenciatura', 6, 'L067', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L067&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=7210');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Saúde Ambiental', 'Licenciatura', 6, '9861', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9861&code=7210');
  END IF;
END $$;

-- UAlg (43 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UAlg' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Comunicação', 'Licenciatura', 6, '9070', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9070&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Animada', 'Licenciatura', 6, '8337', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8337&code=3081');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3082');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Hoteleira', 'Licenciatura', 6, '9173', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9173&code=3082');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime noturno)', 'Licenciatura', 6, '9148', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9148&code=3082');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3082');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3082');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3083');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=3083');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3083');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Sistemas e Tecnologias Informáticas', 'Licenciatura', 6, 'L269', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L269&code=3083');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dietética e Nutrição', 'Licenciatura', 6, '8149', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8149&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia da Fala', 'Licenciatura', 6, '9890', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9890&code=7035');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura Paisagista', 'Licenciatura', 6, '8258', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8258&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioengenharia', 'Licenciatura', 6, '9540', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9540&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Marinha', 'Licenciatura', 6, '9013', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9013&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Marinha e Costeira', 'Licenciatura', 6, 'L123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L123&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Economia e à Gestão', 'Licenciatura', 6, '9210', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9210&code=0203');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Visuais', 'Licenciatura', 6, '9817', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9817&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Educação e da Formação', 'Licenciatura', 6, '9821', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9821&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Comunicação Intercultural', 'Licenciatura', 6, 'L252', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L252&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Património Cultural e Arqueologia', 'Licenciatura', 6, '8509', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8509&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0201');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas', 'Licenciatura', 6, '9351', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9351&code=0206');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=0204');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0204');
  END IF;
END $$;

-- IPG (26 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPG' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Sociocultural', 'Licenciatura', 6, '9005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9005&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Multimédia', 'Licenciatura', 6, '8339', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8339&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação e Relações Públicas', 'Licenciatura', 6, '9652', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9652&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto, Condição Física e Saúde', 'Licenciatura', 6, 'L034', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L034&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social Gerontológica', 'Licenciatura', 6, '9473', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9473&code=3091');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados e Inteligência Artificial', 'Licenciatura', 6, 'L283', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L283&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Equipamento e Ambientes', 'Licenciatura', 6, 'L335', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L335&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Energia e Ambiente', 'Licenciatura', 6, '9855', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9855&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Topográfica', 'Licenciatura', 6, '9128', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9128&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos', 'Licenciatura', 6, '9157', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9157&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Mecânica e Informática Industrial', 'Licenciatura', 6, 'L196', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L196&code=3092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Hoteleira', 'Licenciatura', 6, '9173', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9173&code=3095');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão do Turismo e da Hospitalidade', 'Licenciatura', 6, 'L061', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L061&code=3095');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Restauração e Catering', 'Licenciatura', 6, '9484', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9484&code=3095');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo e Lazer', 'Licenciatura', 6, '9255', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9255&code=3095');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia Medicinal', 'Licenciatura', 6, 'L101', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L101&code=7040');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7040');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7040');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7040');
  END IF;
END $$;

-- IPLeiria (51 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPLeiria' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação e Media', 'Licenciatura', 6, 'L099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L099&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto e Bem-Estar', 'Licenciatura', 6, '9851', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9851&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Humanas e Comunicação Organizacional', 'Licenciatura', 6, '9797', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9797&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Humanas e Comunicação Organizacional (regime pós-laboral)', 'Licenciatura', 6, 'L306', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L306&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social (regime pós-laboral)', 'Licenciatura', 6, '8014', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8014&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução e Interpretação: Português/Chinês - Chinês/Português', 'Licenciatura', 6, '9492', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9492&code=3101');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biomecânica', 'Licenciatura', 6, '9690', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9690&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Finanças', 'Licenciatura', 6, '9627', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9627&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Automóvel', 'Licenciatura', 6, '9741', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9741&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores (regime noturno)', 'Licenciatura', 6, 'L266', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L266&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia da Energia e do Ambiente', 'Licenciatura', 6, '9648', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9648&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática (regime pós-laboral)', 'Licenciatura', 6, '9885', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9885&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica (regime pós-laboral)', 'Licenciatura', 6, '9886', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9886&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime pós-laboral)', 'Licenciatura', 6, '9991', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9991&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Jogos Digitais e Multimédia (ensino em inglês)', 'Licenciatura', 6, 'A014', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A014&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria (regime pós-laboral)', 'Licenciatura', 6, '8015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8015&code=3102');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Plásticas', 'Licenciatura', 6, '9007', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9007&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Espaços', 'Licenciatura', 6, 'L257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L257&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Gráfico e Multimédia', 'Licenciatura', 6, '9729', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9729&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Gráfico e Multimédia (regime pós-laboral)', 'Licenciatura', 6, '8126', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8126&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Industrial', 'Licenciatura', 6, '9074', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9074&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Produto - Cerâmica e Vidro', 'Licenciatura', 6, '8525', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8525&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Programação e Produção Cultural', 'Licenciatura', 6, 'L127', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L127&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Som e Imagem', 'Licenciatura', 6, '9457', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9457&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro', 'Licenciatura', 6, '9243', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9243&code=3103');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Turística', 'Licenciatura', 6, '9848', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9848&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Marinha', 'Licenciatura', 6, '9013', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9013&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Alimentar', 'Licenciatura', 6, '9087', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9087&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Eventos', 'Licenciatura', 6, '8514', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8514&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Restauração e Catering', 'Licenciatura', 6, 'L131', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L131&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Turística e Hoteleira', 'Licenciatura', 6, '9178', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9178&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing Turístico', 'Licenciatura', 6, '9207', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9207&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3105');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dietética e Nutrição', 'Licenciatura', 6, '8149', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8149&code=7045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia da Fala', 'Licenciatura', 6, '9890', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9890&code=7045');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia Ocupacional', 'Licenciatura', 6, '8138', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8138&code=7045');
  END IF;
END $$;

-- IPP (78 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPP' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música na Comunidade', 'Licenciatura', 6, '8009', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8009&code=3110');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Visuais e Tecnologias Artísticas', 'Licenciatura', 6, '8264', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8264&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Musical', 'Licenciatura', 6, '9878', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9878&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social (regime pós-laboral)', 'Licenciatura', 6, '9879', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9879&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão do Património Cultural', 'Licenciatura', 6, 'L246', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L246&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Culturas Estrangeiras', 'Licenciatura', 6, '8002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8002&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias para a Educação STEAM', 'Licenciatura', 6, 'L272', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L272&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução e Interpretação em Língua Gestual Portuguesa', 'Licenciatura', 6, '9807', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9807&code=3131');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Instrumento e Canto', 'Licenciatura', 6, 'L240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L240&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Composição', 'Licenciatura', 6, '9837', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9837&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Jazz', 'Licenciatura', 6, '9838', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9838&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Música Antiga', 'Licenciatura', 6, '9839', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9839&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Produção e Tecnologias da Música', 'Licenciatura', 6, '9840', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9840&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante de Cenografia', 'Licenciatura', 6, '8026', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8026&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante Direção de Cena e Produção', 'Licenciatura', 6, 'L241', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L241&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante de Figurino', 'Licenciatura', 6, '8027', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8027&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante Luz', 'Licenciatura', 6, 'A015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A015&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante Som', 'Licenciatura', 6, 'A016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A016&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro, variante de Interpretação', 'Licenciatura', 6, '9842', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9842&code=3132');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Assessoria e Tradução', 'Licenciatura', 6, '9009', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9009&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Assessoria e Tradução (regime pós-laboral)', 'Licenciatura', 6, '9829', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9829&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências e Tecnologias da Documentação e Informação', 'Licenciatura', 6, '9043', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9043&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comércio Internacional', 'Licenciatura', 6, '9716', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9716&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comércio Internacional (regime pós-laboral)', 'Licenciatura', 6, '9866', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9866&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Empresarial', 'Licenciatura', 6, '9053', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9053&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Empresarial (regime pós-laboral)', 'Licenciatura', 6, '9867', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9867&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Administração', 'Licenciatura', 6, '9058', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9058&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Administração (regime pós-laboral)', 'Licenciatura', 6, '9870', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9870&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Criatividade e Inovação Empresarial', 'Licenciatura', 6, 'L070', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L070&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing (regime pós-laboral)', 'Licenciatura', 6, '8005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8005&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Recursos Humanos', 'Licenciatura', 6, '9227', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9227&code=3134');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biorrecursos', 'Licenciatura', 6, 'L089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L089&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica - Sistemas Elétricos de Energia', 'Licenciatura', 6, '9110', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9110&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Geotécnica e Geoambiente', 'Licenciatura', 6, '9117', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9117&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica Automóvel', 'Licenciatura', 6, '9936', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9936&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Sistemas', 'Licenciatura', 6, '8316', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8316&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Telecomunicações e Informática', 'Licenciatura', 6, '9098', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9098&code=3135');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Empresariais', 'Licenciatura', 6, '9045', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9045&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Empresariais (regime pós-laboral)', 'Licenciatura', 6, '8097', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8097&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Industrial e Logística', 'Licenciatura', 6, 'L030', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L030&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Segurança Informática em Redes de Computadores', 'Licenciatura', 6, '8398', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8398&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Segurança do Trabalho e Ambiente', 'Licenciatura', 6, 'L091', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L091&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sistemas de Informação para Gestão', 'Licenciatura', 6, '8288', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8288&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria (regime pós-laboral)', 'Licenciatura', 6, '8015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8015&code=3138');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão e Administração Hoteleira', 'Licenciatura', 6, '9164', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9164&code=3139');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão das Atividades Turísticas', 'Licenciatura', 6, '9921', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9921&code=3139');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão das Atividades Turísticas (regime pós-laboral)', 'Licenciatura', 6, '8442', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8442&code=3139');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Restauração e Catering', 'Licenciatura', 6, 'L131', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L131&code=3139');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cinema e Audiovisual', 'Licenciatura', 6, '9713', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9713&code=3331');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design', 'Licenciatura', 6, '9069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9069&code=3331');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fotografia', 'Licenciatura', 6, '9645', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9645&code=3331');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Multimédia', 'Licenciatura', 6, '9213', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9213&code=3331');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias e Sistemas de Informação para a Web', 'Licenciatura', 6, 'L071', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L071&code=3331');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Audiologia', 'Licenciatura', 6, '8141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8141&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia Medicinal', 'Licenciatura', 6, 'L101', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L101&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisiologia Clínica', 'Licenciatura', 6, 'L067', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L067&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ortóptica', 'Licenciatura', 6, '8143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8143&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Osteopatia', 'Licenciatura', 6, 'L136', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L136&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Saúde Ambiental', 'Licenciatura', 6, '9861', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9861&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Saúde Digital', 'Licenciatura', 6, 'L304', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L304&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia da Fala', 'Licenciatura', 6, '9890', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9890&code=7230');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia Ocupacional', 'Licenciatura', 6, '8138', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8138&code=7230');
  END IF;
END $$;

-- IPL (48 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPL' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dança', 'Licenciatura', 6, '9068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9068&code=3111');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Sociocultural', 'Licenciatura', 6, '9005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9005&code=3112');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Visuais e Tecnologias', 'Licenciatura', 6, '8307', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8307&code=3112');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3112');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica (regime pós-laboral)', 'Licenciatura', 6, '9876', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9876&code=3112');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Mediação Artística e Cultural', 'Licenciatura', 6, 'L134', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L134&code=3112');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Audiovisual e Multimédia', 'Licenciatura', 6, '9010', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9010&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Jornalismo', 'Licenciatura', 6, '9191', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9191&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Publicidade e Marketing', 'Licenciatura', 6, '9222', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9222&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Publicidade e Marketing (regime pós-laboral)', 'Licenciatura', 6, '8439', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8439&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Públicas e Comunicação Empresarial', 'Licenciatura', 6, '9231', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9231&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Públicas e Comunicação Empresarial (regime pós-laboral)', 'Licenciatura', 6, '8438', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8438&code=3113');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Composição, Direção e Formação Musical', 'Licenciatura', 6, 'L012', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L012&code=3114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Execução', 'Licenciatura', 6, '9782', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9782&code=3114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música, variante de Jazz (regime pós-laboral)', 'Licenciatura', 6, '8343', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8343&code=3114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias da Música (regime pós-laboral)', 'Licenciatura', 6, '8344', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8344&code=3114');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cinema', 'Licenciatura', 6, '9048', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9048&code=3116');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro', 'Licenciatura', 6, '9243', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9243&code=3116');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comércio e Negócios Internacionais (regime pós-laboral)', 'Licenciatura', 6, 'L035', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L035&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade (regime pós-laboral)', 'Licenciatura', 6, '9869', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9869&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças Empresariais', 'Licenciatura', 6, '9476', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9476&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças Empresariais (regime pós-laboral)', 'Licenciatura', 6, '9889', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9889&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime pós-laboral)', 'Licenciatura', 6, '9991', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9991&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria', 'Licenciatura', 6, '9242', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9242&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Solicitadoria (regime pós-laboral)', 'Licenciatura', 6, '8015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8015&code=3117');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrónica e Telecomunicações e de Computadores', 'Licenciatura', 6, '9108', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9108&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica', 'Licenciatura', 6, '9109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9109&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física Aplicada', 'Licenciatura', 6, 'L213', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L213&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática e de Computadores', 'Licenciatura', 6, '9121', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9121&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática e Multimédia', 'Licenciatura', 6, 'L052', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L052&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática, Redes e Telecomunicações', 'Licenciatura', 6, 'L119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L119&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química e Biológica', 'Licenciatura', 6, '9126', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9126&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Tecnologia e à Empresa', 'Licenciatura', 6, 'L117', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L117&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias e Gestão Municipal', 'Licenciatura', 6, 'L085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L085&code=3118');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas Laboratoriais', 'Licenciatura', 6, 'L068', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L068&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Dietética e Nutrição', 'Licenciatura', 6, '8149', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8149&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia', 'Licenciatura', 6, '9549', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9549&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisiologia Clínica', 'Licenciatura', 6, 'L067', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L067&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Imagem Médica e Radioterapia', 'Licenciatura', 6, 'L066', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L066&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ortoprotesia', 'Licenciatura', 6, '8152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8152&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ortóptica e Ciências da Visão', 'Licenciatura', 6, 'L161', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L161&code=7220');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Saúde Ambiental', 'Licenciatura', 6, '9861', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9861&code=7220');
  END IF;
END $$;

-- IPPortalegre (21 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPPortalegre' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Jornalismo e Comunicação', 'Licenciatura', 6, '9773', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9773&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social (regime pós-laboral)', 'Licenciatura', 6, '8014', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8014&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3121');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração de Publicidade e Marketing', 'Licenciatura', 6, '9670', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9670&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Animação', 'Licenciatura', 6, 'L308', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L308&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Comunicação', 'Licenciatura', 6, '9070', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9070&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Produção de Biocombustíveis', 'Licenciatura', 6, 'L309', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L309&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime pós-laboral)', 'Licenciatura', 6, '9991', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9991&code=3124');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3125');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3125');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3125');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Equinicultura', 'Licenciatura', 6, '9130', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9130&code=3125');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=7055');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Higiene Oral', 'Licenciatura', 6, '9556', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9556&code=7055');
  END IF;
END $$;

-- IPSantarém (22 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPSantarém' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia (regime pós-laboral)', 'Licenciatura', 6, '8419', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8419&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Biotecnologia Alimentar', 'Licenciatura', 6, 'L259', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L259&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Qualidade Alimentar e Nutrição Humana', 'Licenciatura', 6, 'L080', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L080&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Zootecnia', 'Licenciatura', 6, 'L003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L003&code=3141');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Ambiental e Turismo de Natureza', 'Licenciatura', 6, 'L130', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L130&code=3142');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3142');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3142');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Produção Multimédia em Educação', 'Licenciatura', 6, 'L179', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L179&code=3142');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Fiscalidade', 'Licenciatura', 6, '9498', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9498&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Marketing', 'Licenciatura', 6, '9156', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9156&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime pós-laboral)', 'Licenciatura', 6, '9991', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9991&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática', 'Licenciatura', 6, '9185', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9185&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Negócios Internacionais', 'Licenciatura', 6, '9785', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9785&code=3143');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Atividade Física e Estilos de Vida Saudáveis', 'Licenciatura', 6, 'L008', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L008&code=3145');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto, Condição Física e Saúde', 'Licenciatura', 6, 'L034', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L034&code=3145');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto de Natureza e Turismo Ativo', 'Licenciatura', 6, '9730', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9730&code=3145');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão das Organizações Desportivas', 'Licenciatura', 6, '9763', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9763&code=3145');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Treino Desportivo', 'Licenciatura', 6, '9808', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9808&code=3145');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7065');
  END IF;
END $$;

-- IPS (29 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPS' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Sociocultural', 'Licenciatura', 6, '9005', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9005&code=3151');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Social', 'Licenciatura', 6, '9054', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9054&code=3151');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto', 'Licenciatura', 6, '9563', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9563&code=3151');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3151');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução e Interpretação de Língua Gestual Portuguesa', 'Licenciatura', 6, '9633', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9633&code=3151');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Automação, Controlo e Instrumentação', 'Licenciatura', 6, '9092', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9092&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Biomédica', 'Licenciatura', 6, 'L069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L069&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia e Gestão Industrial (regime noturno)', 'Licenciatura', 6, '9862', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9862&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias do Ambiente e do Mar', 'Licenciatura', 6, 'L124', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L124&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias de Energia', 'Licenciatura', 6, '8515', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8515&code=3152');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Finanças', 'Licenciatura', 6, '9627', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9627&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Finanças (regime noturno)', 'Licenciatura', 6, '9628', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9628&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Distribuição e da Logística', 'Licenciatura', 6, '9629', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9629&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Distribuição e da Logística (regime pós-laboral)', 'Licenciatura', 6, '9993', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9993&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos', 'Licenciatura', 6, '9157', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9157&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos (regime pós-laboral)', 'Licenciatura', 6, '8111', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8111&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Sistemas de Informação', 'Licenciatura', 6, '9630', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9630&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3153');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioinformática', 'Licenciatura', 6, '9687', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9687&code=3154');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=3154');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3154');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil (regime noturno)', 'Licenciatura', 6, '9090', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9090&code=3154');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias do Petróleo', 'Licenciatura', 6, 'L100', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L100&code=3154');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=3155');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fisioterapia', 'Licenciatura', 6, '9504', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9504&code=3155');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Terapia da Fala', 'Licenciatura', 6, '9890', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9890&code=3155');
  END IF;
END $$;

-- IPVC (28 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPVC' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=3161');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=3161');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3161');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente e Geoinformática', 'Licenciatura', 6, 'L164', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L164&code=3161');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes e Cinema Digital', 'Licenciatura', 6, 'L284', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L284&code=3162');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Plásticas e Tecnologias Artísticas', 'Licenciatura', 6, 'L122', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L122&code=3162');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3162');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gerontologia', 'Licenciatura', 6, '9833', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9833&code=3162');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Ambientes', 'Licenciatura', 6, '9723', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9723&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design do Produto', 'Licenciatura', 6, '9727', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9727&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil e do Ambiente', 'Licenciatura', 6, '9743', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9743&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia da Computação Gráfica e Multimédia', 'Licenciatura', 6, '8407', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8407&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecatrónica', 'Licenciatura', 6, '9751', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9751&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Redes e Sistemas de Computadores', 'Licenciatura', 6, 'L153', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L153&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gastronomia e Artes Culinárias', 'Licenciatura', 6, 'L261', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L261&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão (regime noturno)', 'Licenciatura', 6, '9148', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9148&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Alimentar e Nutrição', 'Licenciatura', 6, 'L362', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L362&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3163');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade e Fiscalidade', 'Licenciatura', 6, '9498', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9498&code=3164');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Distribuição e Logística', 'Licenciatura', 6, '8464', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8464&code=3164');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing e Comunicação Empresariais', 'Licenciatura', 6, 'L366', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L366&code=3164');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Organização e Gestão Empresariais', 'Licenciatura', 6, '8516', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8516&code=3164');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Animação Desportiva e Turismo Ativo', 'Licenciatura', 6, 'L375', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L375&code=3165');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto e Lazer', 'Licenciatura', 6, '9731', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9731&code=3165');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7075');
  END IF;
END $$;

-- IPV (32 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPV' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Performativas', 'Licenciatura', 6, '9681', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9681&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Plásticas e Multimédia', 'Licenciatura', 6, '9347', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9347&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Social', 'Licenciatura', 6, '9054', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9054&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desporto e Atividade Física', 'Licenciatura', 6, '9850', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9850&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Social', 'Licenciatura', 6, '9084', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9084&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Publicidade e Relações Públicas', 'Licenciatura', 6, '9930', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9930&code=3181');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências e Tecnologia do Ambiente', 'Licenciatura', 6, '9709', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9709&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica', 'Licenciatura', 6, '9109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9109&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas (regime pós-laboral)', 'Licenciatura', 6, '9994', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9994&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Industrial', 'Licenciatura', 6, '8296', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8296&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia e Design de Mobiliário', 'Licenciatura', 6, '8517', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8517&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias e Design de Multimédia', 'Licenciatura', 6, '9491', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9491&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=3182');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=3185');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem Veterinária', 'Licenciatura', 6, '9085', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9085&code=3185');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Agronómica', 'Licenciatura', 6, '9086', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9086&code=3185');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Alimentar', 'Licenciatura', 6, '9087', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9087&code=3185');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Zootécnica', 'Licenciatura', 6, '9129', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9129&code=3185');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática e Telecomunicações', 'Licenciatura', 6, '9122', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9122&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Comercial', 'Licenciatura', 6, 'L021', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L021&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão e Informática', 'Licenciatura', 6, '9168', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9168&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Turística, Cultural e Patrimonial', 'Licenciatura', 6, '9179', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9179&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Secretariado de Administração', 'Licenciatura', 6, 'L116', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L116&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=3186');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7085');
  END IF;
END $$;

-- IPT (17 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'IPT' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Contabilidade', 'Licenciatura', 6, '9056', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9056&code=3241');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Empresas', 'Licenciatura', 6, '9152', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9152&code=3241');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos e Comportamento Organizacional', 'Licenciatura', 6, '9640', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9640&code=3241');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo e Gestão do Património Cultural', 'Licenciatura', 6, 'L207', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L207&code=3241');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Conservação e Restauro', 'Licenciatura', 6, '9380', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9380&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design e Tecnologia das Artes Gráficas', 'Licenciatura', 6, '9644', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9644&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Fotografia', 'Licenciatura', 6, '9645', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9645&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão da Edificação e Obras', 'Licenciatura', 6, 'L186', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L186&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Química', 'Licenciatura', 6, 'L142', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L142&code=3242');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cinema e Média Digitais', 'Licenciatura', 6, 'L371', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L371&code=3243');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Computação e Logística', 'Licenciatura', 6, 'L211', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L211&code=3243');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação Social: Jornalismo e Comunicação Empresarial', 'Licenciatura', 6, 'L297', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L297&code=3243');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=3243');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática e Tecnologias Multimédia', 'Licenciatura', 6, 'L143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L143&code=3243');
  END IF;
END $$;

-- ISCTE-IUL (32 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'ISCTE-IUL' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Antropologia', 'Licenciatura', 6, '9448', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9448&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados', 'Licenciatura', 6, 'L188', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L188&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados (regime pós-laboral)', 'Licenciatura', 6, 'L189', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L189&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Política', 'Licenciatura', 6, '9019', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9019&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática (regime pós-laboral)', 'Licenciatura', 6, '9885', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9885&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Telecomunicações e Informática', 'Licenciatura', 6, '9098', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9098&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Finanças e Contabilidade', 'Licenciatura', 6, '8029', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8029&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão Industrial e Logística', 'Licenciatura', 6, 'L030', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L030&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Marketing', 'Licenciatura', 6, '9156', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9156&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Recursos Humanos', 'Licenciatura', 6, '9157', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9157&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História Moderna e Contemporânea', 'Licenciatura', 6, '9927', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9927&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática e Gestão de Empresas', 'Licenciatura', 6, '9189', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9189&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática e Gestão de Empresas (regime pós-laboral)', 'Licenciatura', 6, '8366', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8366&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social (regime pós-laboral)', 'Licenciatura', 6, '8014', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8014&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia (regime pós-laboral)', 'Licenciatura', 6, '8109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8109&code=6800');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Desenvolvimento de Software e Aplicações', 'Licenciatura', 6, 'L278', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L278&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada e Tecnologias Digitais', 'Licenciatura', 6, 'L321', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L321&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Política, Economia e Sociedade', 'Licenciatura', 6, 'L274', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L274&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais e Automação', 'Licenciatura', 6, 'L273', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L273&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais, Edifícios e Construção Sustentável', 'Licenciatura', 6, 'L311', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L311&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais Educativas', 'Licenciatura', 6, 'L281', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L281&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais e Gestão', 'Licenciatura', 6, 'L280', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L280&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais e Inteligência Artificial', 'Licenciatura', 6, 'L277', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L277&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais e Saúde', 'Licenciatura', 6, 'L282', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L282&code=6810');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologias Digitais e Segurança de Informação', 'Licenciatura', 6, 'L329', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L329&code=6810');
  END IF;
END $$;

-- UE (40 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UE' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7030');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Agronomia', 'Licenciatura', 6, '9003', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9003&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia e Geologia', 'Licenciatura', 6, '9012', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9012&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Humana', 'Licenciatura', 6, '8262', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8262&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência e Tecnologia Animal', 'Licenciatura', 6, '9818', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9818&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ecologia e Ambiente', 'Licenciatura', 6, 'L090', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L090&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeroespacial', 'Licenciatura', 6, 'L221', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L221&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Energias Renováveis', 'Licenciatura', 6, '9910', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9910&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecatrónica', 'Licenciatura', 6, '9751', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9751&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enologia', 'Licenciatura', 6, '9752', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9752&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia', 'Licenciatura', 6, '9143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9143&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Inteligência Artificial e Ciência de Dados', 'Licenciatura', 6, 'L227', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L227&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Economia e à Gestão', 'Licenciatura', 6, '9210', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9210&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Veterinária', 'Mestrado Integrado', 10, '9847', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9847&code=0602');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=0603');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Artes Plásticas e Multimédia', 'Licenciatura', 6, '9347', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9347&code=0603');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design', 'Licenciatura', 6, '9069', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9069&code=0603');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Música', 'Licenciatura', 6, '9214', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9214&code=0603');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Teatro', 'Licenciatura', 6, '9243', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9243&code=0603');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas e da Saúde', 'Licenciatura', 6, 'L256', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L256&code=0605');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=0605');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=0605');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Reabilitação Psicomotora', 'Licenciatura', 6, '9841', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9841&code=0605');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Educação', 'Licenciatura', 6, '9026', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9026&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia e Cultura Contemporânea', 'Licenciatura', 6, 'L365', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L365&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História e Arqueologia', 'Licenciatura', 6, '8251', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8251&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas e Literaturas', 'Licenciatura', 6, 'L047', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L047&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Património Cultural', 'Licenciatura', 6, '9787', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9787&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Internacionais', 'Licenciatura', 6, '9229', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9229&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0604');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=0604');
  END IF;
END $$;

-- UAc (21 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UAc' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Enfermagem', 'Licenciatura', 6, '9500', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9500&code=7092');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciclo Básico de Medicina', 'Licenciatura', 6, '8083', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8083&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciênc de Engenharia-Eng Mecânica; Eng Eletrotécnica e de Computadores (Pre)', 'Licenciatura', 6, '8571', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8571&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Oceano (ensino em inglês)', 'Licenciatura', 6, 'A017', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=A017&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática', 'Licenciatura', 6, '9185', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9185&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Proteção Civil e Gestão de Riscos', 'Licenciatura', 6, '8524', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8524&code=0160');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Agrárias', 'Licenciatura', 6, '9022', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9022&code=0140');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Guias de Natureza e Património', 'Licenciatura', 6, 'L344', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L344&code=0140');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Veterinária (Preparatórios)', 'Licenciatura', 6, '8086', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8086&code=0140');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Comunicação e Relações Públicas', 'Licenciatura', 6, '9652', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9652&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Educação Básica', 'Licenciatura', 6, '9853', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9853&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Europeus', 'Licenciatura', 6, '9135', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9135&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Portugueses e Ingleses', 'Licenciatura', 6, 'L041', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L041&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0150');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0170');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0170');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo', 'Licenciatura', 6, '9254', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9254&code=0170');
  END IF;
END $$;

-- UC (50 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UC' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Administração Pública', 'Licenciatura', 6, '9002', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9002&code=0502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito', 'Licenciatura', 6, '9078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9078&code=0502');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Antropologia', 'Licenciatura', 6, '9448', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9448&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia', 'Licenciatura', 6, '9011', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9011&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design e Multimédia', 'Licenciatura', 6, '9891', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9891&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química', 'Licenciatura', 6, '9125', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9125&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física', 'Licenciatura', 6, '9141', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9141&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia', 'Licenciatura', 6, '9146', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9146&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Cidades Sustentáveis e Inteligentes', 'Licenciatura', 6, 'L285', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L285&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Inteligência Artificial e Ciência de Dados', 'Licenciatura', 6, 'L227', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L227&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química', 'Licenciatura', 6, '9223', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9223&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química Medicinal', 'Licenciatura', 6, '8408', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8408&code=0501');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arqueologia', 'Licenciatura', 6, '9006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9006&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência da Informação', 'Licenciatura', 6, '9694', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9694&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Artísticos', 'Licenciatura', 6, '9132', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9132&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Clássicos', 'Licenciatura', 6, '9133', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9133&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Europeus', 'Licenciatura', 6, '9135', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9135&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia', 'Licenciatura', 6, '9143', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9143&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História da Arte', 'Licenciatura', 6, '9182', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9182&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Jornalismo e Comunicação', 'Licenciatura', 6, '9773', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9773&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas Modernas', 'Licenciatura', 6, '9779', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9779&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Português', 'Licenciatura', 6, '8393', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8393&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Turismo, Território e Patrimónios', 'Licenciatura', 6, 'L109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L109&code=0505');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Marinha', 'Licenciatura', 6, '9013', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9013&code=0521');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Bioanalíticas', 'Licenciatura', 6, '9819', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9819&code=0504');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=0504');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Farmácia Biomédica', 'Licenciatura', 6, '9832', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9832&code=0504');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=0508');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Educação', 'Licenciatura', 6, '9026', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9026&code=0507');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0507');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Serviço Social', 'Licenciatura', 6, '9238', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9238&code=0507');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Relações Internacionais', 'Licenciatura', 6, '9229', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9229&code=0503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0503');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=0506');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina Dentária', 'Mestrado Integrado', 10, '9548', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9548&code=0506');
  END IF;
END $$;

-- NOVA (44 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'NOVA' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Antropologia', 'Licenciatura', 6, '9448', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9448&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arqueologia', 'Licenciatura', 6, '9006', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9006&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Política e Relações Internacionais', 'Licenciatura', 6, '9020', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9020&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Linguagem', 'Licenciatura', 6, '9040', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9040&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Musicais', 'Licenciatura', 6, '9046', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9046&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Portugueses', 'Licenciatura', 6, '9917', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9917&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geografia e Planeamento Regional', 'Licenciatura', 6, '9145', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9145&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História', 'Licenciatura', 6, '9181', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9181&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'História da Arte', 'Licenciatura', 6, '9182', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9182&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Línguas, Literaturas e Culturas', 'Licenciatura', 6, '9204', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9204&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia (regime pós-laboral)', 'Licenciatura', 6, '8109', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8109&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tradução', 'Licenciatura', 6, '9252', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9252&code=0902');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biologia Celular e Molecular', 'Licenciatura', 6, '9348', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9348&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Conservação - Restauro', 'Licenciatura', 6, '8036', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8036&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia do Ambiente', 'Licenciatura', 6, '9099', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9099&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Biomédica', 'Licenciatura', 6, '9455', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9455&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Comunicações e de Informação', 'Licenciatura', 6, 'L358', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L358&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, 'L209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L209&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Física', 'Licenciatura', 6, '9113', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9113&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Materiais', 'Licenciatura', 6, '9096', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9096&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica', 'Licenciatura', 6, '9123', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9123&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia de Micro e Nanotecnologias', 'Licenciatura', 6, 'L231', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L231&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Química e Biológica', 'Licenciatura', 6, '9126', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9126&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Geologia para a Sustentabilidade', 'Licenciatura', 6, 'L370', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L370&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática', 'Licenciatura', 6, '9209', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9209&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática Aplicada à Gestão do Risco', 'Licenciatura', 6, 'L167', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L167&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química Aplicada', 'Licenciatura', 6, '9224', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9224&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia Agro-Industrial', 'Licenciatura', 6, 'L286', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L286&code=0903');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência de Dados', 'Licenciatura', 6, 'L188', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L188&code=0906');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão de Informação', 'Licenciatura', 6, '9155', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9155&code=0906');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sistemas e Tecnologias de Informação', 'Licenciatura', 6, '8259', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8259&code=0906');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Nutrição', 'Licenciatura', 6, '9554', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9554&code=0901');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=0901');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Direito', 'Licenciatura', 6, '9078', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9078&code=0911');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0904');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos do Mar', 'Licenciatura', 6, 'L313', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L313&code=0904');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0904');
  END IF;
END $$;

-- UBI (36 cursos)
DO $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT id INTO inst_id FROM instituicoes WHERE sigla = 'UBI' LIMIT 1;
  IF inst_id IS NOT NULL THEN
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Arquitetura', 'Mestrado Integrado', 10, '9257', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9257&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Bioquímica', 'Licenciatura', 6, '9015', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9015&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Biotecnologia', 'Licenciatura', 6, '9016', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9016&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciência Política e Relações Internacionais', 'Licenciatura', 6, '9020', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9020&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Biomédicas', 'Licenciatura', 6, '9351', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9351&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Comunicação', 'Licenciatura', 6, '9023', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9023&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências da Cultura', 'Licenciatura', 6, '9025', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9025&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências do Desporto', 'Licenciatura', 6, '9707', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9707&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Ciências Farmacêuticas', 'Mestrado Integrado', 10, '9494', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9494&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Cinema', 'Licenciatura', 6, '9048', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9048&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Computação Criativa e Realidade Virtual', 'Licenciatura', 6, 'L331', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L331&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Industrial', 'Licenciatura', 6, '9074', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9074&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design de Moda', 'Licenciatura', 6, '9071', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9071&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Design Multimédia', 'Licenciatura', 6, '9075', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9075&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Economia', 'Licenciatura', 6, '9081', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9081&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Aeronáutica', 'Licenciatura', 6, '9740', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9740&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Civil', 'Licenciatura', 6, '9089', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9089&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletromecânica', 'Licenciatura', 6, '9105', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9105&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Eletrotécnica e de Computadores', 'Licenciatura', 6, '9112', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9112&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia e Gestão Industrial', 'Licenciatura', 6, '9104', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9104&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Informática', 'Licenciatura', 6, '9119', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9119&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Engenharia Mecânica Computacional', 'Licenciatura', 6, 'L295', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L295&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Estudos Portugueses e Espanhóis', 'Licenciatura', 6, '9918', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9918&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Filosofia', 'Licenciatura', 6, '9139', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9139&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Física e Aplicações', 'Licenciatura', 6, 'L205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L205&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Gestão', 'Licenciatura', 6, '9147', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9147&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Informática Web, Móvel e na Nuvem', 'Licenciatura', 6, 'L303', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L303&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Inteligência Artificial e Ciência de Dados', 'Licenciatura', 6, 'L227', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L227&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Marketing', 'Licenciatura', 6, '9205', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9205&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Matemática e Aplicações', 'Licenciatura', 6, '9835', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9835&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Medicina', 'Mestrado Integrado', 10, '9813', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9813&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Optometria e Ciências da Visão', 'Licenciatura', 6, '8184', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=8184&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Psicologia', 'Licenciatura', 6, '9219', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9219&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Química Industrial', 'Licenciatura', 6, '9225', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9225&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Sociologia', 'Licenciatura', 6, '9240', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=9240&code=0400');
    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)
    VALUES (inst_id, 'Tecnologia e Produto de Moda Sustentável', 'Licenciatura', 6, 'L258', 'https://www.dges.gov.pt/guias/detcursopi.asp?codc=L258&code=0400');
  END IF;
END $$;

-- Total courses inserted: 1132
-- Skipped institutions (private/not in our DB): 101
