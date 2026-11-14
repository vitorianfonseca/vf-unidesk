// Dados de demonstração para as capturas e testes de ponta a ponta.
// Tudo é relativo a `now`, para o "Hoje" ter sempre o que mostrar.

export const USER_ID = '11111111-1111-4111-8111-111111111111';
export const USER_EMAIL = 'demo@unidesk.test';

let seq = 0;
const uid = (prefix) => {
  seq += 1;
  return `${prefix}0000000-0000-4000-8000-${String(seq).padStart(12, '0')}`;
};

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

function at(base, dayOffset, hours, minutes = 0) {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function dateOnly(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Próxima ocorrência (hoje incluído) de um dia da semana. */
function nextWeekday(base, weekday) {
  const d = new Date(base);
  const diff = (weekday - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + diff);
  return d;
}

export function buildFixtures({ now = new Date(), empty = false } = {}) {
  seq = 0;
  const created = at(now, -60, 9).toISOString();
  const stamp = { created_at: created, updated_at: created };

  const profile = {
    id: uid('a'),
    user_id: USER_ID,
    first_name: 'Vitória',
    last_name: 'Fonseca',
    avatar_url: null,
    date_of_birth: null,
    university: 'Politécnico de Leiria',
    student_number: '2231234',
    course: 'Engenharia Informática',
    academic_year: 3,
    current_semester: 1,
    theme: 'light',
    language: 'pt',
    email_notifications: true,
    push_notifications: false,
    onboarding_completed: true,
    ...stamp,
  };

  const db = {
    profiles: [profile],
    user_roles: [{ id: uid('a'), user_id: USER_ID, role: 'user', created_at: created }],
    subjects: [],
    academic_events: [],
    exams: [],
    assignments: [],
    grades: [],
    attendance: [],
    notes: [],
    folders: [],
    files: [],
    resource_folders: [],
    resource_files: [],
    notifications: [],
    bug_reports: [],
    institutions: [],
    courses: [],
    course_subjects: [],
  };

  if (empty) return db;

  const subjectDefs = [
    ['Desenvolvimento de Aplicações Distribuídas', 'DAD', '#2F6FED', 'Marco Monteiro', 'D.S.02', 6],
    ['Engenharia de Software', 'ES', '#E0503A', 'Catarina Reis', 'A.1.04', 6],
    ['Inteligência Artificial', 'IA', '#8B5CF6', 'Rui Rijo', 'D.2.11', 6],
    ['Sistemas de Gestão de Informação', 'SGI', '#0E9F8A', 'Vítor Távora', 'A.S.07', 5],
    ['Programação Avançada', 'PA', '#D4860B', 'Patrício Domingues', 'D.1.03', 6],
    ['Segurança Informática', 'SI', '#C2417A', 'Nuno Costa', 'D.2.05', 5],
  ];

  db.subjects = subjectDefs.map(([name, abbreviation, color, professor, room, credits]) => ({
    id: uid('b'),
    user_id: USER_ID,
    name,
    slug: abbreviation.toLowerCase(),
    abbreviation,
    code: abbreviation,
    credits,
    color,
    semester: 1,
    academic_year: '2026/2027',
    professor,
    room,
    schedule: null,
    min_attendance_pct: 75,
    ...stamp,
  }));

  const [dad, es, ia, sgi, pa, si] = db.subjects;

  // Aulas semanais: [cadeira, dia da semana, início, fim]
  const classes = [
    [dad, 1, 9, 11], [es, 1, 14, 16],
    [ia, 2, 9, 11], [pa, 2, 11, 13], [sgi, 2, 16, 18],
    [dad, 3, 14, 17], [si, 3, 9, 11],
    [pa, 4, 9, 12], [ia, 4, 14, 16],
    [es, 5, 9, 11], [sgi, 5, 11, 13], [si, 5, 14, 16],
    [dad, 6, 10, 12],
  ];
  for (const [subject, weekday, startH, endH] of classes) {
    const day = nextWeekday(at(now, -7, 0), weekday);
    const start = new Date(day); start.setHours(startH, 0, 0, 0);
    const end = new Date(day); end.setHours(endH, 0, 0, 0);
    db.academic_events.push({
      id: uid('c'),
      user_id: USER_ID,
      subject_id: subject.id,
      title: subject.name,
      abbreviation: subject.abbreviation,
      description: null,
      event_type: 'class',
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      location: subject.room,
      is_recurring: true,
      recurrence_rule: `BYDAY=${BYDAY[weekday]}`,
      ...stamp,
    });
  }
  // Uma aula ainda hoje, daqui a pouco, para o "Hoje" ter sempre próxima aula.
  {
    const start = new Date(now.getTime() + 50 * 60 * 1000);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    db.academic_events.push({
      id: uid('c'), user_id: USER_ID, subject_id: ia.id, title: ia.name,
      abbreviation: ia.abbreviation, description: 'Aula de reposição', event_type: 'class',
      start_time: start.toISOString(), end_time: end.toISOString(), location: ia.room,
      is_recurring: false, recurrence_rule: null, ...stamp,
    });
  }
  db.academic_events.push(
    {
      id: uid('c'), user_id: USER_ID, subject_id: es.id, title: 'Reunião de grupo — sprint 3',
      abbreviation: null, description: 'Rever o backlog antes da entrega', event_type: 'meeting',
      start_time: at(now, 1, 17).toISOString(), end_time: at(now, 1, 18).toISOString(),
      location: 'Biblioteca, sala 3', is_recurring: false, recurrence_rule: null, ...stamp,
    },
    {
      id: uid('c'), user_id: USER_ID, subject_id: null, title: 'Ginásio',
      abbreviation: null, description: null, event_type: 'personal',
      start_time: at(now, 2, 18, 30).toISOString(), end_time: at(now, 2, 19, 30).toISOString(),
      location: null, is_recurring: false, recurrence_rule: null, ...stamp,
    },
  );

  db.exams = [
    { subject: dad, title: 'Teste 1', date: at(now, 6, 10).toISOString(), room: 'Auditório 1', type: 'normal', duration: 120, is_completed: false, grade: null },
    { subject: ia, title: 'Exame época normal', date: at(now, 23, 14).toISOString(), room: 'D.2.11', type: 'normal', duration: 150, is_completed: false, grade: null },
    { subject: pa, title: 'Teste intermédio', date: at(now, -12, 9).toISOString(), room: 'D.1.03', type: 'normal', duration: 90, is_completed: true, grade: 15.5 },
    { subject: si, title: 'Exame de recurso', date: at(now, 54, 9, 30).toISOString(), room: null, type: 'resit', duration: null, is_completed: false, grade: null },
  ].map(({ subject, ...e }) => ({
    id: uid('d'), user_id: USER_ID, subject_id: subject.id, max_grade: 20, notes: null, ...e, ...stamp,
  }));

  db.assignments = [
    { subject: es, title: 'Relatório de requisitos', due: at(now, 1, 23, 59), priority: 'high', status: 'in_progress' },
    { subject: dad, title: 'Projeto — API REST e autenticação', due: at(now, 3, 23, 59), priority: 'high', status: 'pending' },
    { subject: sgi, title: 'Ficha prática 4', due: at(now, 5, 18), priority: 'medium', status: 'pending' },
    { subject: ia, title: 'Trabalho de pesquisa — algoritmos A*', due: at(now, 16, 23, 59), priority: 'low', status: 'pending' },
    { subject: si, title: 'Laboratório de criptografia', due: at(now, -2, 23, 59), priority: 'medium', status: 'pending' },
    { subject: pa, title: 'Exercícios do capítulo 2', due: at(now, -9, 23, 59), priority: 'low', status: 'completed', grade: 17 },
    { subject: es, title: 'Diagrama de casos de uso', due: null, priority: 'low', status: 'pending' },
  ].map(({ subject, due, grade = null, ...a }) => ({
    id: uid('e'), user_id: USER_ID, subject_id: subject.id, description: null,
    due_date: due ? due.toISOString() : null, grade, max_grade: 20, ...a, ...stamp,
  }));

  db.grades = [
    [pa, 'Teste intermédio', 15.5, 40, -12],
    [pa, 'Exercícios cap. 2', 17, 10, -9],
    [dad, 'Ficha 1', 13, 10, -20],
    [dad, 'Ficha 2', 16.5, 10, -8],
    [es, 'Apresentação da proposta', 18, 15, -15],
    [sgi, 'Mini-teste 1', 11.5, 20, -18],
    [sgi, 'Ficha prática 2', 14, 10, -6],
    [ia, 'Quiz 1', 9, 10, -14],
    [si, 'Laboratório 1', 16, 15, -11],
  ].map(([subject, name, grade, weight, offset]) => ({
    id: uid('f'), user_id: USER_ID, subject_id: subject.id, name, grade, max_grade: 20,
    weight, date: dateOnly(at(now, offset, 12)), notes: null, ...stamp,
  }));

  // Presenças: SGI fica abaixo dos 75 %, IA mesmo no limite.
  const attendancePlan = [
    [dad, 'PPPPPPLPPPPP'],
    [es, 'PPPPEPPPPP'],
    [ia, 'PPAPPPAPPPPA'],
    [sgi, 'PAPAPPAPAP'],
    [pa, 'PPPPPPPPPPPP'],
    [si, 'PPPLPPPPAP'],
  ];
  const statusOf = { P: 'present', A: 'absent', L: 'late', E: 'excused' };
  for (const [subject, plan] of attendancePlan) {
    [...plan].forEach((code, i) => {
      db.attendance.push({
        id: uid('9'), user_id: USER_ID, subject_id: subject.id,
        date: dateOnly(at(now, -(plan.length - i) * 4 + 1, 12)),
        status: statusOf[code], notes: code === 'E' ? 'Consulta médica' : null, created_at: created,
      });
    });
  }

  const paragraph = (text) => ({ type: 'paragraph', content: [{ type: 'text', text, styles: {} }] });
  const heading = (text, level) => ({ type: 'heading', props: { level }, content: [{ type: 'text', text, styles: {} }] });
  const bullet = (text) => ({ type: 'bulletListItem', content: [{ type: 'text', text, styles: {} }] });

  const folder = { id: uid('8'), user_id: USER_ID, subject_id: pa.id, parent_id: null, name: 'Resumos', ...stamp };
  db.folders = [folder];
  db.notes = [
    {
      subject: pa, folder_id: folder.id, title: 'Resumo — Aula 1: Programação Funcional',
      content: [
        heading('Programação Funcional', 1),
        paragraph('Paradigma baseado em funções puras, sem estado partilhado nem efeitos secundários.'),
        heading('Conceitos-chave', 2),
        bullet('Imutabilidade — os dados não mudam depois de criados'),
        bullet('Funções de ordem superior (map, filter, reduce)'),
        bullet('Avaliação lazy vs. eager'),
        paragraph('Ver slides 12–28 para os exemplos em Java Streams.'),
      ],
    },
    { subject: pa, folder_id: null, title: 'Exercícios Cap. 2 — Streams', content: [heading('Exercícios', 1), paragraph('Resolver do 2.1 ao 2.9.')] },
    { subject: pa, folder_id: null, title: 'Dúvidas para o teste', content: [paragraph('Perguntar sobre Optional e flatMap.')] },
    { subject: dad, folder_id: null, title: 'Arquitetura REST', content: [heading('REST', 1), paragraph('Recursos, verbos e códigos de estado.')] },
    { subject: ia, folder_id: null, title: 'Procura informada', content: [heading('A*', 1), paragraph('f(n) = g(n) + h(n)')] },
  ].map(({ subject, ...n }, i) => ({
    id: uid('7'), user_id: USER_ID, subject_id: subject.id, parent_id: null,
    content_type: 'blocknote', is_favorite: i === 0, deleted_at: null, ...n,
    created_at: created, updated_at: new Date(now.getTime() - (i * 26 + 3) * 3600 * 1000).toISOString(),
  }));

  db.resource_folders = [
    { id: uid('6'), user_id: USER_ID, subject_id: pa.id, parent_id: null, name: 'Slides', color: '#D4860B', icon: 'folder', position: 0, ...stamp },
  ];

  db.notifications = [
    { id: uid('5'), user_id: USER_ID, type: 'deadline', title: 'Relatório de requisitos entrega amanhã', message: 'Engenharia de Software', read: false, data: null, created_at: at(now, 0, 8).toISOString() },
    { id: uid('5'), user_id: USER_ID, type: 'grade', title: 'Nova nota em Programação Avançada', message: 'Teste intermédio: 15,5', read: false, data: null, created_at: at(now, -1, 16).toISOString() },
    { id: uid('5'), user_id: USER_ID, type: 'info', title: 'Bem-vinda ao Unidesk', message: null, read: true, data: null, created_at: created },
  ];

  const inst = {
    id: uid('4'), name: 'Instituto Politécnico de Leiria', abbreviation: 'IPLeiria', city: 'Leiria', type: 'polytechnic',
    country: 'Portugal', district: 'Leiria', slug: 'ipleiria', is_active: true, address: null, codigo_dges: null,
    email: null, logo_url: null, phone: null, website: null, ...stamp,
  };
  db.institutions = [inst];
  db.courses = [{
    id: uid('3'), institution_id: inst.id, name: 'Engenharia Informática', degree_level: 'licenciatura',
    duration_semesters: 6, slug: 'engenharia-informatica', is_active: true, code: '9119', total_credits: 180, ...stamp,
  }];

  return db;
}
