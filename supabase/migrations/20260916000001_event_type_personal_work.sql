-- O dialogo de eventos ja oferecia seis categorias (class, exam, delivery,
-- meeting, personal, other), havia cores definidas para todas no CSS e a
-- legenda do horario mostrava-as. Mas o enum so tinha quatro: criar uma
-- Reuniao ou um evento Pessoal falhava, escondido por um cast em
-- Schedule.tsx que enganava o compilador. Ver GITHUB_ISSUES.md #52.
ALTER TYPE event_type ADD VALUE IF NOT EXISTS 'delivery';
ALTER TYPE event_type ADD VALUE IF NOT EXISTS 'meeting';
ALTER TYPE event_type ADD VALUE IF NOT EXISTS 'personal';
