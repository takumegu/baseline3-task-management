package com.taskmanagement.service;

import com.taskmanagement.dto.TaskDto;
import com.taskmanagement.entity.Task;
import com.taskmanagement.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;

    @Transactional(readOnly = true)
    public List<TaskDto> getTasksByProjectId(Long projectId) {
        return taskRepository.findByProjectId(projectId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskDto> getTasksByProjectIdAndDateRange(Long projectId, LocalDate from, LocalDate to) {
        return taskRepository.findByProjectIdAndDateRange(projectId, from, to).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskDto getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        return toDto(task);
    }

    @Transactional
    public TaskDto createTask(TaskDto dto) {
        // Validate dates
        if (dto.getStartDate().isAfter(dto.getEndDate())) {
            throw new RuntimeException("Start date must be before or equal to end date");
        }

        Task task = new Task();
        task.setProjectId(dto.getProjectId());
        task.setTaskCode(dto.getTaskCode());
        task.setName(dto.getName());
        task.setAssignee(dto.getAssignee());
        task.setStartDate(dto.getStartDate());
        task.setEndDate(dto.getEndDate());
        task.setProgress(dto.getProgress() != null ? dto.getProgress().shortValue() : 0);
        task.setStatus(dto.getStatus() != null ? dto.getStatus() : "planned");
        task.setParentTaskId(dto.getParentTaskId());
        task.setIsMilestone(dto.getIsMilestone() != null ? dto.getIsMilestone() : false);
        task.setNotes(dto.getNotes());

        Task saved = taskRepository.save(task);
        return toDto(saved);
    }

    @Transactional
    public TaskDto updateTask(Long id, TaskDto dto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));

        if (dto.getName() != null) {
            task.setName(dto.getName());
        }
        if (dto.getStartDate() != null) {
            task.setStartDate(dto.getStartDate());
        }
        if (dto.getEndDate() != null) {
            task.setEndDate(dto.getEndDate());
        }

        // Validate dates after update
        if (task.getStartDate().isAfter(task.getEndDate())) {
            throw new RuntimeException("Start date must be before or equal to end date");
        }

        if (dto.getProgress() != null) {
            if (dto.getProgress() < 0 || dto.getProgress() > 100) {
                throw new RuntimeException("Progress must be between 0 and 100");
            }
            task.setProgress(dto.getProgress().shortValue());
        }
        if (dto.getStatus() != null) {
            task.setStatus(dto.getStatus());
        }
        if (dto.getAssignee() != null) {
            task.setAssignee(dto.getAssignee());
        }
        if (dto.getParentTaskId() != null) {
            task.setParentTaskId(dto.getParentTaskId());
        }
        if (dto.getIsMilestone() != null) {
            task.setIsMilestone(dto.getIsMilestone());
        }
        if (dto.getNotes() != null) {
            task.setNotes(dto.getNotes());
        }

        Task saved = taskRepository.save(task);
        return toDto(saved);
    }

    @Transactional
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new RuntimeException("Task not found: " + id);
        }
        taskRepository.deleteById(id);
    }

    private TaskDto toDto(Task task) {
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setProjectId(task.getProjectId());
        dto.setTaskCode(task.getTaskCode());
        dto.setName(task.getName());
        dto.setAssignee(task.getAssignee());
        dto.setStartDate(task.getStartDate());
        dto.setEndDate(task.getEndDate());
        dto.setProgress(task.getProgress().intValue());
        dto.setStatus(task.getStatus());
        dto.setParentTaskId(task.getParentTaskId());
        dto.setIsMilestone(task.getIsMilestone());
        dto.setNotes(task.getNotes());
        return dto;
    }
}
