package com.taskmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskDependencyDto {

    private Long id;
    private Long taskId;
    private Long predecessorTaskId;
    private String type;
}
