alter table exams
  add column if not exists grade numeric(5,2) default null,
  add column if not exists max_grade numeric(5,2) default null;
