-- Task Management Tool - Initial Schema
-- Phase 1: Projects, Tasks, Dependencies, Import Jobs

-- Create project table
CREATE TABLE project (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    start_date DATE,
    end_date DATE,
    status VARCHAR(32) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_project_name ON project(name);

-- Create task table
CREATE TABLE task (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    task_code VARCHAR(64),
    name VARCHAR(255) NOT NULL,
    assignee VARCHAR(120),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    progress SMALLINT NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    status VARCHAR(32) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'done', 'blocked', 'on_hold')),
    parent_task_id BIGINT REFERENCES task(id),
    is_milestone BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_task_dates CHECK (start_date <= end_date),
    CONSTRAINT uq_project_task_code UNIQUE (project_id, task_code)
);

CREATE INDEX idx_task_project ON task(project_id);
CREATE INDEX idx_task_parent ON task(parent_task_id);
CREATE INDEX idx_task_dates ON task(start_date, end_date);

-- Create task_dependency table
CREATE TABLE task_dependency (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    predecessor_task_id BIGINT NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    type VARCHAR(8) NOT NULL DEFAULT 'FS' CHECK (type IN ('FS', 'SS', 'FF', 'SF')),
    CONSTRAINT uq_task_dependency UNIQUE (task_id, predecessor_task_id),
    CONSTRAINT chk_no_self_dependency CHECK (task_id <> predecessor_task_id)
);

CREATE INDEX idx_dependency_task ON task_dependency(task_id);
CREATE INDEX idx_dependency_predecessor ON task_dependency(predecessor_task_id);

-- Create import_job table
CREATE TABLE import_job (
    id BIGSERIAL PRIMARY KEY,
    source_type VARCHAR(16) NOT NULL CHECK (source_type IN ('CSV', 'Excel')),
    status VARCHAR(16) NOT NULL CHECK (status IN ('PENDING', 'DRY_RUN', 'SUCCESS', 'PARTIAL', 'FAILED')),
    executed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    summary JSONB NOT NULL DEFAULT '{}',
    error_report_path TEXT
);

CREATE INDEX idx_import_job_status ON import_job(status);
CREATE INDEX idx_import_job_executed_at ON import_job(executed_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_project_updated_at BEFORE UPDATE ON project
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_updated_at BEFORE UPDATE ON task
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
