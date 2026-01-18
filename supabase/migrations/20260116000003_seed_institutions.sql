-- Seed: Portuguese Higher Education Institutions
-- Data source: DGES (Direção-Geral do Ensino Superior)

-- Clear existing data first
TRUNCATE instituicoes CASCADE;

-- ==========================================
-- UNIVERSIDADES PÚBLICAS
-- ==========================================

INSERT INTO instituicoes (nome, sigla, tipo, cidade, distrito, website, codigo_dges) VALUES
('Universidade dos Açores', 'UAc', 'Universidade Pública', 'Ponta Delgada', 'Açores', 'https://www.uac.pt/', '1100'),
('Universidade do Algarve', 'UAlg', 'Universidade Pública', 'Faro', 'Faro', 'https://www.ualg.pt/', '0500'),
('Universidade de Aveiro', 'UA', 'Universidade Pública', 'Aveiro', 'Aveiro', 'https://www.ua.pt/', '0300'),
('Universidade da Beira Interior', 'UBI', 'Universidade Pública', 'Covilhã', 'Castelo Branco', 'https://www.ubi.pt/', '0600'),
('Universidade de Coimbra', 'UC', 'Universidade Pública', 'Coimbra', 'Coimbra', 'https://www.uc.pt/', '0100'),
('Universidade de Évora', 'UE', 'Universidade Pública', 'Évora', 'Évora', 'https://www.uevora.pt/', '0700'),
('Universidade de Lisboa', 'ULisboa', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.ulisboa.pt/', '0900'),
('Universidade da Madeira', 'UMa', 'Universidade Pública', 'Funchal', 'Madeira', 'https://www.uma.pt/', '1200'),
('Universidade do Minho', 'UMinho', 'Universidade Pública', 'Braga', 'Braga', 'https://www.uminho.pt/', '0200'),
('Universidade NOVA de Lisboa', 'NOVA', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.unl.pt/', '1000'),
('Universidade do Porto', 'UP', 'Universidade Pública', 'Porto', 'Porto', 'https://www.up.pt/', '0400'),
('Universidade de Trás-os-Montes e Alto Douro', 'UTAD', 'Universidade Pública', 'Vila Real', 'Vila Real', 'https://www.utad.pt/', '0800'),
('Universidade Aberta', 'UAb', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.uab.pt/', '1300');

-- ==========================================
-- INSTITUTOS UNIVERSITÁRIOS
-- ==========================================

INSERT INTO instituicoes (nome, sigla, tipo, cidade, distrito, website, codigo_dges) VALUES
('ISCTE - Instituto Universitário de Lisboa', 'ISCTE-IUL', 'Instituto Universitário', 'Lisboa', 'Lisboa', 'https://www.iscte-iul.pt/', '1400'),
('Instituto Universitário Militar', 'IUM', 'Instituto Universitário', 'Lisboa', 'Lisboa', 'https://ium.pt/', '1500');

-- ==========================================
-- INSTITUTOS POLITÉCNICOS PÚBLICOS
-- ==========================================

INSERT INTO instituicoes (nome, sigla, tipo, cidade, distrito, website, codigo_dges) VALUES
('Instituto Politécnico de Beja', 'IPBeja', 'Instituto Politécnico', 'Beja', 'Beja', 'https://www.ipbeja.pt/', '3010'),
('Instituto Politécnico de Bragança', 'IPB', 'Instituto Politécnico', 'Bragança', 'Bragança', 'https://www.ipb.pt/', '3020'),
('Instituto Politécnico de Castelo Branco', 'IPCB', 'Instituto Politécnico', 'Castelo Branco', 'Castelo Branco', 'https://www.ipcb.pt/', '3030'),
('Instituto Politécnico do Cávado e do Ave', 'IPCA', 'Instituto Politécnico', 'Barcelos', 'Braga', 'https://www.ipca.pt/', '3150'),
('Instituto Politécnico de Coimbra', 'IPC', 'Instituto Politécnico', 'Coimbra', 'Coimbra', 'https://www.ipc.pt/', '3040'),
('Instituto Politécnico da Guarda', 'IPG', 'Instituto Politécnico', 'Guarda', 'Guarda', 'https://www.ipg.pt/', '3050'),
('Instituto Politécnico de Leiria', 'IPLeiria', 'Instituto Politécnico', 'Leiria', 'Leiria', 'https://www.ipleiria.pt/', '3060'),
('Instituto Politécnico de Lisboa', 'IPL', 'Instituto Politécnico', 'Lisboa', 'Lisboa', 'https://www.ipl.pt/', '3100'),
('Instituto Politécnico de Portalegre', 'IPPortalegre', 'Instituto Politécnico', 'Portalegre', 'Portalegre', 'https://www.ipportalegre.pt/', '3070'),
('Instituto Politécnico do Porto', 'IPP', 'Instituto Politécnico', 'Porto', 'Porto', 'https://www.ipp.pt/', '3110'),
('Instituto Politécnico de Santarém', 'IPSantarém', 'Instituto Politécnico', 'Santarém', 'Santarém', 'https://www.ipsantarem.pt/', '3080'),
('Instituto Politécnico de Setúbal', 'IPS', 'Instituto Politécnico', 'Setúbal', 'Setúbal', 'https://www.ips.pt/', '3120'),
('Instituto Politécnico de Tomar', 'IPT', 'Instituto Politécnico', 'Tomar', 'Santarém', 'https://www.ipt.pt/', '3130'),
('Instituto Politécnico de Viana do Castelo', 'IPVC', 'Instituto Politécnico', 'Viana do Castelo', 'Viana do Castelo', 'https://www.ipvc.pt/', '3090'),
('Instituto Politécnico de Viseu', 'IPV', 'Instituto Politécnico', 'Viseu', 'Viseu', 'https://www.ipv.pt/', '3140');

-- ==========================================
-- ESCOLAS SUPERIORES NÃO INTEGRADAS (Públicas)
-- ==========================================

INSERT INTO instituicoes (nome, sigla, tipo, cidade, distrito, website, codigo_dges) VALUES
('Escola Superior de Enfermagem de Coimbra', 'ESEnfC', 'Instituto Politécnico', 'Coimbra', 'Coimbra', 'https://www.esenfc.pt/', '3160'),
('Escola Superior de Enfermagem de Lisboa', 'ESEL', 'Instituto Politécnico', 'Lisboa', 'Lisboa', 'https://www.esel.pt/', '3170'),
('Escola Superior de Enfermagem do Porto', 'ESEP', 'Instituto Politécnico', 'Porto', 'Porto', 'https://www.esenf.pt/', '3180'),
('Escola Superior de Hotelaria e Turismo do Estoril', 'ESHTE', 'Instituto Politécnico', 'Estoril', 'Lisboa', 'https://www.eshte.pt/', '3190'),
('Escola Superior Náutica Infante D. Henrique', 'ENIDH', 'Instituto Politécnico', 'Paço de Arcos', 'Lisboa', 'https://www.enautica.pt/', '3200');

-- Verify the count
-- SELECT tipo, COUNT(*) FROM instituicoes GROUP BY tipo ORDER BY tipo;
