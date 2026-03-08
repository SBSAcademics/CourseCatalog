insert into students (id, first_name, last_name, email, grade_level, advisor, risk_level) values
('00000000-0000-0000-0000-000000000101', 'Avery', 'Nguyen', 'avery.nguyen@school.org', 9, 'M. Patel', 'medium'),
('00000000-0000-0000-0000-000000000102', 'Jordan', 'Lopez', 'jordan.lopez@school.org', 11, 'K. Reed', 'low'),
('00000000-0000-0000-0000-000000000103', 'Samira', 'Ali', 'samira.ali@school.org', 10, 'M. Patel', 'high')
on conflict (id) do nothing;

insert into courses (student_id, name, teacher, term, percent_complete) values
('00000000-0000-0000-0000-000000000101', 'Algebra I', 'T. Miller', '2026-Q2', 72),
('00000000-0000-0000-0000-000000000101', 'Biology', 'R. James', '2026-Q2', 65),
('00000000-0000-0000-0000-000000000102', 'US History', 'L. White', '2026-Q2', 88),
('00000000-0000-0000-0000-000000000103', 'Geometry', 'A. Green', '2026-Q2', 51);

insert into grades (student_id, assignment, score, possible_score, status, due_date) values
('00000000-0000-0000-0000-000000000101', 'Linear Equations Quiz', 18, 20, 'submitted', '2026-02-15'),
('00000000-0000-0000-0000-000000000101', 'Cell Structure Lab', 14, 20, 'late', '2026-02-19'),
('00000000-0000-0000-0000-000000000102', 'Civil War Essay', 46, 50, 'submitted', '2026-02-10'),
('00000000-0000-0000-0000-000000000103', 'Triangle Proofs', 0, 20, 'missing', '2026-02-18');

insert into attendance (student_id, date, status) values
('00000000-0000-0000-0000-000000000101', '2026-02-10', 'present'),
('00000000-0000-0000-0000-000000000101', '2026-02-11', 'tardy'),
('00000000-0000-0000-0000-000000000102', '2026-02-10', 'present'),
('00000000-0000-0000-0000-000000000103', '2026-02-10', 'absent');

insert into notes (student_id, category, content, created_by) values
('00000000-0000-0000-0000-000000000101', 'Academic', 'Needs support with lab report formatting.', 'Counselor'),
('00000000-0000-0000-0000-000000000103', 'Attendance', 'Family conference scheduled after repeated absences.', 'Advisor');

insert into milestones (student_id, title, date, status) values
('00000000-0000-0000-0000-000000000101', 'Completed Algebra Unit 4', '2026-02-20', 'achieved'),
('00000000-0000-0000-0000-000000000102', 'Prepare SAT strategy plan', '2026-03-15', 'upcoming'),
('00000000-0000-0000-0000-000000000103', 'Submit missing Geometry portfolio', '2026-02-22', 'missed');
