import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, XCircle, Clock, Calendar, Plus, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AttendanceRecord {
  id: string;
  subject: string;
  abbreviation: string;
  total: number;
  attended: number;
  minRequired: number;
}

export default function Attendance() {
  const { language } = useLanguage();
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);

  const getAttendanceStatus = (record: AttendanceRecord) => {
    const percentage = (record.attended / record.total) * 100;
    if (percentage >= record.minRequired) return 'ok';
    if (percentage >= record.minRequired - 10) return 'warning';
    return 'danger';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {language === 'pt' ? 'Presenças' : 'Attendance'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'pt' ? 'Controlo de assiduidade por cadeira' : 'Attendance tracking by subject'}
          </p>
        </div>
      </div>

      {attendanceData.length === 0 ? (
        <Card className="p-12 text-center">
          <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/50 mb-6" />
          <h2 className="text-xl font-semibold mb-2">
            {language === 'pt' ? 'Sem registos de presenças' : 'No attendance records'}
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            {language === 'pt' 
              ? 'Adiciona as tuas cadeiras para começar a registar presenças.'
              : 'Add your subjects to start tracking attendance.'
            }
          </p>
          <Button size="lg" variant="outline" onClick={() => window.location.href = '/cadeiras'}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Cadeiras' : 'Add Subjects'}
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {attendanceData.map((record) => {
            const percentage = Math.round((record.attended / record.total) * 100);
            const status = getAttendanceStatus(record);
            const canMiss = Math.floor(record.total * (1 - record.minRequired / 100)) - (record.total - record.attended);

            return (
              <Card key={record.id} className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{record.abbreviation}</Badge>
                    <h3 className="font-semibold">{record.subject}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {status === 'ok' && <CheckCircle2 className="h-5 w-5 text-success" />}
                    {status === 'warning' && <Clock className="h-5 w-5 text-warning" />}
                    {status === 'danger' && <XCircle className="h-5 w-5 text-destructive" />}
                    <span className={cn(
                      "text-2xl font-bold",
                      status === 'ok' && "text-success",
                      status === 'warning' && "text-warning",
                      status === 'danger' && "text-destructive"
                    )}>
                      {percentage}%
                    </span>
                  </div>
                </div>
                <Progress 
                  value={percentage} 
                  className={cn(
                    "h-2",
                    status === 'ok' && "[&>div]:bg-success",
                    status === 'warning' && "[&>div]:bg-warning",
                    status === 'danger' && "[&>div]:bg-destructive"
                  )} 
                />
                <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                  <span>{record.attended}/{record.total} {language === 'pt' ? 'aulas' : 'classes'}</span>
                  <span>
                    {canMiss > 0 
                      ? `${language === 'pt' ? 'Podes faltar' : 'Can miss'} ${canMiss}x`
                      : (language === 'pt' ? 'Não podes faltar mais' : "Can't miss more")
                    }
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
