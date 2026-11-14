import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { logger } from '@/lib/logger';

type Language = 'pt' | 'en';

interface Translations {
  [key: string]: {
    pt: string;
    en: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.dashboard': { pt: 'Hoje', en: 'Today' },
  'nav.schedule': { pt: 'Horário', en: 'Schedule' },
  'nav.exams': { pt: 'Exames', en: 'Exams' },
  'nav.assignments': { pt: 'Trabalhos', en: 'Assignments' },
  'nav.tasks': { pt: 'Exames e trabalhos', en: 'Exams and assignments' },
  'nav.tasksShort': { pt: 'Trabalhos', en: 'Tasks' },
  'nav.more': { pt: 'Mais', en: 'More' },
  'nav.reportBug': { pt: 'Reportar um problema', en: 'Report a problem' },
  'nav.signOut': { pt: 'Sair', en: 'Sign out' },
  'nav.search': { pt: 'Pesquisar', en: 'Search' },
  'nav.grades': { pt: 'Notas', en: 'Grades' },
  'nav.courses': { pt: 'Cadeiras', en: 'Courses' },
  'nav.attendance': { pt: 'Presenças', en: 'Attendance' },
  'nav.library': { pt: 'Biblioteca', en: 'Library' },
  'nav.settings': { pt: 'Definições', en: 'Settings' },
  'nav.admin': { pt: 'Administração', en: 'Admin' },
  'nav.academic': { pt: 'Académico', en: 'Academic' },
  'nav.system': { pt: 'Sistema', en: 'System' },

  // Dashboard
  'dashboard.welcome': { pt: 'Bem-vindo ao seu painel académico', en: 'Welcome to your academic dashboard' },
  'dashboard.progress': { pt: 'Acompanhe o seu progresso, consulte notas e exames, e organize os seus estudos de forma eficiente.', en: 'Track your progress, check grades and exams, and organize your studies efficiently.' },
  'dashboard.viewStats': { pt: 'Ver Estatísticas Completas', en: 'View Full Statistics' },
  'dashboard.enrolledCourses': { pt: 'Cadeiras Inscritas', en: 'Enrolled Courses' },
  'dashboard.examCalendar': { pt: 'Calendário de Exames', en: 'Exam Calendar' },
  'dashboard.viewAll': { pt: 'Ver todas', en: 'View all' },
  'dashboard.viewAllMasc': { pt: 'Ver todos', en: 'View all' },
  'dashboard.yourCourse': { pt: 'O teu curso', en: 'Your course' },

  // Exams
  'exams.name': { pt: 'Nome do Exame', en: 'Exam Name' },
  'exams.course': { pt: 'Cadeira', en: 'Course' },
  'exams.date': { pt: 'Data', en: 'Date' },
  'exams.time': { pt: 'Hora', en: 'Time' },
  'exams.location': { pt: 'Local', en: 'Location' },
  'exams.status': { pt: 'Estado', en: 'Status' },
  'exams.scheduled': { pt: 'Agendado', en: 'Scheduled' },
  'exams.completed': { pt: 'Concluído', en: 'Completed' },

  // Assignments
  'dashboard.assignments': { pt: 'Trabalhos Pendentes', en: 'Pending Assignments' },
  'assignments.name': { pt: 'Nome do Trabalho', en: 'Assignment Name' },
  'assignments.course': { pt: 'Cadeira', en: 'Course' },
  'assignments.dueDate': { pt: 'Data de Entrega', en: 'Due Date' },
  'assignments.type': { pt: 'Tipo', en: 'Type' },
  'assignments.status': { pt: 'Estado', en: 'Status' },
  'assignments.completed': { pt: 'Entregue', en: 'Submitted' },
  'assignments.pending': { pt: 'Pendente', en: 'Pending' },
  'assignments.urgent': { pt: 'Urgente', en: 'Urgent' },

  // Settings
  'settings.title': { pt: 'Definições', en: 'Settings' },
  'settings.subtitle': { pt: 'Gere o teu perfil e preferências', en: 'Manage your profile and preferences' },
  'settings.profile': { pt: 'Perfil', en: 'Profile' },
  'settings.profileDesc': { pt: 'Informações pessoais e académicas', en: 'Personal and academic information' },
  'settings.notifications': { pt: 'Notificações', en: 'Notifications' },
  'settings.notificationsDesc': { pt: 'Controla as tuas notificações', en: 'Control your notifications' },
  'settings.preferences': { pt: 'Preferências', en: 'Preferences' },
  'settings.preferencesDesc': { pt: 'Personaliza a aparência', en: 'Customize appearance' },
  'settings.firstName': { pt: 'Nome', en: 'First Name' },
  'settings.lastName': { pt: 'Apelido', en: 'Last Name' },
  'settings.university': { pt: 'Universidade', en: 'University' },
  'settings.studentNumber': { pt: 'Nº Estudante', en: 'Student ID' },
  'settings.course': { pt: 'Curso', en: 'Course' },
  'settings.year': { pt: 'Ano', en: 'Year' },
  'settings.semester': { pt: 'Semestre', en: 'Semester' },
  'settings.theme': { pt: 'Tema', en: 'Theme' },
  'settings.language': { pt: 'Idioma', en: 'Language' },
  'settings.themeLight': { pt: 'Claro', en: 'Light' },
  'settings.themeDark': { pt: 'Escuro', en: 'Dark' },
  'settings.themeSystem': { pt: 'Sistema', en: 'System' },
  'settings.emailNotifications': { pt: 'Notificações por email', en: 'Email notifications' },
  'settings.emailNotificationsDesc': { pt: 'Recebe atualizações por email', en: 'Receive updates by email' },
  'settings.pushNotifications': { pt: 'Notificações push', en: 'Push notifications' },
  'settings.pushNotificationsDesc': { pt: 'Recebe notificações no browser', en: 'Receive browser notifications' },
  'settings.save': { pt: 'Guardar alterações', en: 'Save changes' },
  'settings.saving': { pt: 'A guardar...', en: 'Saving...' },
  'settings.signOut': { pt: 'Terminar sessão', en: 'Sign out' },
  'settings.select': { pt: 'Seleciona', en: 'Select' },
  'settings.profilePhoto': { pt: 'Foto de perfil', en: 'Profile photo' },
  'settings.photoLimit': { pt: 'JPG, PNG. Máx 2MB', en: 'JPG, PNG. Max 2MB' },

  // Auth
  'auth.login': { pt: 'Entrar', en: 'Sign in' },
  'auth.signup': { pt: 'Criar conta', en: 'Sign up' },
  'auth.loginTitle': { pt: 'Entra na tua conta', en: 'Sign in to your account' },
  'auth.signupTitle': { pt: 'Cria a tua conta', en: 'Create your account' },
  'auth.email': { pt: 'Email', en: 'Email' },
  'auth.password': { pt: 'Password', en: 'Password' },
  'auth.processing': { pt: 'A processar...', en: 'Processing...' },
  'auth.continueWith': { pt: 'ou continua com', en: 'or continue with' },
  'auth.noAccount': { pt: 'Ainda não tens conta?', en: "Don't have an account?" },
  'auth.hasAccount': { pt: 'Já tens conta?', en: 'Already have an account?' },

  // Onboarding
  'onboarding.title': { pt: 'Vamos personalizar a tua experiência', en: "Let's personalize your experience" },
  'onboarding.university': { pt: 'Universidade', en: 'University' },
  'onboarding.whereStudy': { pt: 'Onde estudas?', en: 'Where do you study?' },
  'onboarding.course': { pt: 'Curso', en: 'Course' },
  'onboarding.whatCourse': { pt: 'Qual é o teu curso?', en: 'What is your course?' },
  'onboarding.academicYear': { pt: 'Ano Letivo', en: 'Academic Year' },
  'onboarding.whatYear': { pt: 'Em que ano estás?', en: 'What year are you in?' },
  'onboarding.next': { pt: 'Seguinte', en: 'Next' },
  'onboarding.back': { pt: 'Voltar', en: 'Back' },
  'onboarding.skip': { pt: 'Saltar', en: 'Skip' },
  'onboarding.complete': { pt: 'Concluir', en: 'Complete' },

  // Schedule
  'schedule.title': { pt: 'Horário', en: 'Schedule' },
  'schedule.subtitle': { pt: 'O teu horário semanal de aulas', en: 'Your weekly class schedule' },
  'schedule.today': { pt: 'Hoje', en: 'Today' },
  'schedule.week': { pt: 'Semana', en: 'Week' },
  'schedule.noClasses': { pt: 'Sem aulas', en: 'No classes' },
  'schedule.room': { pt: 'Sala', en: 'Room' },
  'schedule.monday': { pt: 'Segunda', en: 'Monday' },
  'schedule.tuesday': { pt: 'Terça', en: 'Tuesday' },
  'schedule.wednesday': { pt: 'Quarta', en: 'Wednesday' },
  'schedule.thursday': { pt: 'Quinta', en: 'Thursday' },
  'schedule.friday': { pt: 'Sexta', en: 'Friday' },
  'schedule.saturday': { pt: 'Sábado', en: 'Saturday' },
  'schedule.sunday': { pt: 'Domingo', en: 'Sunday' },
  'schedule.theoretical': { pt: 'Teórica', en: 'Lecture' },
  'schedule.practical': { pt: 'Prática', en: 'Practical' },
  'schedule.lab': { pt: 'Laboratório', en: 'Lab' },
  'schedule.calendar': { pt: 'Calendário', en: 'Calendar' },
  'schedule.events': { pt: 'Eventos', en: 'Events' },
  'schedule.tasks': { pt: 'Tarefas', en: 'Tasks' },
  'schedule.addEvent': { pt: 'Adicionar Evento', en: 'Add Event' },
  'schedule.addTask': { pt: 'Adicionar Tarefa', en: 'Add Task' },
  'schedule.eventTitle': { pt: 'Título do Evento', en: 'Event Title' },
  'schedule.taskTitle': { pt: 'Título da Tarefa', en: 'Task Title' },
  'schedule.selectDate': { pt: 'Selecionar Data', en: 'Select Date' },
  'schedule.noEvents': { pt: 'Sem eventos para esta data', en: 'No events for this date' },
  'schedule.noTasks': { pt: 'Sem tarefas pendentes', en: 'No pending tasks' },
  'schedule.completed': { pt: 'Concluída', en: 'Completed' },
  'schedule.pending': { pt: 'Pendente', en: 'Pending' },
  'schedule.delete': { pt: 'Eliminar', en: 'Delete' },
  'schedule.cancel': { pt: 'Cancelar', en: 'Cancel' },
  'schedule.save': { pt: 'Guardar', en: 'Save' },
  'schedule.edit': { pt: 'Editar', en: 'Edit' },
  'schedule.editClass': { pt: 'Editar Aula', en: 'Edit Class' },
  'schedule.editEvent': { pt: 'Editar Evento', en: 'Edit Event' },
  'schedule.className': { pt: 'Nome da Cadeira', en: 'Course Name' },
  'schedule.abbreviation': { pt: 'Abreviatura', en: 'Abbreviation' },
  'schedule.startTime': { pt: 'Hora de Início', en: 'Start Time' },
  'schedule.endTime': { pt: 'Hora de Fim', en: 'End Time' },
  'schedule.category': { pt: 'Categoria', en: 'Category' },
  'schedule.categoryClass': { pt: 'Aula', en: 'Class' },
  'schedule.categoryExam': { pt: 'Exame', en: 'Exam' },
  'schedule.categoryDelivery': { pt: 'Entrega', en: 'Delivery' },
  'schedule.categoryMeeting': { pt: 'Reunião', en: 'Meeting' },
  'schedule.categoryPersonal': { pt: 'Pessoal', en: 'Personal' },
  'schedule.categoryOther': { pt: 'Outro', en: 'Other' },
  'schedule.clickToAdd': { pt: 'Clique para adicionar evento', en: 'Click to add event' },
  'schedule.dragToMove': { pt: 'Arraste para mover', en: 'Drag to move' },
  'schedule.description': { pt: 'Descrição', en: 'Description' },
  'schedule.location': { pt: 'Local/Sala', en: 'Location/Room' },
  'schedule.type': { pt: 'Tipo de Aula', en: 'Class Type' },
  'schedule.addNew': { pt: 'Adicionar Novo', en: 'Add New' },
  'schedule.dayOfWeek': { pt: 'Dia da Semana', en: 'Day of Week' },
  'schedule.recurring': { pt: 'Repetir semanalmente', en: 'Repeat weekly' },
  'schedule.weekView': { pt: 'Semana', en: 'Week' },
  'schedule.monthView': { pt: 'Mês', en: 'Month' },
  'schedule.tasksPanel': { pt: 'Tarefas do Dia', en: 'Tasks for the Day' },
  'schedule.openTasks': { pt: 'Ver Tarefas', en: 'View Tasks' },
  'schedule.noTasksForDay': { pt: 'Sem tarefas para este dia', en: 'No tasks for this day' },

  // Common
  'common.loading': { pt: 'A carregar...', en: 'Loading...' },
  'common.search': { pt: 'Pesquisar...', en: 'Search...' },
  'common.student': { pt: 'Estudante', en: 'Student' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('pt');

  useEffect(() => {
    const stored = localStorage.getItem('language') as Language | null;
    if (stored) {
      setLanguage(stored);
    }
  }, []);

  const updateLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      logger.warn('Missing translation', { key });
      return key;
    }
    return translation[language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: updateLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
