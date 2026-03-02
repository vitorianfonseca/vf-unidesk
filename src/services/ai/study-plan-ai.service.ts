import Anthropic from '@anthropic-ai/sdk';
import { supabase } from '@/integrations/supabase/client';
import { examsService } from '@/services/exams.service';
import { assignmentsService } from '@/services/assignments.service';
import { academicEventsService } from '@/services/academic-events.service';
import { subjectsService } from '@/services/subjects.service';
import { gradesService } from '@/services/grades.service';
import { getApiKey } from '@/lib/ai-settings';

export interface StudySession {
  subject_id: string;
  subject_name: string;
  date: string; // YYYY-MM-DD
  duration_hours: number;
  focus: string;
  type: 'study' | 'revision' | 'exercise';
  pinned?: boolean;
}

export interface StudyWeek {
  week_number: number;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  sessions: StudySession[];
}

export interface StudyPlanData {
  generated_at: string;
  reasoning: string;
  weeks: StudyWeek[];
}

async function buildContext(preferredTime?: string) {
  const [exams, assignments, events, subjects, allGrades] = await Promise.all([
    examsService.getUpcoming(),
    assignmentsService.getPending(),
    academicEventsService.getAll(),
    subjectsService.getAll(),
    gradesService.getAll().catch(() => [] as Awaited<ReturnType<typeof gradesService.getAll>>),
  ]);

  // Fetch file names per subject directly from Supabase
  const { data: fileData } = await supabase
    .from('resource_files')
    .select('subject_id, name')
    .is('deleted_at', null);

  const filesBySubject = new Map<string, string[]>();
  ((fileData ?? []) as { subject_id: string | null; name: string }[]).forEach(f => {
    if (!f.subject_id) return;
    if (!filesBySubject.has(f.subject_id)) filesBySubject.set(f.subject_id, []);
    filesBySubject.get(f.subject_id)!.push(f.name);
  });

  // Group grades by subject
  const gradesBySubject = new Map<string, typeof allGrades>();
  allGrades.forEach(g => {
    if (!g.subject_id) return;
    if (!gradesBySubject.has(g.subject_id)) gradesBySubject.set(g.subject_id, []);
    gradesBySubject.get(g.subject_id)!.push(g);
  });

  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  const subjectsText = subjects.length > 0
    ? subjects.map(s => {
        const parts: string[] = [
          `- ${s.name}${s.abbreviation ? ` (${s.abbreviation})` : ''}${s.credits ? `, ${s.credits} ECTS` : ''}${s.professor ? `, Prof. ${s.professor}` : ''}`,
        ];

        const grades = gradesBySubject.get(s.id) ?? [];
        if (grades.length > 0) {
          const avg = gradesService.calculateWeightedAverage(grades);
          const gradeList = grades.map(g => `${g.name}: ${g.grade}/${g.max_grade ?? 20}`).join(', ');
          parts.push(`  Notas registadas: ${gradeList}${avg !== null ? ` → média ${avg}/20` : ''}`);
        }

        const files = filesBySubject.get(s.id) ?? [];
        if (files.length > 0) {
          parts.push(`  Materiais de estudo (${files.length} ficheiro${files.length !== 1 ? 's' : ''}): ${files.join(', ')}`);
        }

        return parts.join('\n');
      }).join('\n\n')
    : 'Nenhuma cadeira registada.';

  const examsText = exams.length > 0
    ? exams.map(e => {
        const subject = subjectMap.get(e.subject_id ?? '');
        const date = new Date(e.date).toLocaleDateString('pt-PT', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        });
        return `- ${subject?.name ?? 'Cadeira desconhecida'}: "${e.title}" em ${date}${e.type ? ` (${e.type})` : ''}${e.duration ? `, ${e.duration} min` : ''}`;
      }).join('\n')
    : 'Nenhum exame marcado.';

  const assignmentsText = assignments.length > 0
    ? assignments.map(a => {
        const subject = subjectMap.get(a.subject_id ?? '');
        const due = a.due_date
          ? new Date(a.due_date).toLocaleDateString('pt-PT', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })
          : 'sem data';
        return `- ${subject?.name ?? 'Cadeira desconhecida'}: "${a.title}" — entrega: ${due}, prioridade: ${a.priority}, estado: ${a.status}`;
      }).join('\n')
    : 'Nenhum trabalho pendente.';

  const classEvents = events.filter(e => e.event_type === 'class');
  const scheduleByDay: Record<string, string[]> = {};
  const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  classEvents.forEach(e => {
    const dayName = dayNames[new Date(e.start_time).getDay()];
    const subject = subjectMap.get(e.subject_id ?? '');
    const startTime = new Date(e.start_time).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    const endTime = new Date(e.end_time).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    if (!scheduleByDay[dayName]) scheduleByDay[dayName] = [];
    scheduleByDay[dayName].push(`${subject?.name ?? e.title} (${startTime}–${endTime})`);
  });
  const scheduleText = Object.entries(scheduleByDay)
    .map(([day, classes]) => `${day}: ${classes.join(', ')}`)
    .join('\n') || 'Sem aulas marcadas no horário.';

  const today = new Date();
  const nextExamDate = exams[0]?.date
    ? new Date(exams[0].date)
    : new Date(today.getTime() + 6 * 7 * 24 * 60 * 60 * 1000);
  const weeksUntilExam = Math.max(1, Math.ceil((nextExamDate.getTime() - today.getTime()) / (7 * 24 * 60 * 60 * 1000)));
  const planWeeks = Math.min(weeksUntilExam + 1, 8);

  const preferredTimeText = preferredTime && preferredTime !== 'any'
    ? `Horário preferido para estudar: ${
        preferredTime === 'morning' ? 'Manhã (antes das 12h)' :
        preferredTime === 'afternoon' ? 'Tarde (12h–18h)' :
        'Noite (após as 18h)'
      }`
    : null;

  return {
    today: today.toISOString().split('T')[0],
    planWeeks,
    subjectsText,
    examsText,
    assignmentsText,
    scheduleText,
    preferredTimeText,
    subjects,
  };
}

