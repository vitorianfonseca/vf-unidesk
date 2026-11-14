// Texto do ecrã "Hoje". Vive aqui, e não em useLanguage, porque quase todas as
// frases levam números e plurais, e o `t()` da app não interpola.

export type Lang = 'pt' | 'en';

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const todayCopy = {
  pt: {
    greeting: (hour: number, name?: string | null) => {
      const base = hour < 6 ? 'Boa noite' : hour < 12 ? 'Bom dia' : hour < 20 ? 'Boa tarde' : 'Boa noite';
      return name ? `${base}, ${name}.` : `${base}.`;
    },
    inClassUntil: 'Estás em',
    until: 'até às',
    youHave: 'A seguir tens',
    at: 'às',
    noClassesToday: 'Hoje não tens aulas.',
    noMoreClassesToday: 'Já não tens mais aulas hoje.',
    nextClassOn: 'A próxima é',
    deadlinesThisWeek: (n: number) => `${n} ${plural(n, 'entrega', 'entregas')} esta semana`,
    overdueCount: (n: number) => `${n} em atraso`,
    nothingDue: 'Nada para entregar esta semana.',
    and: 'e',
    yourDay: 'O teu dia',
    fullSchedule: 'Ver horário',
    now: 'Agora',
    next: 'A seguir',
    done: 'Terminada',
    noClassesTitle: 'Dia sem aulas',
    noClassesBody: 'Bom dia para adiantar entregas ou rever matéria.',
    toDeliver: 'Para entregar',
    allTasks: 'Ver tudo',
    noDeadlinesTitle: 'Nada para entregar esta semana',
    noDeadlinesBody: 'Quando criares trabalhos com data, aparecem aqui.',
    addTask: 'Criar trabalho',
    markDone: (title: string) => `Marcar "${title}" como concluído`,
    markedDone: 'Trabalho concluído',
    undo: 'Anular',
    couldNotUpdate: 'Não foi possível atualizar o trabalho',
    relative: (days: number, overdue: boolean) => {
      if (overdue && days === 0) return 'Era para hoje';
      if (days < 0) return `Atrasado ${-days} ${plural(-days, 'dia', 'dias')}`;
      if (days === 0) return 'Hoje';
      if (days === 1) return 'Amanhã';
      return `Em ${days} dias`;
    },
    nextExam: 'Próximo exame',
    daysLeft: (n: number) => (n === 0 ? 'É hoje' : n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`),
    noExamTitle: 'Sem exames marcados',
    noExamBody: 'Marca os exames para veres a contagem aqui.',
    addExam: 'Marcar exame',
    attendance: 'Presenças',
    attendanceOk: 'Presenças em dia em todas as cadeiras.',
    attendanceEmpty: 'Ainda sem presenças registadas.',
    belowMinimum: 'Abaixo do mínimo',
    atLimit: 'No limite: não podes faltar mais',
    minimum: (pct: number) => `mínimo ${pct} %`,
    average: 'Média atual',
    outOf20: 'em 20',
    noGradesTitle: 'Ainda sem notas',
    noGradesBody: 'Regista as classificações para acompanhares a média.',
    allGrades: 'Ver notas',
    passMark: 'Linha dos 9,5',
    subjects: 'Cadeiras',
    startTitle: 'Começa por criar as tuas cadeiras',
    startBody: 'Com as cadeiras criadas, este ecrã passa a mostrar as aulas do dia, as entregas e os exames.',
    startAction: 'Criar cadeiras',
    loadErrorTitle: 'Não foi possível carregar os teus dados',
    loadErrorBody: 'Verifica a ligação à internet e tenta outra vez.',
    retry: 'Tentar outra vez',
  },
  en: {
    greeting: (hour: number, name?: string | null) => {
      const base = hour < 6 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 20 ? 'Good afternoon' : 'Good evening';
      return name ? `${base}, ${name}.` : `${base}.`;
    },
    inClassUntil: "You're in",
    until: 'until',
    youHave: 'Up next:',
    at: 'at',
    noClassesToday: 'No classes today.',
    noMoreClassesToday: 'No more classes today.',
    nextClassOn: 'Next one is',
    deadlinesThisWeek: (n: number) => `${n} ${plural(n, 'deadline', 'deadlines')} this week`,
    overdueCount: (n: number) => `${n} overdue`,
    nothingDue: 'Nothing due this week.',
    and: 'and',
    yourDay: 'Your day',
    fullSchedule: 'Open schedule',
    now: 'Now',
    next: 'Up next',
    done: 'Finished',
    noClassesTitle: 'No classes today',
    noClassesBody: 'A good day to get ahead on deadlines or review.',
    toDeliver: 'Due soon',
    allTasks: 'See all',
    noDeadlinesTitle: 'Nothing due this week',
    noDeadlinesBody: 'Assignments with a due date show up here.',
    addTask: 'Add assignment',
    markDone: (title: string) => `Mark "${title}" as done`,
    markedDone: 'Assignment completed',
    undo: 'Undo',
    couldNotUpdate: 'Could not update the assignment',
    relative: (days: number, overdue: boolean) => {
      if (overdue && days === 0) return 'Was due today';
      if (days < 0) return `${-days} ${plural(-days, 'day', 'days')} overdue`;
      if (days === 0) return 'Today';
      if (days === 1) return 'Tomorrow';
      return `In ${days} days`;
    },
    nextExam: 'Next exam',
    daysLeft: (n: number) => (n === 0 ? "It's today" : n === 1 ? '1 day left' : `${n} days left`),
    noExamTitle: 'No exams scheduled',
    noExamBody: 'Add your exams to see the countdown here.',
    addExam: 'Add exam',
    attendance: 'Attendance',
    attendanceOk: 'Attendance is on track in every course.',
    attendanceEmpty: 'No attendance recorded yet.',
    belowMinimum: 'Below the minimum',
    atLimit: "At the limit: you can't miss another",
    minimum: (pct: number) => `minimum ${pct}%`,
    average: 'Current average',
    outOf20: 'out of 20',
    noGradesTitle: 'No grades yet',
    noGradesBody: 'Record your grades to track your average.',
    allGrades: 'See grades',
    passMark: 'Pass mark (9.5)',
    subjects: 'Courses',
    startTitle: 'Start by adding your courses',
    startBody: 'Once your courses exist, this screen shows today’s classes, deadlines and exams.',
    startAction: 'Add courses',
    loadErrorTitle: "Couldn't load your data",
    loadErrorBody: 'Check your internet connection and try again.',
    retry: 'Try again',
  },
} as const;

export type TodayCopy = (typeof todayCopy)[Lang];
