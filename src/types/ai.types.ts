// AI Feature Types

// Summary
export interface SummaryOptions {
  style: 'bullets' | 'paragraph' | 'key_concepts';
  length: 'short' | 'medium' | 'long';
}

export interface Summary {
  id: string;
  noteId: string;
  content: string;
  style: SummaryOptions['style'];
  length: SummaryOptions['length'];
  createdAt: string;
}

// Quiz
export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'multiple_choice' | 'true_false' | 'fill_blank' | 'short_answer';
export type CorrectionMode = 'real_time' | 'end';

export interface QuizOptions {
  difficulty: QuizDifficulty;
  questionCount: number;
  questionTypes: QuestionType[];
  correctionMode: CorrectionMode;
  topicSelection?: string; // Section of note or full note
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  questionType: QuestionType;
  options?: string[]; // For multiple choice
  correctAnswer: string;
  explanation: string;
  orderIndex: number;
}

export interface Quiz {
  id: string;
  noteId: string;
  subjectId?: string;
  title: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  correctionMode: CorrectionMode;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface QuizAnswer {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent?: number; // seconds
}

export interface QuizResult {
  id: string;
  quizId: string;
  userId: string;
  score: number; // percentage 0-100
  answers: QuizAnswer[];
  completedAt: string;
}

// Exercises
export type ExerciseDifficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type ExerciseType = 'math' | 'programming' | 'physics' | 'chemistry' | 'general';

export interface ExerciseOptions {
  difficulty: ExerciseDifficulty;
  count: number;
  exerciseType: ExerciseType;
  useRAG: boolean; // Use existing resources as context
}

export interface Exercise {
  id: string;
  subjectId: string;
  title: string;
  difficulty: ExerciseDifficulty;
  problemType: ExerciseType;
  problemText: string;
  solution: string;
  hints: string[];
  contextNotes: string[]; // Note IDs used for context
  createdAt: string;
}

export interface ExerciseAttempt {
  id: string;
  exerciseId: string;
  userId: string;
  userSolution: string;
  isCorrect: boolean;
  feedback: string;
  attemptedAt: string;
}

// AI Provider (for future implementation by parent)
export interface AIProvider {
  generateSummary(noteContent: string, options: SummaryOptions): Promise<string>;
  generateQuiz(noteContent: string, options: QuizOptions): Promise<Quiz>;
  generateExercises(context: string, options: ExerciseOptions): Promise<Exercise[]>;
  provideFeedback(exercise: Exercise, userSolution: string): Promise<string>;
}
