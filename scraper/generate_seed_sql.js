/**
 * Generate SQL seed file from scraped DGES data
 *
 * Usage: node scraper/generate_seed_sql.js
 * Input: scraper/dges_courses.json
 * Output: supabase/migrations/20260116000005_seed_all_courses.sql
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Map DGES institution codes to our siglas
// The DGES uses 4-digit codes that we need to map to our institutions
const institutionCodeMapping = {
  // Universidades Públicas (códigos 0xxx)
  '0100': 'UC',   // Universidade de Coimbra
  '0200': 'UMinho', // Universidade do Minho
  '0300': 'UA',   // Universidade de Aveiro
  '0400': 'UBI',  // Universidade da Beira Interior
  '0500': 'UAlg', // Universidade do Algarve
  '0600': 'UE',   // Universidade de Évora
  '0700': 'UE',   // Universidade de Évora (faculdades)
  '0800': 'UTAD', // Universidade de Trás-os-Montes
  '0900': 'NOVA', // Universidade NOVA de Lisboa
  '1000': 'UMinho', // Universidade do Minho
  '1100': 'UAc',  // Universidade dos Açores
  '1200': 'UTAD', // UTAD
  '1300': 'UAb',  // Universidade Aberta
  // ULisboa (faculdades têm códigos 15xx)
  '1500': 'ULisboa',
  '1501': 'ULisboa', // FA
  '1502': 'ULisboa', // FBA
  '1503': 'ULisboa', // FC
  '1504': 'ULisboa', // FD
  '1505': 'ULisboa', // FF
  '1506': 'ULisboa', // FL
  '1507': 'ULisboa', // FM
  '1508': 'ULisboa', // FMD
  '1509': 'ULisboa', // FMV
  '1515': 'ULisboa', // ISA
  '1516': 'ULisboa', // ISCSP
  '1518': 'ULisboa', // IST
  // UP (faculdades têm códigos 11xx e 54xx)
  '1101': 'UP',
  '1102': 'UP', // FAUP
  '1103': 'UP', // FCUP
  '1104': 'UP', // FCNAUP
  '1105': 'UP', // FD
  '1106': 'UP', // FEP
  '1107': 'UP', // FL
  '1108': 'UP', // FM
  '1109': 'UP', // FMD
  '1110': 'UP', // FPCE
  '1111': 'UP', // ICBAS
  '5402': 'UP', // FBAUP

  // ISCTE (código 68xx)
  '6800': 'ISCTE-IUL',

  // Institutos Politécnicos (códigos 3xxx)
  '3010': 'IPBeja',
  '3020': 'IPB',
  '3021': 'IPBeja',
  '3022': 'IPBeja',
  '3030': 'IPCB',
  '3040': 'IPC',
  '3041': 'IPB',
  '3042': 'IPB',
  '3043': 'IPB',
  '3050': 'IPG',
  '3051': 'IPCB',
  '3052': 'IPCB',
  '3053': 'IPCB',
  '3054': 'IPCB',
  '3060': 'IPLeiria',
  '3061': 'IPC',
  '3062': 'IPC',
  '3063': 'IPC',
  '3070': 'IPPortalegre',
  '3080': 'IPSantarém',
  '3090': 'IPVC',
  '3091': 'IPG',
  '3100': 'IPL',
  '3101': 'IPLeiria',
  '3102': 'IPLeiria',
  '3103': 'IPLeiria',
  '3104': 'IPLeiria',
  '3105': 'IPLeiria',
  '3110': 'IPP',
  '3111': 'IPL',
  '3112': 'IPL',
  '3113': 'IPL',
  '3114': 'IPL',
  '3115': 'IPL',
  '3120': 'IPS',
  '3121': 'IPPortalegre',
  '3122': 'IPPortalegre',
  '3123': 'IPPortalegre',
  '3124': 'IPPortalegre',
  '3125': 'IPPortalegre',
  '3130': 'IPT',
  '3131': 'IPP',
  '3132': 'IPP',
  '3133': 'IPP',
  '3134': 'IPP',
  '3135': 'IPP',
  '3136': 'IPP',
  '3140': 'IPV',
  '3141': 'IPSantarém',
  '3142': 'IPSantarém',
  '3143': 'IPSantarém',
  '3144': 'IPSantarém',
  '3145': 'IPSantarém',
  '3150': 'IPCA',
  '3151': 'IPS',
  '3152': 'IPS',
  '3153': 'IPS',
  '3154': 'IPS',
  '3160': 'ESEnfC',
  '3161': 'IPVC',
  '3162': 'IPVC',
  '3163': 'IPVC',
  '3164': 'IPVC',
  '3165': 'IPVC',
  '3170': 'ESEL',
  '3171': 'IPT',
  '3172': 'IPT',
  '3173': 'IPT',
  '3180': 'ESEP',
  '3181': 'IPV',
  '3182': 'IPV',
  '3183': 'IPV',
  '3184': 'IPV',
  '3190': 'ESHTE',
  '3191': 'IPCA',
  '3192': 'IPCA',
  '3193': 'IPCA',
  '3200': 'ENIDH',

  // Escolas de Saúde
  '7200': 'IPL',
  '7210': 'IPC',
  '7220': 'IPL',
  '7230': 'IPP',
  '7240': 'IPS',

  // Madeira
  '1300': 'UMa',
  '1301': 'UMa',
  '1302': 'UMa',
  '1303': 'UMa',
  '1304': 'UMa',
  '1305': 'UMa',
  '1306': 'UMa',
};

// Fallback: map institution names to siglas
const institutionNameMapping = {
  'Universidade dos Açores': 'UAc',
  'Universidade do Algarve': 'UAlg',
  'Universidade de Aveiro': 'UA',
  'Universidade da Beira Interior': 'UBI',
  'Universidade de Coimbra': 'UC',
  'Universidade de Évora': 'UE',
  'Universidade de Lisboa': 'ULisboa',
  'Universidade da Madeira': 'UMa',
  'Universidade do Minho': 'UMinho',
  'Universidade Nova de Lisboa': 'NOVA',
  'Universidade do Porto': 'UP',
  'Universidade de Trás-os-Montes e Alto Douro': 'UTAD',
  'Universidade Aberta': 'UAb',
  'ISCTE': 'ISCTE-IUL',
  'Instituto Politécnico de Beja': 'IPBeja',
  'Instituto Politécnico de Bragança': 'IPB',
  'Instituto Politécnico de Castelo Branco': 'IPCB',
  'Instituto Politécnico do Cávado e do Ave': 'IPCA',
  'Instituto Politécnico de Coimbra': 'IPC',
  'Instituto Politécnico da Guarda': 'IPG',
  'Instituto Politécnico de Leiria': 'IPLeiria',
  'Instituto Politécnico de Lisboa': 'IPL',
  'Instituto Politécnico de Portalegre': 'IPPortalegre',
  'Instituto Politécnico do Porto': 'IPP',
  'Instituto Politécnico de Santarém': 'IPSantarém',
  'Instituto Politécnico de Setúbal': 'IPS',
  'Instituto Politécnico de Tomar': 'IPT',
  'Instituto Politécnico de Viana do Castelo': 'IPVC',
  'Instituto Politécnico de Viseu': 'IPV',
};

function findSigla(codigo, nome) {
  // Try code mapping first
  if (codigo && institutionCodeMapping[codigo]) {
    return institutionCodeMapping[codigo];
  }

  // Try name mapping
  for (const [key, sigla] of Object.entries(institutionNameMapping)) {
    if (nome && nome.includes(key)) {
      return sigla;
    }
  }

  return null;
}

function escapeSQL(str) {
  if (!str) return 'NULL';
  return `'${str.replace(/'/g, "''")}'`;
}

function generateSQL(data) {
  let sql = `-- Auto-generated seed file from DGES data
-- Generated at: ${new Date().toISOString()}
-- Source: scraper/dges_courses.json
-- Total institutions in source: ${data.totalInstitutions}
-- Total courses in source: ${data.uniqueCourses}

-- Clear existing courses (keep institutions)
TRUNCATE cadeiras CASCADE;
TRUNCATE cursos CASCADE;

`;

  let courseCount = 0;
  let skippedInstitutions = [];
  const coursesPerSigla = {};

  for (const inst of data.institutions) {
    const sigla = findSigla(inst.codigo, inst.nome);

    if (!sigla) {
      skippedInstitutions.push(`${inst.nome} (${inst.codigo})`);
      continue;
    }

    if (!coursesPerSigla[sigla]) {
      coursesPerSigla[sigla] = [];
    }

    for (const curso of inst.cursos) {
      // Avoid duplicates within same sigla
      const exists = coursesPerSigla[sigla].some(
        c => c.nome === curso.nome && c.grau === curso.grau
      );
      if (!exists) {
        coursesPerSigla[sigla].push(curso);
      }
    }
  }

  // Generate SQL for each sigla
  for (const [sigla, cursos] of Object.entries(coursesPerSigla)) {
    sql += `-- ${sigla} (${cursos.length} cursos)\n`;
    sql += `DO $$\nDECLARE\n  inst_id UUID;\nBEGIN\n`;
    sql += `  SELECT id INTO inst_id FROM instituicoes WHERE sigla = '${sigla}' LIMIT 1;\n`;
    sql += `  IF inst_id IS NOT NULL THEN\n`;

    for (const curso of cursos) {
      // Determine duration based on degree type
      let duracao = 6; // default 3 years
      if (curso.grau === 'Mestrado Integrado') duracao = 10;
      else if (curso.grau === 'Mestrado') duracao = 4;
      else if (curso.grau === 'CTeSP') duracao = 4;
      else if (curso.grau === 'Doutoramento') duracao = 6;

      sql += `    INSERT INTO cursos (instituicao_id, nome, grau, duracao_semestres, codigo_curso, link_oficial)\n`;
      sql += `    VALUES (inst_id, ${escapeSQL(curso.nome)}, ${escapeSQL(curso.grau)}, ${duracao}, ${escapeSQL(curso.codigoCurso)}, ${escapeSQL(curso.linkDGES)});\n`;
      courseCount++;
    }

    sql += `  END IF;\n`;
    sql += `END $$;\n\n`;
  }

  sql += `-- Total courses inserted: ${courseCount}\n`;
  sql += `-- Skipped institutions (private/not in our DB): ${skippedInstitutions.length}\n`;

  console.log(`\nSkipped ${skippedInstitutions.length} institutions (private universities, etc.):`);
  skippedInstitutions.slice(0, 10).forEach(i => console.log(`  - ${i}`));
  if (skippedInstitutions.length > 10) {
    console.log(`  ... and ${skippedInstitutions.length - 10} more`);
  }

  return sql;
}

// Main
const inputPath = path.join(__dirname, 'dges_courses.json');
const outputPath = path.join(__dirname, '..', 'supabase', 'migrations', '20260116000005_seed_all_courses.sql');

if (!fs.existsSync(inputPath)) {
  console.error('Error: dges_courses.json not found. Run scrape_dges.js first.');
  process.exit(1);
}

console.log('Reading scraped data...');
const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));

console.log(`Processing ${data.institutions.length} institutions...`);
const sql = generateSQL(data);

console.log('\nWriting SQL file...');
fs.writeFileSync(outputPath, sql);

console.log(`\nDone! SQL file created: ${outputPath}`);
console.log('Run this migration in Supabase to populate the courses.');
