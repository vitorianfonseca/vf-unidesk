import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Brain,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { useQuiz, useSaveQuizResult } from '@/hooks/use-ai-quiz';
import { useAuth } from '@/hooks/useAuth';
import type { Quiz, QuizAnswer, QuizQuestion } from '@/types/ai.types';
import { cn } from '@/lib/utils';

interface QuizPlayerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quizId: string;
}

export function QuizPlayer({ open, onOpenChange, quizId }: QuizPlayerProps) {
  const { user } = useAuth();
  const { data: quiz, isLoading } = useQuiz(quizId);
  const saveResult = useSaveQuizResult();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<QuizAnswer[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      // Reset state when dialog opens
      setCurrentIndex(0);
      setAnswers({});
      setSubmittedAnswers([]);
      setShowResults(false);
      setCurrentFeedback(null);
    }
  }, [open]);

  if (isLoading || !quiz) {
    return null;
  }

  const currentQuestion = quiz.questions[currentIndex];
  const progress = ((currentIndex + 1) / quiz.questions.length) * 100;
  const isLastQuestion = currentIndex === quiz.questions.length - 1;
  const currentAnswer = answers[currentQuestion.id] || '';
  const hasAnswered = currentAnswer.trim().length > 0;

  const checkAnswer = (question: QuizQuestion, userAnswer: string): boolean => {
    const correct = question.correctAnswer.trim().toLowerCase();
    const user = userAnswer.trim().toLowerCase();

    if (question.questionType === 'multiple_choice' || question.questionType === 'true_false') {
      return user === correct;
    } else if (question.questionType === 'fill_blank') {
      return user.includes(correct) || correct.includes(user);
    } else {
      // short_answer - more lenient
      return user.includes(correct) || correct.includes(user);
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: value });
    if (quiz.correctionMode === 'real_time') {
      setCurrentFeedback(null);
    }
  };

  const handleSubmitAnswer = () => {
    const isCorrect = checkAnswer(currentQuestion, currentAnswer);

    const quizAnswer: QuizAnswer = {
      questionId: currentQuestion.id,
      userAnswer: currentAnswer,
      isCorrect,
    };

    setSubmittedAnswers([...submittedAnswers, quizAnswer]);

    if (quiz.correctionMode === 'real_time') {
      setCurrentFeedback({
        isCorrect,
        explanation: currentQuestion.explanation,
      });
    } else {
      // End mode - move to next question immediately
      if (!isLastQuestion) {
        setCurrentIndex(currentIndex + 1);
      } else {
        finishQuiz([...submittedAnswers, quizAnswer]);
      }
    }
  };

  const handleNext = () => {
    setCurrentFeedback(null);
    if (!isLastQuestion) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishQuiz(submittedAnswers);
    }
  };

  const finishQuiz = async (finalAnswers: QuizAnswer[]) => {
    if (user) {
      await saveResult.mutateAsync({
        quizId: quiz.id,
        userId: user.id,
        answers: finalAnswers,
      });
    }
    setShowResults(true);
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedAnswers([]);
    setShowResults(false);
    setCurrentFeedback(null);
  };

  // Results screen
  if (showResults) {
    const correctCount = submittedAnswers.filter((a) => a.isCorrect).length;
    const score = (correctCount / quiz.questions.length) * 100;

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              <DialogTitle>Resultados do Quiz</DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-6 pt-4">
            {/* Score card */}
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-6 text-center">
                <div className="text-6xl font-bold text-primary mb-2">
                  {score.toFixed(0)}%
                </div>
                <p className="text-muted-foreground">
                  {correctCount} de {quiz.questions.length} corretas
                </p>
                <div className="mt-4">
                  {score >= 80 ? (
                    <p className="text-green-600 dark:text-green-400 font-semibold">
                      🎉 Excelente trabalho!
                    </p>
                  ) : score >= 60 ? (
                    <p className="text-yellow-600 dark:text-yellow-400 font-semibold">
                      👍 Bom resultado!
                    </p>
                  ) : (
                    <p className="text-orange-600 dark:text-orange-400 font-semibold">
                      💪 Continua a praticar!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Review answers */}
            <div className="space-y-3">
              <h3 className="font-semibold">Revisão de Respostas</h3>
              {quiz.questions.map((question, idx) => {
                const answer = submittedAnswers[idx];
                return (
                  <Card
                    key={question.id}
                    className={cn(
                      'border-2',
                      answer?.isCorrect ? 'border-green-500/50' : 'border-red-500/50'
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {answer?.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        )}
                        <div className="flex-1 space-y-2">
                          <p className="font-semibold">
                            {idx + 1}. {question.questionText}
                          </p>
                          <div className="text-sm space-y-1">
                            <p>
                              <span className="text-muted-foreground">Tua resposta:</span>{' '}
                              <span
                                className={cn(
                                  'font-medium',
                                  answer?.isCorrect ? 'text-green-600' : 'text-red-600'
                                )}
                              >
                                {answer?.userAnswer}
                              </span>
                            </p>
                            {!answer?.isCorrect && (
                              <p>
                                <span className="text-muted-foreground">Resposta correta:</span>{' '}
                                <span className="font-medium text-green-600">
                                  {question.correctAnswer}
                                </span>
                              </p>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-2">
                            {question.explanation}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
              <Button onClick={handleRetry} className="gap-2">
                <Brain className="h-4 w-4" />
                Tentar Novamente
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Quiz playing screen
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              <DialogTitle>{quiz.title}</DialogTitle>
            </div>
            <Badge variant="outline">
              {currentIndex + 1} / {quiz.questions.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2 mt-2" />
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Question */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">{currentQuestion.questionText}</h3>

              {/* Multiple choice */}
              {currentQuestion.questionType === 'multiple_choice' && currentQuestion.options && (
                <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
                  <div className="space-y-2">
                    {currentQuestion.options.map((option, idx) => (
                      <Card
                        key={idx}
                        className={cn(
                          'cursor-pointer transition-all border-2',
                          currentAnswer === option
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                        onClick={() => handleAnswerChange(option)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={option} id={`option-${idx}`} />
                            <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1">
                              {option}
                            </Label>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {/* True/False */}
              {currentQuestion.questionType === 'true_false' && (
                <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
                  <div className="grid grid-cols-2 gap-3">
                    {['Verdadeiro', 'Falso'].map((option) => (
                      <Card
                        key={option}
                        className={cn(
                          'cursor-pointer transition-all border-2',
                          currentAnswer === option
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                        onClick={() => handleAnswerChange(option)}
                      >
                        <CardContent className="p-6 text-center">
                          <RadioGroupItem value={option} id={option} className="sr-only" />
                          <Label htmlFor={option} className="cursor-pointer font-semibold">
                            {option}
                          </Label>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </RadioGroup>
              )}

              {/* Fill blank */}
              {currentQuestion.questionType === 'fill_blank' && (
                <Input
                  placeholder="Escreve a tua resposta..."
                  value={currentAnswer}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  className="text-lg"
                />
              )}

              {/* Short answer */}
              {currentQuestion.questionType === 'short_answer' && (
                <Textarea
                  placeholder="Escreve a tua resposta..."
                  value={currentAnswer}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  rows={4}
                />
              )}
            </CardContent>
          </Card>

          {/* Real-time feedback */}
          {currentFeedback && quiz.correctionMode === 'real_time' && (
            <Card
              className={cn(
                'border-2',
                currentFeedback.isCorrect
                  ? 'border-green-500 bg-green-50 dark:bg-green-950'
                  : 'border-red-500 bg-red-50 dark:bg-red-950'
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {currentFeedback.isCorrect ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 mt-0.5" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600 mt-0.5" />
                  )}
                  <div>
                    <p
                      className={cn(
                        'font-semibold mb-2',
                        currentFeedback.isCorrect ? 'text-green-700' : 'text-red-700'
                      )}
                    >
                      {currentFeedback.isCorrect ? '✓ Correto!' : '✗ Incorreto'}
                    </p>
                    {!currentFeedback.isCorrect && (
                      <p className="text-sm mb-2">
                        <strong>Resposta correta:</strong> {currentQuestion.correctAnswer}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {currentFeedback.explanation}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            {quiz.correctionMode === 'real_time' ? (
              currentFeedback ? (
                <Button onClick={handleNext} className="gap-2">
                  {isLastQuestion ? 'Ver Resultados' : 'Próxima'}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={!hasAnswered}
                  className="gap-2"
                >
                  Submeter
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )
            ) : (
              <Button
                onClick={handleSubmitAnswer}
                disabled={!hasAnswered}
                className="gap-2"
              >
                {isLastQuestion ? 'Finalizar Quiz' : 'Próxima'}
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