function buildSystemPrompt() {
  return `És um assistente especializado em criar planos de estudo para estudantes universitários portugueses.
Respondes SEMPRE e EXCLUSIVAMENTE com JSON válido — sem texto extra, sem markdown, sem blocos de código.`;
}

function buildGeneratePrompt(ctx: Awaited<ReturnType<typeof buildContext>>, pinnedSessions: StudySession[] = []) {
  const pinnedSection = pinnedSessions.length > 0
    ? `\n**SESSÕES FIXADAS PELO UTILIZADOR (incluir EXATAMENTE como estão, com "pinned": true):**\n${
        pinnedSessions.map(s =>
          `- ${s.subject_name} em ${s.date}: "${s.focus}" (${s.duration_hours}h, ${s.type})`
        ).join('\n')
      }\n`
    : '';

  return `Data de hoje: ${ctx.today}${ctx.preferredTimeText ? `\n${ctx.preferredTimeText}` : ''}${pinnedSection}

**CADEIRAS, NOTAS E MATERIAIS:**
${ctx.subjectsText}

**EXAMES PRÓXIMOS:**
${ctx.examsText}

**TRABALHOS PENDENTES:**
${ctx.assignmentsText}

**HORÁRIO SEMANAL (aulas):**
${ctx.scheduleText}

Cria um plano de estudo para as próximas ${ctx.planWeeks} semanas a partir de hoje.

Regras:
- Não marcar sessões nos mesmos horários das aulas${ctx.preferredTimeText ? '\n- Respeitar o horário preferido de estudo indicado' : ''}
- Priorizar cadeiras com exames/entregas mais próximas
- Dar mais atenção e tempo às cadeiras onde o estudante tem notas mais baixas (indicam maior dificuldade)
- Ter em conta o volume de materiais por cadeira para distribuir o tempo de estudo
- Incluir sessões de revisão 2-3 dias antes de cada exame
- Máximo 4h de estudo por dia
- Cada sessão deve ter um foco específico (tópico, capítulo, exercícios ou nome do ficheiro relevante)
- Fim de semana pode ter sessões mais longas

Formato de resposta (JSON puro, sem markdown):
{
  "reasoning": "2-3 frases explicando as prioridades do plano, incluindo como as notas e materiais influenciaram as decisões",
  "weeks": [
    {
      "week_number": 1,
      "start_date": "YYYY-MM-DD",
      "end_date": "YYYY-MM-DD",
      "sessions": [
        {
          "subject_id": "",
          "subject_name": "Nome da Cadeira",
          "date": "YYYY-MM-DD",
          "duration_hours": 2,
          "focus": "Tópico específico",
          "type": "study",
          "pinned": false
        }
      ]
    }
  ]
}

Tipos válidos: "study" (matéria nova), "revision" (revisão), "exercise" (exercícios/problemas).`;
}

