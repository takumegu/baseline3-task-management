package com.taskmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskDto {

    private Long id;
    private Long projectId;
    private String taskCode;
    private String name;
    private String assignee;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer progress;
    private String status;
    private Long parentTaskId;
    private Boolean isMilestone;
    private String notes;
}
