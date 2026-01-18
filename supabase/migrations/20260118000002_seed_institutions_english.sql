-- Seed: Portuguese Higher Education Institutions
-- Uses English column names after normalization migration

-- Clear existing data first (if any)
DELETE FROM institutions;

-- ==========================================
-- UNIVERSIDADES PÚBLICAS
-- ==========================================

INSERT INTO institutions (name, abbreviation, type, city, district, website, country, slug, is_active) VALUES
('Universidade dos Açores', 'UAc', 'Universidade Pública', 'Ponta Delgada', 'Açores', 'https://www.uac.pt/', 'PT', 'universidade-acores', true),
('Universidade do Algarve', 'UAlg', 'Universidade Pública', 'Faro', 'Faro', 'https://www.ualg.pt/', 'PT', 'universidade-algarve', true),
('Universidade de Aveiro', 'UA', 'Universidade Pública', 'Aveiro', 'Aveiro', 'https://www.ua.pt/', 'PT', 'universidade-aveiro', true),
('Universidade da Beira Interior', 'UBI', 'Universidade Pública', 'Covilhã', 'Castelo Branco', 'https://www.ubi.pt/', 'PT', 'universidade-beira-interior', true),
('Universidade de Coimbra', 'UC', 'Universidade Pública', 'Coimbra', 'Coimbra', 'https://www.uc.pt/', 'PT', 'universidade-coimbra', true),
('Universidade de Évora', 'UE', 'Universidade Pública', 'Évora', 'Évora', 'https://www.uevora.pt/', 'PT', 'universidade-evora', true),
('Universidade de Lisboa', 'ULisboa', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.ulisboa.pt/', 'PT', 'universidade-lisboa', true),
('Universidade da Madeira', 'UMa', 'Universidade Pública', 'Funchal', 'Madeira', 'https://www.uma.pt/', 'PT', 'universidade-madeira', true),
('Universidade do Minho', 'UMinho', 'Universidade Pública', 'Braga', 'Braga', 'https://www.uminho.pt/', 'PT', 'universidade-minho', true),
('Universidade NOVA de Lisboa', 'NOVA', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.unl.pt/', 'PT', 'universidade-nova-lisboa', true),
('Universidade do Porto', 'UP', 'Universidade Pública', 'Porto', 'Porto', 'https://www.up.pt/', 'PT', 'universidade-porto', true),
('Universidade de Trás-os-Montes e Alto Douro', 'UTAD', 'Universidade Pública', 'Vila Real', 'Vila Real', 'https://www.utad.pt/', 'PT', 'utad', true),
('Universidade Aberta', 'UAb', 'Universidade Pública', 'Lisboa', 'Lisboa', 'https://www.uab.pt/', 'PT', 'universidade-aberta', true);

-- ==========================================
-- INSTITUTOS UNIVERSITÁRIOS
-- ==========================================

INSERT INTO institutions (name, abbreviation, type, city, district, website, country, slug, is_active) VALUES
('ISCTE - Instituto Universitário de Lisboa', 'ISCTE-IUL', 'Instituto Universitário', 'Lisboa', 'Lisboa', 'https://www.iscte-iul.pt/', 'PT', 'iscte-iul', true),
('Instituto Universitário Militar', 'IUM', 'Instituto Universitário', 'Lisboa', 'Lisboa', 'https://ium.pt/', 'PT', 'ium', true);

-- ==========================================
-- INSTITUTOS POLITÉCNICOS PÚBLICOS
-- ==========================================

INSERT INTO institutions (name, abbreviation, type, city, district, website, country, slug, is_active) VALUES
('Instituto Politécnico de Beja', 'IPBeja', 'Instituto Politécnico', 'Beja', 'Beja', 'https://www.ipbeja.pt/', 'PT', 'ipbeja', true),
('Instituto Politécnico de Bragança', 'IPB', 'Instituto Politécnico', 'Bragança', 'Bragança', 'https://www.ipb.pt/', 'PT', 'ipb', true),
('Instituto Politécnico de Castelo Branco', 'IPCB', 'Instituto Politécnico', 'Castelo Branco', 'Castelo Branco', 'https://www.ipcb.pt/', 'PT', 'ipcb', true),
('Instituto Politécnico do Cávado e do Ave', 'IPCA', 'Instituto Politécnico', 'Barcelos', 'Braga', 'https://www.ipca.pt/', 'PT', 'ipca', true),
('Instituto Politécnico de Coimbra', 'IPC', 'Instituto Politécnico', 'Coimbra', 'Coimbra', 'https://www.ipc.pt/', 'PT', 'ipc', true),
('Instituto Politécnico da Guarda', 'IPG', 'Instituto Politécnico', 'Guarda', 'Guarda', 'https://www.ipg.pt/', 'PT', 'ipg', true),
('Instituto Politécnico de Leiria', 'IPLeiria', 'Instituto Politécnico', 'Leiria', 'Leiria', 'https://www.ipleiria.pt/', 'PT', 'ipleiria', true),
('Instituto Politécnico de Lisboa', 'IPL', 'Instituto Politécnico', 'Lisboa', 'Lisboa', 'https://www.ipl.pt/', 'PT', 'ipl', true),
('Instituto Politécnico de Portalegre', 'IPPortalegre', 'Instituto Politécnico', 'Portalegre', 'Portalegre', 'https://www.ipportalegre.pt/', 'PT', 'ipportalegre', true),
('Instituto Politécnico do Porto', 'IPP', 'Instituto Politécnico', 'Porto', 'Porto', 'https://www.ipp.pt/', 'PT', 'ipp', true),
('Instituto Politécnico de Santarém', 'IPSantarém', 'Instituto Politécnico', 'Santarém', 'Santarém', 'https://www.ipsantarem.pt/', 'PT', 'ipsantarem', true),
('Instituto Politécnico de Setúbal', 'IPS', 'Instituto Politécnico', 'Setúbal', 'Setúbal', 'https://www.ips.pt/', 'PT', 'ips-setubal', true),
('Instituto Politécnico de Tomar', 'IPT', 'Instituto Politécnico', 'Tomar', 'Santarém', 'https://www.ipt.pt/', 'PT', 'ipt', true),
('Instituto Politécnico de Viana do Castelo', 'IPVC', 'Instituto Politécnico', 'Viana do Castelo', 'Viana do Castelo', 'https://www.ipvc.pt/', 'PT', 'ipvc', true),
('Instituto Politécnico de Viseu', 'IPV', 'Instituto Politécnico', 'Viseu', 'Viseu', 'https://www.ipv.pt/', 'PT', 'ipv', true);

-- ==========================================
-- ESCOLAS SUPERIORES AUTÓNOMAS PÚBLICAS
-- ==========================================

INSERT INTO institutions (name, abbreviation, type, city, district, website, country, slug, is_active) VALUES
('Escola Superior de Enfermagem de Coimbra', 'ESEnfC', 'Escola Superior', 'Coimbra', 'Coimbra', 'https://www.esenfc.pt/', 'PT', 'esenfc', true),
('Escola Superior de Enfermagem de Lisboa', 'ESEL', 'Escola Superior', 'Lisboa', 'Lisboa', 'https://www.esel.pt/', 'PT', 'esel', true),
('Escola Superior de Enfermagem do Porto', 'ESEP', 'Escola Superior', 'Porto', 'Porto', 'https://www.esenf.pt/', 'PT', 'esep', true),
('Escola Superior de Hotelaria e Turismo do Estoril', 'ESHTE', 'Escola Superior', 'Estoril', 'Lisboa', 'https://www.eshte.pt/', 'PT', 'eshte', true),
('Escola Superior Náutica Infante D. Henrique', 'ENIDH', 'Escola Superior', 'Paço de Arcos', 'Lisboa', 'https://www.enautica.pt/', 'PT', 'enidh', true);

-- ==========================================
-- UNIVERSIDADES PRIVADAS
-- ==========================================

INSERT INTO institutions (name, abbreviation, type, city, district, website, country, slug, is_active) VALUES
('Universidade Católica Portuguesa', 'UCP', 'Universidade Privada', 'Lisboa', 'Lisboa', 'https://www.ucp.pt/', 'PT', 'ucp', true),
('Universidade Lusófona', 'ULHT', 'Universidade Privada', 'Lisboa', 'Lisboa', 'https://www.ulusofona.pt/', 'PT', 'ulusofona', true),
('Universidade Europeia', 'UE', 'Universidade Privada', 'Lisboa', 'Lisboa', 'https://www.europeia.pt/', 'PT', 'ueuropeia', true),
('Universidade Portucalense', 'UPT', 'Universidade Privada', 'Porto', 'Porto', 'https://www.upt.pt/', 'PT', 'upt', true),
('Universidade Fernando Pessoa', 'UFP', 'Universidade Privada', 'Porto', 'Porto', 'https://www.ufp.pt/', 'PT', 'ufp', true),
('Universidade Lusíada', 'ULusíada', 'Universidade Privada', 'Lisboa', 'Lisboa', 'https://www.ulusiada.pt/', 'PT', 'ulusiada', true),
('Universidade Autónoma de Lisboa', 'UAL', 'Universidade Privada', 'Lisboa', 'Lisboa', 'https://www.ual.pt/', 'PT', 'ual', true);
