package com.taskmanagement.controller;

import com.taskmanagement.dto.ApiResponse;
import com.taskmanagement.dto.TaskDependencyDto;
import com.taskmanagement.service.TaskDependencyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskDependencyController {

    private final TaskDependencyService taskDependencyService;

    @GetMapping("/{taskId}/dependencies")
    public ResponseEntity<ApiResponse<List<TaskDependencyDto>>> getDependencies(@PathVariable Long taskId) {
        List<TaskDependencyDto> dependencies = taskDependencyService.getDependenciesByTaskId(taskId);
        return ResponseEntity.ok(ApiResponse.success(dependencies));
    }

    @PostMapping("/{taskId}/dependencies")
    public ResponseEntity<ApiResponse<TaskDependencyDto>> createDependency(
            @PathVariable Long taskId,
            @RequestBody TaskDependencyDto dto) {
        try {
            dto.setTaskId(taskId);
            TaskDependencyDto created = taskDependencyService.createDependency(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(created));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{taskId}/dependencies/{depId}")
    public ResponseEntity<ApiResponse<Void>> deleteDependency(
            @PathVariable Long taskId,
            @PathVariable Long depId) {
        try {
            taskDependencyService.deleteDependency(depId);
            return ResponseEntity.ok(ApiResponse.success(null));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
