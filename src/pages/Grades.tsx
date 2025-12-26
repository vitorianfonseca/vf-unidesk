import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Award, Target, Plus, BookOpen, Calculator, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface SubjectGrade {
  id: string;
  name: string;
  abbreviation: string;
  ects: number;
  grades: {
    component: string;
    weight: number;
    grade?: number;
  }[];
  finalGrade?: number;
  semester: number;
  year: number;
}

const initialSubjects: SubjectGrade[] = [
  {
    id: '1', name: 'Análise Matemática I', abbreviation: 'AM1', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Teste 1', weight: 25, grade: 14 },
      { component: 'Teste 2', weight: 25, grade: 16 },
      { component: 'Exame', weight: 50, grade: 15 },
    ],
    finalGrade: 15,
  },
  {
    id: '2', name: 'Programação I', abbreviation: 'P1', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Projeto', weight: 40, grade: 18 },
      { component: 'Exame', weight: 60, grade: 16 },
    ],
    finalGrade: 17,
  },
  {
    id: '3', name: 'Álgebra Linear', abbreviation: 'AL', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Frequência', weight: 30, grade: 12 },
      { component: 'Exame', weight: 70, grade: 14 },
    ],
    finalGrade: 13,
  },
  {
    id: '4', name: 'Física I', abbreviation: 'F1', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Laboratório', weight: 20, grade: 17 },
      { component: 'Teste', weight: 30, grade: 14 },
      { component: 'Exame', weight: 50 },
    ],
  },
  {
    id: '5', name: 'Introdução à Computação', abbreviation: 'IC', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Projeto', weight: 50, grade: 19 },
      { component: 'Apresentação', weight: 20, grade: 18 },
      { component: 'Relatório', weight: 30, grade: 17 },
    ],
    finalGrade: 18,
  },
  {
    id: '6', name: 'História da Ciência', abbreviation: 'HC', ects: 6, semester: 1, year: 1,
    grades: [
      { component: 'Teste', weight: 50, grade: 9 },
      { component: 'Exame', weight: 50, grade: 9 },
    ],
    finalGrade: 9,
  },
];

const COLORS = [
  'hsl(var(--success))',
  'hsl(var(--warning))', 
  'hsl(var(--destructive))',
  'hsl(var(--primary))',
  'hsl(var(--secondary))'
];

