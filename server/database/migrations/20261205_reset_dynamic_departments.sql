-- UrbanSaathi: reset departments for admin-managed dynamic departments.
-- REVIEW BEFORE EXECUTION. Do not run against production until approved.
-- Backup tables intentionally remain after migration.

-- These CREATE statements intentionally fail if backups already exist.
-- Do not rerun this migration without reviewing the existing backups.

CREATE TABLE backup_departments_20261205 LIKE departments;
INSERT INTO backup_departments_20261205
SELECT * FROM departments;

CREATE TABLE backup_category_departments_20261205
LIKE complaint_category_departments;
INSERT INTO backup_category_departments_20261205
SELECT * FROM complaint_category_departments;

CREATE TABLE backup_employee_department_assignments_20261205 AS
SELECT id AS employee_id, department_id
FROM employees
WHERE 1 = 0;

INSERT INTO backup_employee_department_assignments_20261205
SELECT id, department_id FROM employees;

CREATE TABLE backup_complaint_department_assignments_20261205 AS
SELECT id AS complaint_id, department_id
FROM complaints
WHERE 1 = 0;

INSERT INTO backup_complaint_department_assignments_20261205
SELECT id, department_id FROM complaints;

-- Allow existing employees to remain active without a department.
ALTER TABLE employees
MODIFY COLUMN department_id INT NULL;

-- Preserve all accounts and complaints; only clear their assignments.
START TRANSACTION;

UPDATE employees
SET department_id = NULL;

UPDATE complaints
SET department_id = NULL;

DELETE FROM complaint_category_departments;

DELETE FROM departments;

COMMIT;

-- The next newly created department should receive ID 1.
ALTER TABLE departments AUTO_INCREMENT = 1;
