import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// Types
export interface Exam {
  id: string;
  subject: string;
  abbreviation: string;
  date: Date;
  time: string;
  location: string;
  type: 'normal' | 'recurso' | 'especial';
  status: 'upcoming' | 'completed' | 'missed';
  grade?: number;
}

export type Priority = 'low' | 'medium' | 'high';
export type AssignmentStatus = 'todo' | 'in_progress' | 'completed' | 'submitted';

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: Date;
  priority: Priority;
  status: AssignmentStatus;
  progress: number;
  grade?: number;
  files: string[];
}

interface AcademicEventsContextType {
  // Exams
  exams: Exam[];
  addExam: (exam: Omit<Exam, 'id'>) => void;
  updateExam: (id: string, exam: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  markExamCompleted: (id: string, grade?: number) => void;
  
  // Assignments
  assignments: Assignment[];
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  updateAssignment: (id: string, assignment: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;
  updateAssignmentProgress: (id: string, progress: number) => void;
  markAssignmentSubmitted: (id: string) => void;
}

const AcademicEventsContext = createContext<AcademicEventsContextType | null>(null);

export function AcademicEventsProvider({ children }: { children: ReactNode }) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  // Exam handlers
  const addExam = useCallback((exam: Omit<Exam, 'id'>) => {
    const newExam: Exam = {
      ...exam,
      id: `exam-${Date.now()}`,
    };
    setExams(prev => [...prev, newExam]);
  }, []);

  const updateExam = useCallback((id: string, examUpdate: Partial<Exam>) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, ...examUpdate } : e));
  }, []);

  const deleteExam = useCallback((id: string) => {
    setExams(prev => prev.filter(e => e.id !== id));
  }, []);

  const markExamCompleted = useCallback((id: string, grade?: number) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, status: 'completed' as const, grade } : e));
  }, []);

  // Assignment handlers
  const addAssignment = useCallback((assignment: Omit<Assignment, 'id'>) => {
    const newAssignment: Assignment = {
      ...assignment,
      id: `assign-${Date.now()}`,
    };
    setAssignments(prev => [...prev, newAssignment]);
  }, []);

  const updateAssignment = useCallback((id: string, assignmentUpdate: Partial<Assignment>) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, ...assignmentUpdate } : a));
  }, []);

  const deleteAssignment = useCallback((id: string) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
  }, []);

  const updateAssignmentProgress = useCallback((id: string, progress: number) => {
    setAssignments(prev => prev.map(a => a.id === id ? {
      ...a,
      progress,
      status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'todo',
    } : a));
  }, []);

  const markAssignmentSubmitted = useCallback((id: string) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, status: 'submitted' as const, progress: 100 } : a));
  }, []);

  return (
    <AcademicEventsContext.Provider value={{
      exams,
      addExam,
      updateExam,
      deleteExam,
      markExamCompleted,
      assignments,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      updateAssignmentProgress,
      markAssignmentSubmitted,
    }}>
      {children}
    </AcademicEventsContext.Provider>
  );
}

export function useAcademicEvents() {
  const context = useContext(AcademicEventsContext);
  if (!context) {
    throw new Error('useAcademicEvents must be used within an AcademicEventsProvider');
  }
  return context;
}