export default function Grades() {
  const { language } = useLanguage();
  const [subjects, setSubjects] = useState<SubjectGrade[]>(initialSubjects);
  const [selectedSubject, setSelectedSubject] = useState<SubjectGrade | null>(null);
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false);

  // Calculate statistics
  const completedSubjects = subjects.filter(s => s.finalGrade !== undefined);
  const avgGrade = completedSubjects.length > 0
    ? completedSubjects.reduce((acc, s) => acc + (s.finalGrade || 0), 0) / completedSubjects.length
    : 0;

  const weightedAvg = completedSubjects.length > 0
    ? completedSubjects.reduce((acc, s) => acc + (s.finalGrade || 0) * s.ects, 0) / completedSubjects.reduce((acc, s) => acc + s.ects, 0)
    : 0;

  const totalEcts = completedSubjects.reduce((acc, s) => acc + s.ects, 0);
  const highestGrade = Math.max(...completedSubjects.map(s => s.finalGrade || 0), 0);
  const lowestGrade = completedSubjects.length > 0 ? Math.min(...completedSubjects.map(s => s.finalGrade || 20)) : 0;

  // Chart data
  const barChartData = completedSubjects.map(s => ({
    name: s.abbreviation,
    nota: s.finalGrade,
    ects: s.ects,
  }));

  const pieChartData = [
    { name: language === 'pt' ? 'Excelente (16-20)' : 'Excellent (16-20)', value: completedSubjects.filter(s => (s.finalGrade || 0) >= 16).length, color: 'hsl(var(--success))' },
    { name: language === 'pt' ? 'Bom (10-15)' : 'Good (10-15)', value: completedSubjects.filter(s => (s.finalGrade || 0) >= 10 && (s.finalGrade || 0) < 16).length, color: 'hsl(var(--warning))' },
    { name: language === 'pt' ? 'Insuficiente (0-9)' : 'Insufficient (0-9)', value: completedSubjects.filter(s => (s.finalGrade || 0) < 10).length, color: 'hsl(var(--destructive))' },
  ].filter(d => d.value > 0);

  const radarData = completedSubjects.map(s => ({
    subject: s.abbreviation,
    grade: s.finalGrade || 0,
    fullMark: 20,
  }));

  const evolutionData = completedSubjects.map((s, idx) => ({
    subject: s.abbreviation,
    nota: s.finalGrade,
    media: avgGrade,
  }));

  const getGradeColor = (_grade: number) => {
    return 'text-foreground';
  };

  const getGradeBg = (grade: number) => {
    if (grade >= 16) return 'bg-success/15';
    if (grade >= 10) return 'bg-warning/15';
    return 'bg-destructive/15';
  };

  const calculateSubjectGrade = (subject: SubjectGrade) => {
    const gradesWithValues = subject.grades.filter(g => g.grade !== undefined);
    if (gradesWithValues.length === 0) return null;
    
    const totalWeight = gradesWithValues.reduce((acc, g) => acc + g.weight, 0);
    const weightedSum = gradesWithValues.reduce((acc, g) => acc + (g.grade || 0) * g.weight, 0);
    return weightedSum / totalWeight;
  };

  const updateGrade = (subjectId: string, componentIdx: number, grade: number) => {
    setSubjects(subjects.map(s => {
      if (s.id !== subjectId) return s;
      const newGrades = [...s.grades];
      newGrades[componentIdx] = { ...newGrades[componentIdx], grade };
      const calculated = calculateSubjectGrade({ ...s, grades: newGrades });
      return {
        ...s,
        grades: newGrades,
        finalGrade: s.grades.every((g, i) => i === componentIdx ? true : g.grade !== undefined)
          ? Math.round((calculated || 0) * 10) / 10
          : s.finalGrade,
      };
    }));
    toast.success(language === 'pt' ? 'Nota atualizada' : 'Grade updated');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Notas' : 'Grades'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Acompanha o teu desempenho académico' : 'Track your academic performance'}
            </p>
          </div>
          <Button onClick={() => setIsGradeDialogOpen(true)}>
            <Calculator className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Calculadora' : 'Calculator'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <Target className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Média Ponderada' : 'Weighted Avg'}</p>
                <p className="text-3xl font-bold text-foreground">{weightedAvg.toFixed(1)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <Award className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Nota Mais Alta' : 'Highest'}</p>
                <p className="text-3xl font-bold text-foreground">{highestGrade}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <TrendingDown className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Nota Mais Baixa' : 'Lowest'}</p>
                <p className="text-3xl font-bold text-foreground">{lowestGrade}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <BookOpen className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">ECTS</p>
                <p className="text-3xl font-bold text-foreground">{totalEcts}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex items-center justify-center">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <BarChart3 className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Cadeiras' : 'Subjects'}</p>
                <p className="text-3xl font-bold text-foreground">{completedSubjects.length}/{subjects.length}</p>
              </div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">{language === 'pt' ? 'Visão Geral' : 'Overview'}</TabsTrigger>
            <TabsTrigger value="subjects">{language === 'pt' ? 'Cadeiras' : 'Subjects'}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Bar Chart */}
              <Card className="p-4">
                <h3 className="font-semibold mb-4">{language === 'pt' ? 'Notas por Cadeira' : 'Grades by Subject'}</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis domain={[0, 20]} />
                    <Tooltip 
                      cursor={false}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="nota" radius={[4, 4, 0, 0]} activeBar={false} fillOpacity={0.05} stroke="" strokeWidth={2}>
                      {barChartData.map((entry, index) => {
                        const grade = entry.nota || 0;
                        const color = grade >= 16 ? 'hsl(var(--success))' 
                          : grade >= 10 ? 'hsl(var(--warning))' 
                          : 'hsl(var(--destructive))';
                        return <Cell key={`cell-${index}`} fill={color} stroke={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Pie Chart */}
              <Card className="p-4">
                <h3 className="font-semibold mb-4">{language === 'pt' ? 'Distribuição de Notas' : 'Grade Distribution'}</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label
                      fillOpacity={0.05}
                      stroke=""
                      strokeWidth={2}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Progress to Degree */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{language === 'pt' ? 'Progresso do Curso' : 'Degree Progress'}</h3>
                <span className="text-sm text-muted-foreground">{totalEcts}/180 ECTS</span>
              </div>
              <Progress value={(totalEcts / 180) * 100} variant="neutral" className="h-3" />
              <p className="text-sm text-muted-foreground mt-2">
                {language === 'pt' 
                  ? `${Math.round((totalEcts / 180) * 100)}% do curso concluído`
                  : `${Math.round((totalEcts / 180) * 100)}% of degree completed`
                }
              </p>
            </Card>
            {/* Additional Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Radar Chart */}
              <Card className="p-4">
                <h3 className="font-semibold mb-4">{language === 'pt' ? 'Perfil de Notas' : 'Grade Profile'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis domain={[0, 20]} />
                    <Radar
                      name={language === 'pt' ? 'Nota' : 'Grade'}
                      dataKey="grade"
                      stroke="hsl(var(--neutral-accent))"
                      fill="hsl(var(--neutral-accent))"
                      fillOpacity={0.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </Card>

              {/* Line Chart */}
              <Card className="p-4">
                <h3 className="font-semibold mb-4">{language === 'pt' ? 'Evolução vs Média' : 'Evolution vs Average'}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="subject" />
                    <YAxis domain={[0, 20]} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                    <Line type="monotone" dataKey="nota" name={language === 'pt' ? 'Nota' : 'Grade'} stroke="hsl(var(--neutral-accent))" strokeWidth={2} />
                    <Line type="monotone" dataKey="media" name={language === 'pt' ? 'Média' : 'Average'} stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>          </TabsContent>

          <TabsContent value="subjects" className="space-y-4">
            {subjects.map((subject) => {
              const calculated = calculateSubjectGrade(subject);
              const isComplete = subject.grades.every(g => g.grade !== undefined);
              const grade = subject.finalGrade || calculated || 0;
              const borderColor = grade >= 16 ? 'border-l-success' 
                : grade >= 10 ? 'border-l-warning' 
                : 'border-l-destructive';
              
              return (
                <Card key={subject.id} className={cn("p-4", subject.finalGrade && `border-l-4 ${borderColor}`)}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{subject.name}</h3>
                        <Badge variant="outline">{subject.abbreviation}</Badge>
                        <Badge variant="secondary">{subject.ects} ECTS</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === 'pt' ? `${subject.year}º Ano - ${subject.semester}º Semestre` : `Year ${subject.year} - Semester ${subject.semester}`}
                      </p>
                    </div>
                    
                    {subject.finalGrade !== undefined && (
                      <div className={cn("flex flex-col items-center justify-center p-3 rounded-lg min-w-[100px]", getGradeBg(subject.finalGrade))}>
                        <p className="text-xs text-muted-foreground">{language === 'pt' ? 'Nota Final' : 'Final Grade'}</p>
                        <p className={cn("text-3xl font-bold", getGradeColor(subject.finalGrade))}>{subject.finalGrade}</p>
                      </div>
                    )}
                  </div>

                  {/* Grade Components */}
                  <div className="mt-4 space-y-2">
                    {subject.grades.map((grade, idx) => (
                      <div key={idx} className="flex items-center gap-4 p-2 rounded-lg bg-muted/30">
                        <span className="text-sm flex-1">{grade.component}</span>
                        <span className="text-xs text-muted-foreground">{grade.weight}%</span>
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          step={0.5}
                          value={grade.grade || ''}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && val >= 0 && val <= 20) {
                              updateGrade(subject.id, idx, val);
                            }
                          }}
                          placeholder="--"
                          className="w-20 text-center"
                        />
                      </div>
                    ))}
                  </div>

                  {calculated !== null && !isComplete && (
                    <p className="text-sm text-muted-foreground mt-3">
                      {language === 'pt' ? 'Nota estimada' : 'Estimated grade'}: 
                      <span className={cn("font-semibold ml-1", getGradeColor(calculated))}>
                        {calculated.toFixed(1)}
                      </span>
                    </p>
                  )}
                </Card>
              );
            })}
          </TabsContent>
        </Tabs>
      </div>

      {/* Grade Calculator Dialog */}
      <Dialog open={isGradeDialogOpen} onOpenChange={setIsGradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === 'pt' ? 'Calculadora de Notas' : 'Grade Calculator'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              {language === 'pt' 
                ? 'Insere as notas nas cadeiras acima para calcular automaticamente a tua média ponderada.'
                : 'Enter grades in the subjects above to automatically calculate your weighted average.'
              }
            </p>
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Média Atual' : 'Current Average'}</p>
              <p className={cn("text-4xl font-bold", getGradeColor(weightedAvg))}>{weightedAvg.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 rounded-lg bg-success/10">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Para Média 14' : 'For Avg 14'}</p>
                <p className="text-xl font-bold text-success">
                  {weightedAvg >= 14 ? '✓' : `+${Math.ceil((14 * (totalEcts + 6) - weightedAvg * totalEcts) / 6)}`}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-primary/10">
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Para Média 16' : 'For Avg 16'}</p>
                <p className="text-xl font-bold text-primary">
                  {weightedAvg >= 16 ? '✓' : `+${Math.ceil((16 * (totalEcts + 6) - weightedAvg * totalEcts) / 6)}`}
                </p>
              </div>
            </div>
            <Button className="w-full" onClick={() => setIsGradeDialogOpen(false)}>
              {language === 'pt' ? 'Fechar' : 'Close'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
