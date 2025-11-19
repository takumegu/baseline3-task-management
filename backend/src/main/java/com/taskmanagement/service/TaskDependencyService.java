package com.taskmanagement.service;

import com.taskmanagement.dto.TaskDependencyDto;
import com.taskmanagement.entity.TaskDependency;
import com.taskmanagement.repository.TaskDependencyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskDependencyService {

    private final TaskDependencyRepository taskDependencyRepository;

    @Transactional(readOnly = true)
    public List<TaskDependencyDto> getDependenciesByTaskId(Long taskId) {
        return taskDependencyRepository.findByTaskId(taskId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskDependencyDto createDependency(TaskDependencyDto dto) {
        // Check for self-dependency
        if (dto.getTaskId().equals(dto.getPredecessorTaskId())) {
            throw new RuntimeException("Task cannot depend on itself");
        }

        // Check for circular dependency
        if (hasCircularDependency(dto.getTaskId(), dto.getPredecessorTaskId())) {
            throw new RuntimeException("Circular dependency detected");
        }

        TaskDependency dependency = new TaskDependency();
        dependency.setTaskId(dto.getTaskId());
        dependency.setPredecessorTaskId(dto.getPredecessorTaskId());
        dependency.setType(dto.getType() != null ? dto.getType() : "FS");

        TaskDependency saved = taskDependencyRepository.save(dependency);
        return toDto(saved);
    }

    @Transactional
    public void deleteDependency(Long id) {
        if (!taskDependencyRepository.existsById(id)) {
            throw new RuntimeException("Dependency not found: " + id);
        }
        taskDependencyRepository.deleteById(id);
    }

    /**
     * Check if adding a dependency from taskId to predecessorTaskId would create a circular dependency
     */
    private boolean hasCircularDependency(Long taskId, Long predecessorTaskId) {
        Set<Long> visited = new HashSet<>();
        Queue<Long> queue = new LinkedList<>();
        queue.add(predecessorTaskId);

        while (!queue.isEmpty()) {
            Long current = queue.poll();
            if (current.equals(taskId)) {
                return true; // Circular dependency found
            }

            if (visited.contains(current)) {
                continue;
            }
            visited.add(current);

            // Get all predecessors of the current task
            List<TaskDependency> predecessors = taskDependencyRepository.findByTaskId(current);
            for (TaskDependency dep : predecessors) {
                queue.add(dep.getPredecessorTaskId());
            }
        }

        return false;
    }

    private TaskDependencyDto toDto(TaskDependency dependency) {
        TaskDependencyDto dto = new TaskDependencyDto();
        dto.setId(dependency.getId());
        dto.setTaskId(dependency.getTaskId());
        dto.setPredecessorTaskId(dependency.getPredecessorTaskId());
        dto.setType(dependency.getType());
        return dto;
    }
}
