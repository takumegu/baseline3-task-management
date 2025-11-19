'use client';

import { Task } from '@/types';
import { useState, useEffect } from 'react';
import styles from './TaskModal.module.css';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  projectId: number;
}

export default function TaskModal({ task, isOpen, onClose, onSave, projectId }: TaskModalProps) {
  const [formData, setFormData] = useState<Partial<Task>>({
    name: '',
    startDate: '',
    endDate: '',
    progress: 0,
    status: 'planned',
    assignee: '',
    notes: '',
    isMilestone: false,
  });

  useEffect(() => {
    if (task) {
      setFormData(task);
    } else {
      // 新規タスクの場合、デフォルト値を設定
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        name: '',
        startDate: today,
        endDate: today,
        progress: 0,
        status: 'planned',
        assignee: '',
        notes: '',
        isMilestone: false,
        projectId,
      });
    }
  }, [task, projectId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked :
        type === 'number' ? parseInt(value) : value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{task ? 'タスク編集' : '新規タスク作成'}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="name">タスク名 *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="startDate">開始日 *</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endDate">終了日 *</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="progress">進捗率 (%)</label>
              <input
                type="number"
                id="progress"
                name="progress"
                min="0"
                max="100"
                value={formData.progress}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="status">ステータス</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="planned">計画中</option>
                <option value="in_progress">進行中</option>
                <option value="done">完了</option>
                <option value="blocked">ブロック</option>
                <option value="on_hold">保留</option>
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="assignee">担当者</label>
            <input
              type="text"
              id="assignee"
              name="assignee"
              value={formData.assignee || ''}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="notes">備考</label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={formData.notes || ''}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>
              <input
                type="checkbox"
                name="isMilestone"
                checked={formData.isMilestone || false}
                onChange={handleChange}
              />
              マイルストン
            </label>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              キャンセル
            </button>
            <button type="submit" className={styles.saveButton}>
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
