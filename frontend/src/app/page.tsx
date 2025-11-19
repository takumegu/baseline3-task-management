'use client';

import { useEffect, useState } from 'react';
import { getProjects } from '@/lib/api';
import type { Project } from '@/types';
import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      setError('Failed to load projects. Please ensure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>タスク管理ツール</h1>
        <p>Task Management Tool with Gantt Chart</p>
      </header>

      <main className={styles.main}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>プロジェクト一覧</h2>
            <Link href="/projects/new" className={styles.button}>
              新規プロジェクト作成
            </Link>
          </div>

          {loading && <p>Loading...</p>}

          {error && (
            <div className={styles.error}>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && projects.length === 0 && (
            <div className={styles.empty}>
              <p>プロジェクトがありません。</p>
              <p>新規プロジェクトを作成するか、CSVファイルをインポートしてください。</p>
              <Link href="/import" className={styles.button}>
                データをインポート
              </Link>
            </div>
          )}

          {!loading && !error && projects.length > 0 && (
            <div className={styles.projectList}>
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className={styles.projectCard}
                >
                  <h3>{project.name}</h3>
                  <div className={styles.projectMeta}>
                    <span className={styles.status}>{project.status}</span>
                    {project.startDate && project.endDate && (
                      <span className={styles.dates}>
                        {project.startDate} 〜 {project.endDate}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className={styles.section}>
          <h2>クイックリンク</h2>
          <div className={styles.quickLinks}>
            <Link href="/import" className={styles.linkCard}>
              <h3>📥 データ取込</h3>
              <p>CSV/Excelファイルからタスクをインポート</p>
            </Link>
            <Link href="/tasks" className={styles.linkCard}>
              <h3>📋 タスク一覧</h3>
              <p>すべてのタスクを表示・編集</p>
            </Link>
            <Link href="/gantt" className={styles.linkCard}>
              <h3>📊 ガントチャート</h3>
              <p>タスクの進捗を視覚化</p>
            </Link>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>Task Management Tool - Phase 1</p>
      </footer>
    </div>
  );
}
