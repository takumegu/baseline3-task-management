package com.taskmanagement.repository;

import com.taskmanagement.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectId(Long projectId);

    List<Task> findByProjectIdAndStartDateBetween(Long projectId, LocalDate from, LocalDate to);

    Optional<Task> findByProjectIdAndTaskCode(Long projectId, String taskCode);

    @Query("SELECT t FROM Task t WHERE t.projectId = :projectId AND " +
           "(t.startDate BETWEEN :from AND :to OR t.endDate BETWEEN :from AND :to)")
    List<Task> findByProjectIdAndDateRange(@Param("projectId") Long projectId,
                                           @Param("from") LocalDate from,
                                           @Param("to") LocalDate to);

    List<Task> findByParentTaskId(Long parentTaskId);
}
