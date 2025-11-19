package com.taskmanagement.service;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvException;
import com.taskmanagement.dto.ImportResultDto;
import com.taskmanagement.dto.TaskDto;
import com.taskmanagement.entity.ImportJob;
import com.taskmanagement.entity.Project;
import com.taskmanagement.entity.Task;
import com.taskmanagement.entity.TaskDependency;
import com.taskmanagement.repository.ImportJobRepository;
import com.taskmanagement.repository.ProjectRepository;
import com.taskmanagement.repository.TaskDependencyRepository;
import com.taskmanagement.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImportService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final TaskDependencyRepository taskDependencyRepository;
    private final ImportJobRepository importJobRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Transactional
    public ImportResultDto importFile(MultipartFile file, boolean dryRun) throws IOException {
        String filename = file.getOriginalFilename();
        String sourceType = filename != null && filename.endsWith(".xlsx") ? "Excel" : "CSV";

        ImportResultDto result = new ImportResultDto();
        result.setStatus(dryRun ? "DRY_RUN" : "PENDING");
        result.setSuccessCount(0);
        result.setErrorCount(0);
        result.setSkippedCount(0);

        List<Map<String, String>> rows = parseFile(file, sourceType);
        result.setTotalRows(rows.size());

        // Process rows
        Map<String, Long> projectCache = new HashMap<>();
        Map<String, Task> taskCache = new HashMap<>();
        List<DependencyToCreate> dependenciesToCreate = new ArrayList<>();

        for (int i = 0; i < rows.size(); i++) {
            int rowNumber = i + 2; // +2 for header row and 1-based indexing
            Map<String, String> row = rows.get(i);

            try {
                processRow(row, projectCache, taskCache, dependenciesToCreate, dryRun);
                result.setSuccessCount(result.getSuccessCount() + 1);
            } catch (Exception e) {
                log.error("Error processing row {}: {}", rowNumber, e.getMessage());
                result.setErrorCount(result.getErrorCount() + 1);
                ImportResultDto.ImportError error = new ImportResultDto.ImportError();
                error.setRow(rowNumber);
                error.setMessage(e.getMessage());
                result.getErrors().add(error);
            }
        }

        // Create dependencies in second pass
        if (!dryRun) {
            for (DependencyToCreate dep : dependenciesToCreate) {
                try {
                    createDependency(dep, taskCache);
                } catch (Exception e) {
                    log.error("Error creating dependency: {}", e.getMessage());
                    result.setErrorCount(result.getErrorCount() + 1);
                }
            }
        }

        // Save import job
        ImportJob job = new ImportJob();
        job.setSourceType(sourceType);
        job.setStatus(result.getErrorCount() == 0 ? "SUCCESS" :
                     (result.getSuccessCount() > 0 ? "PARTIAL" : "FAILED"));

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRows", result.getTotalRows());
        summary.put("successCount", result.getSuccessCount());
        summary.put("errorCount", result.getErrorCount());
        summary.put("dryRun", dryRun);
        job.setSummary(summary);

        ImportJob savedJob = importJobRepository.save(job);
        result.setJobId(savedJob.getId());
        result.setStatus(job.getStatus());

        return result;
    }

    private List<Map<String, String>> parseFile(MultipartFile file, String sourceType) throws IOException {
        if ("Excel".equals(sourceType)) {
            return parseExcel(file);
        } else {
            return parseCsv(file);
        }
    }

    private List<Map<String, String>> parseCsv(MultipartFile file) throws IOException {
        List<Map<String, String>> rows = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            List<String[]> allRows = reader.readAll();

            if (allRows.isEmpty()) {
                return rows;
            }

            String[] headers = allRows.get(0);

            for (int i = 1; i < allRows.size(); i++) {
                String[] values = allRows.get(i);
                Map<String, String> row = new HashMap<>();

                for (int j = 0; j < headers.length && j < values.length; j++) {
                    row.put(headers[j].trim(), values[j].trim());
                }

                rows.add(row);
            }
        } catch (CsvException e) {
            throw new IOException("Failed to parse CSV file", e);
        }

        return rows;
    }

    private List<Map<String, String>> parseExcel(MultipartFile file) throws IOException {
        List<Map<String, String>> rows = new ArrayList<>();

        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rowIterator = sheet.iterator();

            if (!rowIterator.hasNext()) {
                return rows;
            }

            Row headerRow = rowIterator.next();
            List<String> headers = new ArrayList<>();

            for (Cell cell : headerRow) {
                headers.add(getCellValue(cell));
            }

            while (rowIterator.hasNext()) {
                Row dataRow = rowIterator.next();
                Map<String, String> row = new HashMap<>();

                for (int i = 0; i < headers.size(); i++) {
                    Cell cell = dataRow.getCell(i);
                    String value = cell != null ? getCellValue(cell) : "";
                    row.put(headers.get(i), value);
                }

                rows.add(row);
            }
        }

        return rows;
    }

    private String getCellValue(Cell cell) {
        if (cell == null) {
            return "";
        }

        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return DATE_FORMATTER.format(cell.getLocalDateTimeCellValue().toLocalDate());
                }
                return String.valueOf((long) cell.getNumericCellValue());
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            default:
                return "";
        }
    }

    private void processRow(Map<String, String> row, Map<String, Long> projectCache,
                           Map<String, Task> taskCache, List<DependencyToCreate> dependenciesToCreate,
                           boolean dryRun) {
        // Get or create project
        String projectName = row.get("project_name");
        if (projectName == null || projectName.isEmpty()) {
            throw new RuntimeException("project_name is required");
        }

        Long projectId = projectCache.computeIfAbsent(projectName, name -> {
            if (dryRun) {
                return -1L; // Dummy ID for dry run
            }
            return projectRepository.findByNameContainingIgnoreCase(name).stream()
                    .findFirst()
                    .map(Project::getId)
                    .orElseGet(() -> {
                        Project newProject = new Project();
                        newProject.setName(name);
                        newProject.setStatus("active");
                        return projectRepository.save(newProject).getId();
                    });
        });

        // Create or update task
        String taskCode = row.get("task_code");
        String taskName = row.get("task_name");
        String startDateStr = row.get("start_date");
        String endDateStr = row.get("end_date");

        if (taskName == null || taskName.isEmpty()) {
            throw new RuntimeException("task_name is required");
        }
        if (startDateStr == null || startDateStr.isEmpty()) {
            throw new RuntimeException("start_date is required");
        }
        if (endDateStr == null || endDateStr.isEmpty()) {
            throw new RuntimeException("end_date is required");
        }

        LocalDate startDate = parseDate(startDateStr);
        LocalDate endDate = parseDate(endDateStr);

        if (startDate.isAfter(endDate)) {
            throw new RuntimeException("start_date must be before or equal to end_date");
        }

        Task task;
        if (!dryRun) {
            task = (taskCode != null && !taskCode.isEmpty())
                    ? taskRepository.findByProjectIdAndTaskCode(projectId, taskCode).orElse(null)
                    : null;

            if (task == null) {
                task = new Task();
                task.setProjectId(projectId);
                task.setTaskCode(taskCode);
            }

            task.setName(taskName);
            task.setAssignee(row.get("assignee"));
            task.setStartDate(startDate);
            task.setEndDate(endDate);
            task.setProgress(parseProgress(row.get("progress")));
            task.setStatus(parseStatus(row.get("status")));
            task.setIsMilestone(parseBoolean(row.get("is_milestone")));
            task.setNotes(row.get("notes"));

            task = taskRepository.save(task);

            String cacheKey = taskCode != null ? taskCode : String.valueOf(task.getId());
            taskCache.put(cacheKey, task);
        } else {
            // Dry run: create dummy task for validation
            task = new Task();
            task.setId(-1L);
            task.setTaskCode(taskCode);
            String cacheKey = taskCode != null ? taskCode : UUID.randomUUID().toString();
            taskCache.put(cacheKey, task);
        }

        // Parse dependencies
        String predecessorsStr = row.get("predecessors");
        if (predecessorsStr != null && !predecessorsStr.isEmpty()) {
            String[] predecessorCodes = predecessorsStr.split(";");
            for (String predecessorCode : predecessorCodes) {
                predecessorCode = predecessorCode.trim();
                if (!predecessorCode.isEmpty()) {
                    DependencyToCreate dep = new DependencyToCreate();
                    dep.setTaskCode(taskCode != null ? taskCode : String.valueOf(task.getId()));
                    dep.setPredecessorCode(predecessorCode);
                    dep.setType("FS");
                    dependenciesToCreate.add(dep);
                }
            }
        }
    }

    private void createDependency(DependencyToCreate dep, Map<String, Task> taskCache) {
        Task task = taskCache.get(dep.getTaskCode());
        Task predecessor = taskCache.get(dep.getPredecessorCode());

        if (task == null) {
            throw new RuntimeException("Task not found: " + dep.getTaskCode());
        }
        if (predecessor == null) {
            throw new RuntimeException("Predecessor task not found: " + dep.getPredecessorCode());
        }

        TaskDependency dependency = new TaskDependency();
        dependency.setTaskId(task.getId());
        dependency.setPredecessorTaskId(predecessor.getId());
        dependency.setType(dep.getType());

        taskDependencyRepository.save(dependency);
    }

    private LocalDate parseDate(String dateStr) {
        try {
            return LocalDate.parse(dateStr, DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            throw new RuntimeException("Invalid date format: " + dateStr + " (expected: yyyy-MM-dd)");
        }
    }

    private Short parseProgress(String progressStr) {
        if (progressStr == null || progressStr.isEmpty()) {
            return 0;
        }
        try {
            int progress = Integer.parseInt(progressStr);
            if (progress < 0 || progress > 100) {
                throw new RuntimeException("Progress must be between 0 and 100");
            }
            return (short) progress;
        } catch (NumberFormatException e) {
            throw new RuntimeException("Invalid progress value: " + progressStr);
        }
    }

    private String parseStatus(String statusStr) {
        if (statusStr == null || statusStr.isEmpty()) {
            return "planned";
        }
        String[] validStatuses = {"planned", "in_progress", "done", "blocked", "on_hold"};
        for (String validStatus : validStatuses) {
            if (validStatus.equalsIgnoreCase(statusStr)) {
                return validStatus;
            }
        }
        throw new RuntimeException("Invalid status: " + statusStr);
    }

    private Boolean parseBoolean(String boolStr) {
        if (boolStr == null || boolStr.isEmpty()) {
            return false;
        }
        return "true".equalsIgnoreCase(boolStr) || "1".equals(boolStr);
    }

    private static class DependencyToCreate {
        private String taskCode;
        private String predecessorCode;
        private String type;

        public String getTaskCode() { return taskCode; }
        public void setTaskCode(String taskCode) { this.taskCode = taskCode; }
        public String getPredecessorCode() { return predecessorCode; }
        public void setPredecessorCode(String predecessorCode) { this.predecessorCode = predecessorCode; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
    }
}
