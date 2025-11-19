'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProject, getTasks, updateTask, createTask } from '@/lib/api';
import type { Project, Task } from '@/types';
import GanttChart from '@/components/GanttChart';
import TaskModal from '@/components/TaskModal';
import styles from './page.module.css';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewTask, setIsNewTask] = useState(false);

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [projectData, tasksData] = await Promise.all([
        getProject(projectId),
        getTasks(projectId),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (err) {
      setError('データの読み込みに失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskChange = async (task: Task) => {
    try {
      const updated = await updateTask(task.id, {
        startDate: task.startDate,
        endDate: task.endDate,
        progress: task.progress,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      alert('タスクの更新に失敗しました');
      console.error(err);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsNewTask(false);
    setIsModalOpen(true);
  };

  const handleNewTask = () => {
    setSelectedTask(null);
    setIsNewTask(true);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    try {
      if (isNewTask) {
        // 新規作成
        const created = await createTask(projectId, taskData);
        setTasks((prev) => [...prev, created]);
      } else if (selectedTask) {
        // 更新
        const updated = await updateTask(selectedTask.id, taskData);
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      }
      setIsModalOpen(false);
      setSelectedTask(null);
    } catch (err) {
      alert('タスクの保存に失敗しました');
      console.error(err);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
    setIsNewTask(false);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>読み込み中...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error || 'プロジェクトが見つかりません'}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => router.push('/')} className={styles.backButton}>
          ← 戻る
        </button>
        <div className={styles.projectInfo}>
          <h1>{project.name}</h1>
          <span className={styles.status}>{project.status}</span>
        </div>
        <button onClick={handleNewTask} className={styles.addButton}>
          + 新規タスク
        </button>
      </header>

      <main className={styles.main}>
        <section className={styles.section}>
          <h2>ガントチャート</h2>
          <div className={styles.ganttContainer}>
            <GanttChart
              tasks={tasks}
              onTaskChange={handleTaskChange}
              onTaskClick={handleTaskClick}
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2>タスク一覧 ({tasks.length}件)</h2>
          <div className={styles.taskList}>
            {tasks.length === 0 ? (
              <p className={styles.emptyMessage}>タスクがありません</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>タスク名</th>
                    <th>開始日</th>
                    <th>終了日</th>
                    <th>進捗</th>
                    <th>ステータス</th>
                    <th>担当者</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className={styles.taskRow}
                    >
                      <td>
                        {task.isMilestone && '◆ '}
                        {task.name}
                      </td>
                      <td>{task.startDate}</td>
                      <td>{task.endDate}</td>
                      <td>{task.progress}%</td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles[task.status]}`}>
                          {getStatusLabel(task.status)}
                        </span>
                      </td>
                      <td>{task.assignee || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      <TaskModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveTask}
        projectId={projectId}
      />
    </div>
  );
}

function getStatusLabel(status: string): string {
  const labels: { [key: string]: string } = {
    planned: '計画中',
    in_progress: '進行中',
    done: '完了',
    blocked: 'ブロック',
    on_hold: '保留',
  };
  return labels[status] || status;
}
