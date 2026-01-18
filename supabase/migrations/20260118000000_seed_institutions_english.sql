-- Seed: Portuguese Higher Education Institutions
-- Data source: DGES (Direção-Geral do Ensino Superior)
-- This migration uses the English table name 'institutions'

-- Clear existing data first (if any)
DELETE FROM institutions;

-- ==========================================
-- UNIVERSIDADES PÚBLICAS
-- ==========================================

INSERT INTO institutions (name, slug, country, website_url) VALUES
('Universidade dos Açores', 'universidade-acores', 'PT', 'https://www.uac.pt/'),
('Universidade do Algarve', 'universidade-algarve', 'PT', 'https://www.ualg.pt/'),
('Universidade de Aveiro', 'universidade-aveiro', 'PT', 'https://www.ua.pt/'),
('Universidade da Beira Interior', 'universidade-beira-interior', 'PT', 'https://www.ubi.pt/'),
('Universidade de Coimbra', 'universidade-coimbra', 'PT', 'https://www.uc.pt/'),
('Universidade de Évora', 'universidade-evora', 'PT', 'https://www.uevora.pt/'),
('Universidade de Lisboa', 'universidade-lisboa', 'PT', 'https://www.ulisboa.pt/'),
('Universidade da Madeira', 'universidade-madeira', 'PT', 'https://www.uma.pt/'),
('Universidade do Minho', 'universidade-minho', 'PT', 'https://www.uminho.pt/'),
('Universidade NOVA de Lisboa', 'universidade-nova-lisboa', 'PT', 'https://www.unl.pt/'),
('Universidade do Porto', 'universidade-porto', 'PT', 'https://www.up.pt/'),
('Universidade de Trás-os-Montes e Alto Douro', 'utad', 'PT', 'https://www.utad.pt/'),
('Universidade Aberta', 'universidade-aberta', 'PT', 'https://www.uab.pt/');

-- ==========================================
-- INSTITUTOS UNIVERSITÁRIOS
-- ==========================================

INSERT INTO institutions (name, slug, country, website_url) VALUES
('ISCTE - Instituto Universitário de Lisboa', 'iscte-iul', 'PT', 'https://www.iscte-iul.pt/'),
('Instituto Universitário Militar', 'ium', 'PT', 'https://ium.pt/');

-- ==========================================
-- INSTITUTOS POLITÉCNICOS PÚBLICOS
-- ==========================================

INSERT INTO institutions (name, slug, country, website_url) VALUES
('Instituto Politécnico de Beja', 'ipbeja', 'PT', 'https://www.ipbeja.pt/'),
('Instituto Politécnico de Bragança', 'ipb', 'PT', 'https://www.ipb.pt/'),
('Instituto Politécnico de Castelo Branco', 'ipcb', 'PT', 'https://www.ipcb.pt/'),
('Instituto Politécnico do Cávado e do Ave', 'ipca', 'PT', 'https://www.ipca.pt/'),
('Instituto Politécnico de Coimbra', 'ipc', 'PT', 'https://www.ipc.pt/'),
('Instituto Politécnico da Guarda', 'ipg', 'PT', 'https://www.ipg.pt/'),
('Instituto Politécnico de Leiria', 'ipleiria', 'PT', 'https://www.ipleiria.pt/'),
('Instituto Politécnico de Lisboa', 'ipl', 'PT', 'https://www.ipl.pt/'),
('Instituto Politécnico de Portalegre', 'ipportalegre', 'PT', 'https://www.ipportalegre.pt/'),
('Instituto Politécnico do Porto', 'ipp', 'PT', 'https://www.ipp.pt/'),
('Instituto Politécnico de Santarém', 'ipsantarem', 'PT', 'https://www.ipsantarem.pt/'),
('Instituto Politécnico de Setúbal', 'ips-setubal', 'PT', 'https://www.ips.pt/'),
('Instituto Politécnico de Tomar', 'ipt', 'PT', 'https://www.ipt.pt/'),
('Instituto Politécnico de Viana do Castelo', 'ipvc', 'PT', 'https://www.ipvc.pt/'),
('Instituto Politécnico de Viseu', 'ipv', 'PT', 'https://www.ipv.pt/');

-- ==========================================
-- ESCOLAS SUPERIORES AUTÓNOMAS PÚBLICAS
-- ==========================================

INSERT INTO institutions (name, slug, country, website_url) VALUES
('Escola Superior de Enfermagem de Coimbra', 'esenfc', 'PT', 'https://www.esenfc.pt/'),
('Escola Superior de Enfermagem de Lisboa', 'esel', 'PT', 'https://www.esel.pt/'),
('Escola Superior de Enfermagem do Porto', 'esep', 'PT', 'https://www.esenf.pt/'),
('Escola Superior de Hotelaria e Turismo do Estoril', 'eshte', 'PT', 'https://www.eshte.pt/'),
('Escola Superior Náutica Infante D. Henrique', 'enidh', 'PT', 'https://www.enautica.pt/');

-- ==========================================
-- UNIVERSIDADES PRIVADAS
-- ==========================================

INSERT INTO institutions (name, slug, country, website_url) VALUES
('Universidade Católica Portuguesa', 'ucp', 'PT', 'https://www.ucp.pt/'),
('Universidade Lusófona', 'ulusofona', 'PT', 'https://www.ulusofona.pt/'),
('Universidade Europeia', 'ueuropeia', 'PT', 'https://www.europeia.pt/'),
('Universidade Portucalense', 'upt', 'PT', 'https://www.upt.pt/'),
('Universidade Fernando Pessoa', 'ufp', 'PT', 'https://www.ufp.pt/'),
('Universidade Lusíada', 'ulusiada', 'PT', 'https://www.ulusiada.pt/'),
('Universidade Autónoma de Lisboa', 'ual', 'PT', 'https://www.ual.pt/');
