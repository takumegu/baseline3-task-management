package com.taskmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private T data;
    private Meta meta;
    private List<ErrorDetail> errors;

    public ApiResponse(T data) {
        this.data = data;
        this.meta = new Meta();
        this.errors = new ArrayList<>();
    }

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(data);
    }

    public static <T> ApiResponse<T> error(String message) {
        ApiResponse<T> response = new ApiResponse<>();
        response.meta = new Meta();
        response.errors = new ArrayList<>();
        response.errors.add(new ErrorDetail(message));
        return response;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Meta {
        private String requestId = UUID.randomUUID().toString();
        private ZonedDateTime timestamp = ZonedDateTime.now();
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ErrorDetail {
        private String message;
    }
}
