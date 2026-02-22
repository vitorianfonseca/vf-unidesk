import type {
  AIProvider,
  SummaryOptions,
  QuizOptions,
  Quiz,
  ExerciseOptions,
  Exercise,
} from '@/types/ai.types';

/**
 * AI Provider Service
 *
 * TODO: This is a MOCK implementation for UI development.
 * The actual AI implementation (GPT-4, Claude, Gemini) will be done separately.
 *
 * Replace these functions with real API calls to:
 * - OpenAI GPT-4 API
 * - Anthropic Claude API
 * - Google Gemini API
 */

class AIProviderService implements AIProvider {
  /**
   * Generate a summary from note content
   * TODO: Implement actual AI API call
   */
  async generateSummary(
    noteContent: string,
    options: SummaryOptions
  ): Promise<string> {
    // Simulate API delay
    await this.simulateDelay(2000);

    // MOCK: Return fake summary based on options
    if (options.style === 'bullets') {
      return `• Conceito principal 1\n• Conceito principal 2\n• Conceito principal 3\n• Conclusão importante`;
    } else if (options.style === 'key_concepts') {
      return `**Conceitos-Chave:**\n\n1. **Conceito A**: Explicação resumida\n2. **Conceito B**: Explicação resumida\n3. **Conceito C**: Explicação resumida`;
    } else {
      // paragraph
      if (options.length === 'short') {
        return `Este é um resumo curto do conteúdo. Os principais pontos cobertos incluem conceitos fundamentais e conclusões importantes.`;
      } else if (options.length === 'long') {
        return `Este é um resumo detalhado do conteúdo da nota. Começamos por explorar os conceitos fundamentais, seguidos de uma análise aprofundada dos tópicos principais. As conclusões destacam os pontos mais importantes que devem ser retidos para compreensão completa do tema.`;
      } else {
        return `Este é um resumo médio do conteúdo. Cobre os pontos principais e conceitos essenciais de forma clara e concisa.`;
      }
    }
  }

  /**
   * Generate a quiz from note content
   * TODO: Implement actual AI API call
   */
  async generateQuiz(
    noteContent: string,
    options: QuizOptions
  ): Promise<Quiz> {
    // Simulate API delay
    await this.simulateDelay(3000);

    // MOCK: Generate fake quiz
    const questions = Array.from({ length: options.questionCount }, (_, i) => ({
      id: `q-${i + 1}`,
      questionText: `Pergunta ${i + 1} sobre o conteúdo (${options.difficulty})?`,
      questionType: options.questionTypes[i % options.questionTypes.length],
      options:
        options.questionTypes[i % options.questionTypes.length] === 'multiple_choice'
          ? ['Opção A', 'Opção B', 'Opção C', 'Opção D']
          : options.questionTypes[i % options.questionTypes.length] === 'true_false'
          ? ['Verdadeiro', 'Falso']
          : undefined,
      correctAnswer:
        options.questionTypes[i % options.questionTypes.length] === 'multiple_choice'
          ? 'Opção B'
          : options.questionTypes[i % options.questionTypes.length] === 'true_false'
          ? 'Verdadeiro'
          : 'Resposta correta exemplo',
      explanation: `Esta é a explicação detalhada da resposta. A opção correta é B porque...`,
      orderIndex: i,
    }));

    return {
      id: `quiz-${Date.now()}`,
      noteId: '', // Will be set by caller
      title: `Quiz ${options.difficulty.toUpperCase()} - ${options.questionCount} perguntas`,
      difficulty: options.difficulty,
      questionCount: options.questionCount,
      correctionMode: options.correctionMode,
      questions,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate exercises based on context (RAG)
   * TODO: Implement actual AI API call with RAG
   */
  async generateExercises(
    context: string,
    options: ExerciseOptions
  ): Promise<Exercise[]> {
    // Simulate API delay
    await this.simulateDelay(3000);

    // MOCK: Generate fake exercises
    return Array.from({ length: options.count }, (_, i) => ({
      id: `ex-${Date.now()}-${i}`,
      subjectId: '', // Will be set by caller
      title: `Exercício ${i + 1} - ${options.difficulty}`,
      difficulty: options.difficulty,
      problemType: options.exerciseType,
      problemText: `Este é o enunciado do exercício ${i + 1}. \n\nResolva o seguinte problema aplicando os conceitos estudados:\n\n${
        options.exerciseType === 'math'
          ? 'Calcule a derivada de f(x) = x² + 3x - 5'
          : options.exerciseType === 'programming'
          ? 'Implemente uma função que retorna o fatorial de um número'
          : 'Problema prático relacionado com o conteúdo estudado'
      }`,
      solution: `**Solução passo-a-passo:**\n\n1. Primeiro passo da resolução\n2. Segundo passo\n3. Resultado final`,
      hints: [
        'Dica 1: Lembre-se do conceito X',
        'Dica 2: Aplique a fórmula Y',
        'Dica 3: Verifique as unidades',
      ],
      contextNotes: [],
      createdAt: new Date().toISOString(),
    }));
  }

  /**
   * Provide AI feedback on exercise solution
   * TODO: Implement actual AI API call
   */
  async provideFeedback(exercise: Exercise, userSolution: string): Promise<string> {
    // Simulate API delay
    await this.simulateDelay(1500);

    // MOCK: Return fake feedback
    return `**Feedback da IA:**\n\nA sua solução está parcialmente correta. \n\n✅ **Pontos positivos:**\n- Compreendeu o conceito principal\n- Abordagem correta\n\n⚠️ **Pontos a melhorar:**\n- Atenção ao passo 2\n- Verificar o cálculo final\n\n💡 **Sugestão:** Reveja o exemplo da aula sobre este tópico.`;
  }

  /**
   * Simulate API delay for realistic UI testing
   */
  private simulateDelay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const aiProvider = new AIProviderService();