function parseResponse(text: string, subjects: Awaited<ReturnType<typeof buildContext>>['subjects']): StudyPlanData {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Resposta inválida do Claude. Tenta novamente.');

  const parsed = JSON.parse(jsonMatch[0]) as StudyPlanData;

  // Map subject names back to IDs where possible
  const subjectByName = new Map(subjects.map(s => [s.name.toLowerCase(), s.id]));
  const subjectByAbbr = new Map(
    subjects.filter(s => s.abbreviation).map(s => [s.abbreviation!.toLowerCase(), s.id])
  );

  parsed.weeks = parsed.weeks.map(week => ({
    ...week,
    sessions: week.sessions.map(session => ({
      ...session,
      subject_id: session.subject_id
        || subjectByName.get(session.subject_name.toLowerCase())
        || subjectByAbbr.get(session.subject_name.toLowerCase())
        || '',
    })),
  }));

  return {
    ...parsed,
    generated_at: new Date().toISOString(),
  };
}

export async function generateStudyPlan(
  preferredTime?: string,
  options?: { existingPlan?: StudyPlanData; respectPinned?: boolean },
): Promise<StudyPlanData> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Chave API do Claude não configurada. Vai a Definições → IA para adicionar a tua chave Anthropic.');
  }

  const pinnedSessions = (options?.respectPinned && options.existingPlan)
    ? options.existingPlan.weeks.flatMap(w => w.sessions.filter(s => s.pinned))
    : [];

  const ctx = await buildContext(preferredTime);
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: buildGeneratePrompt(ctx, pinnedSessions) }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '';
  const result = parseResponse(text, ctx.subjects);

  // Restore pinned flags that the AI might have dropped
  if (pinnedSessions.length > 0) {
    const pinnedKeys = new Set(pinnedSessions.map(s => `${s.subject_id}|${s.date}`));
    result.weeks = result.weeks.map(w => ({
      ...w,
      sessions: w.sessions.map(s => ({
        ...s,
        pinned: pinnedKeys.has(`${s.subject_id}|${s.date}`) || s.pinned || undefined,
      })),
    }));
  }

  return result;
}

export async function revisePlan(
  existingPlan: StudyPlanData,
  change: string,
  preferredTime?: string,
  respectPinned?: boolean,
): Promise<StudyPlanData> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Chave API do Claude não configurada. Vai a Definições → IA para adicionar a tua chave Anthropic.');
  }

  const { subjects } = await buildContext(preferredTime);
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const preferredTimeNote = preferredTime && preferredTime !== 'any'
    ? `\nHorário preferido do estudante: ${
        preferredTime === 'morning' ? 'Manhã (antes das 12h)' :
        preferredTime === 'afternoon' ? 'Tarde (12h–18h)' :
        'Noite (após as 18h)'
      }\n`
    : '';

  const pinnedNote = respectPinned
    ? '\n**IMPORTANTE:** As sessões com "pinned": true no plano estão fixadas pelo utilizador e NÃO podem ser movidas, alteradas ou removidas. Mantém-nas exatamente como estão no JSON de resposta.\n'
    : '';

  const prompt = `Tens um plano de estudos existente e o utilizador quer fazer uma alteração.${preferredTimeNote}${pinnedNote}
PLANO ATUAL:
${JSON.stringify(existingPlan, null, 2)}

ALTERAÇÃO PEDIDA:
${change}

Revisa o plano tendo em conta a alteração. Mantém tudo o que não precisa de mudar.
Responde com o JSON do plano revisto no mesmo formato (sem markdown, JSON puro).`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '';
  const result = parseResponse(text, subjects);

  // Restore pinned flags that the AI might have dropped
  if (respectPinned) {
    const pinnedSessions = existingPlan.weeks.flatMap(w => w.sessions.filter(s => s.pinned));
    if (pinnedSessions.length > 0) {
      const pinnedKeys = new Set(pinnedSessions.map(s => `${s.subject_id}|${s.date}`));
      result.weeks = result.weeks.map(w => ({
        ...w,
        sessions: w.sessions.map(s => ({
          ...s,
          pinned: pinnedKeys.has(`${s.subject_id}|${s.date}`) || s.pinned || undefined,
        })),
      }));
    }
  }

  return result;
}
