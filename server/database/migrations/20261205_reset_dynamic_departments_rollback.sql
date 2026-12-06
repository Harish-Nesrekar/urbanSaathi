-- UrbanSaathi rollback for 20261205_reset_dynamic_departments.sql.
-- Only use before creating new departments or changing assignments
-- after the migration. Review all backup data before executing.

START TRANSACTION;

-- Remove post-migration assignments before restoring old departments.
UPDATE employees SET department_id = NULL;
UPDATE complaints SET department_id = NULL;

DELETE FROM complaint_category_departments;
DELETE FROM departments;

-- Restore original department IDs and records.
INSERT INTO departments
SELECT * FROM backup_departments_20261205
ORDER BY id;

-- Restore employee and complaint assignments.
UPDATE employees e
JOIN backup_employee_department_assignments_20261205 b
  ON b.employee_id = e.id
SET e.department_id = b.department_id;

UPDATE complaints c
JOIN backup_complaint_department_assignments_20261205 b
  ON b.complaint_id = c.id
SET c.department_id = b.department_id;

-- Restore original category mappings.
INSERT INTO complaint_category_departments
SELECT * FROM backup_category_departments_20261205;

COMMIT;

-- Do not change employees.department_id back to NOT NULL here
-- until every employee has a valid department assignment.
