import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { toast } from "sonner";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadError } from "@/components/ui/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendancePanel } from "@/components/today/AttendancePanel";
import { AveragePanel } from "@/components/today/AveragePanel";
import { todayCopy } from "@/components/today/copy";
import { DaySchedule } from "@/components/today/DaySchedule";
import { NextExamCard } from "@/components/today/NextExamCard";
import { SubjectStrip } from "@/components/today/SubjectStrip";
import { TodayHeader } from "@/components/today/TodayHeader";
import { WeekDeadlines } from "@/components/today/WeekDeadlines";
import { useAcademicEvents } from "@/hooks/use-academic-events";
import { useAssignments, useUpdateAssignmentStatus } from "@/hooks/use-assignments";
import { useAttendance } from "@/hooks/use-attendance";
import { useExams } from "@/hooks/use-exams";
import { useGrades } from "@/hooks/use-grades";
import { useNow } from "@/hooks/use-now";
import { useSubjects } from "@/hooks/use-subjects";
import { useLanguage } from "@/hooks/useLanguage";
import { useProfile } from "@/hooks/useProfile";
import { subjectColor, subjectShortName } from "@/lib/subject-color";
import { classesOn, nextClass, nextExam, overallAverage, subjectAverage, subjectsAtRisk, upcomingDeadlines } from "@/lib/today";

function TodaySkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-3 h-11 w-72 max-w-full" />
      <Skeleton className="mt-4 h-6 w-[32rem] max-w-full" />
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
        <div className="min-w-0 space-y-5">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

const Index = () => {
  const { language } = useLanguage();
  const copy = todayCopy[language];
  const now = useNow();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useProfile();

  const subjectsQuery = useSubjects();
  const eventsQuery = useAcademicEvents();
  const assignmentsQuery = useAssignments();
  const examsQuery = useExams();
  const attendanceQuery = useAttendance();
  const gradesQuery = useGrades();
  const updateStatus = useUpdateAssignmentStatus();

  const queries = [subjectsQuery, eventsQuery, assignmentsQuery, examsQuery, attendanceQuery, gradesQuery];
  const isLoading = queries.some((q) => q.isLoading);
  const hasError = queries.some((q) => q.error);

  const subjects = useMemo(() => subjectsQuery.subjects ?? [], [subjectsQuery.subjects]);
  const events = useMemo(() => eventsQuery.events ?? [], [eventsQuery.events]);
  const assignments = useMemo(() => assignmentsQuery.assignments ?? [], [assignmentsQuery.assignments]);
  const exams = useMemo(() => examsQuery.exams ?? [], [examsQuery.exams]);
  const records = useMemo(() => attendanceQuery.records ?? [], [attendanceQuery.records]);
  const grades = useMemo(() => gradesQuery.grades ?? [], [gradesQuery.grades]);

  const subjectById = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const colorOf = (subjectId: string | null) => subjectColor(subjectId ? subjectById.get(subjectId) : null);
  const subjectName = (subjectId: string | null) => (subjectId ? subjectById.get(subjectId)?.name ?? null : null);
  const subjectLabel = (subjectId: string | null) => {
    const subject = subjectId ? subjectById.get(subjectId) : null;
    return subject ? subjectShortName(subject) : null;
  };

  // `now` muda de 30 em 30 segundos; os cálculos são baratos e dependem dele.
  const todaysClasses = classesOn(events, now);
  const upcomingClass = nextClass(events, now);
  const deadlines = upcomingDeadlines(assignments, now);
  const exam = nextExam(exams, now);

  const risks = useMemo(() => subjectsAtRisk(subjects, records), [subjects, records]);
  const average = useMemo(() => overallAverage(subjects, grades), [subjects, grades]);
  const averageBySubject = useMemo(
    () =>
      subjects
        .map((subject) => ({ subject, value: subjectAverage(grades.filter((g) => g.subject_id === subject.id)) }))
        .filter((entry): entry is { subject: (typeof subjects)[number]; value: number } => entry.value !== null)
        .map(({ subject, value }) => ({
          id: subject.id,
          label: subjectShortName(subject),
          name: subject.name,
          color: subjectColor(subject),
          average: value,
        })),
    [subjects, grades],
  );

  const completeTask = (task: { id: string; title: string }) => {
    updateStatus.mutate(
      { id: task.id, status: 'completed' },
      {
        onSuccess: () =>
          toast.success(copy.markedDone, {
            description: task.title,
            action: { label: copy.undo, onClick: () => updateStatus.mutate({ id: task.id, status: 'pending' }) },
          }),
        onError: () => toast.error(copy.couldNotUpdate),
      },
    );
  };

  let body;
  if (isLoading) {
    body = <TodaySkeleton />;
  } else if (hasError) {
    body = (
      <LoadError
        title={copy.loadErrorTitle}
        description={copy.loadErrorBody}
        retryLabel={copy.retry}
        onRetry={() => queryClient.invalidateQueries()}
      />
    );
  } else {
    body = (
      <>
        <TodayHeader
          now={now}
          lang={language}
          copy={copy}
          firstName={profile?.first_name}
          next={upcomingClass}
          hadClassesToday={todaysClasses.length > 0}
          deadlines={deadlines}
        />

        {subjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-input">
            <EmptyState
              icon={BookOpen}
              title={copy.startTitle}
              description={copy.startBody}
              action={{ label: copy.startAction, onClick: () => navigate('/cadeiras') }}
            />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <div className="min-w-0 space-y-5">
                <DaySchedule copy={copy} now={now} classes={todaysClasses} colorOf={colorOf} />
                <WeekDeadlines
                  copy={copy}
                  lang={language}
                  deadlines={deadlines}
                  subjectLabel={subjectLabel}
                  colorOf={colorOf}
                  onComplete={completeTask}
                  pendingId={updateStatus.isPending ? updateStatus.variables?.id : null}
                />
              </div>
              <div className="min-w-0 space-y-5">
                <NextExamCard copy={copy} lang={language} exam={exam} subjectName={subjectName} colorOf={colorOf} />
                <AttendancePanel copy={copy} risks={risks} hasRecords={records.length > 0} />
                <AveragePanel copy={copy} lang={language} average={average} bySubject={averageBySubject} />
              </div>
            </div>
            <SubjectStrip copy={copy} subjects={subjects} />
          </>
        )}
      </>
    );
  }

  return <DashboardLayout>{body}</DashboardLayout>;
};

export default Index;
