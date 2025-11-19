package com.taskmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImportResultDto {

    private Long jobId;
    private String status;
    private Integer totalRows;
    private Integer successCount;
    private Integer errorCount;
    private Integer skippedCount;
    private List<ImportError> errors = new ArrayList<>();

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImportError {
        private Integer row;
        private String field;
        private String message;
    }
}
