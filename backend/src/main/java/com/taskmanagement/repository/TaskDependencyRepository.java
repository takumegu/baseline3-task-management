package com.taskmanagement.repository;

import com.taskmanagement.entity.TaskDependency;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskDependencyRepository extends JpaRepository<TaskDependency, Long> {

    List<TaskDependency> findByTaskId(Long taskId);

    List<TaskDependency> findByPredecessorTaskId(Long predecessorTaskId);

    void deleteByTaskIdAndPredecessorTaskId(Long taskId, Long predecessorTaskId);
}
