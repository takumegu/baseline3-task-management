'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { importFile } from '@/lib/api';
import type { ImportResult } from '@/types';
import styles from './page.module.css';

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('ファイルを選択してください');
      return;
    }

    try {
      setLoading(true);
      const importResult = await importFile(file, dryRun);
      setResult(importResult);
    } catch (err: any) {
      alert(`インポートに失敗しました: ${err.message || '不明なエラー'}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRealImport = async () => {
    if (!file) return;

    try {
      setLoading(true);
      const importResult = await importFile(file, false);
      setResult(importResult);
      if (importResult.status === 'SUCCESS') {
        alert('インポートが完了しました！');
        router.push('/');
      }
    } catch (err: any) {
      alert(`インポートに失敗しました: ${err.message || '不明なエラー'}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => router.push('/')} className={styles.backButton}>
          ← 戻る
        </button>
        <h1>データインポート</h1>
      </header>

      <main className={styles.main}>
        <div className={styles.section}>
          <h2>📥 CSV/Excelファイルのインポート</h2>
          <p className={styles.description}>
            タスクデータをCSVまたはExcelファイルからインポートできます。
            まずドライランで検証してからインポートすることをお勧めします。
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="file">ファイル選択 *</label>
              <input
                type="file"
                id="file"
                accept=".csv,.xlsx"
                onChange={handleFileChange}
                className={styles.fileInput}
              />
              {file && <p className={styles.fileName}>選択中: {file.name}</p>}
            </div>

            <div className={styles.formGroup}>
              <label>
                <input
                  type="checkbox"
                  checked={dryRun}
                  onChange={(e) => setDryRun(e.target.checked)}
                />
                ドライラン（検証のみ、データは登録しない）
              </label>
            </div>

            <button type="submit" disabled={!file || loading} className={styles.submitButton}>
              {loading ? '処理中...' : dryRun ? '検証する' : 'インポートする'}
            </button>
          </form>
        </div>

        {result && (
          <div className={styles.section}>
            <h2>インポート結果</h2>
            <div className={`${styles.resultBox} ${result.errorCount > 0 ? styles.hasErrors : styles.success}`}>
              <div className={styles.resultSummary}>
                <div className={styles.resultItem}>
                  <span className={styles.label}>ステータス:</span>
                  <span className={styles.value}>{result.status}</span>
                </div>
                <div className={styles.resultItem}>
                  <span className={styles.label}>総行数:</span>
                  <span className={styles.value}>{result.totalRows}件</span>
                </div>
                <div className={styles.resultItem}>
                  <span className={styles.label}>成功:</span>
                  <span className={`${styles.value} ${styles.success}`}>{result.successCount}件</span>
                </div>
                <div className={styles.resultItem}>
                  <span className={styles.label}>エラー:</span>
                  <span className={`${styles.value} ${styles.error}`}>{result.errorCount}件</span>
                </div>
              </div>

              {result.errors && result.errors.length > 0 && (
                <div className={styles.errorList}>
                  <h3>エラー詳細</h3>
                  <table className={styles.errorTable}>
                    <thead>
                      <tr>
                        <th>行</th>
                        <th>メッセージ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.errors.map((error, index) => (
                        <tr key={index}>
                          <td>{error.row}</td>
                          <td>{error.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {dryRun && result.errorCount === 0 && (
                <div className={styles.actions}>
                  <p className={styles.successMessage}>
                    検証が成功しました！本番のインポートを実行しますか？
                  </p>
                  <button onClick={handleRealImport} className={styles.importButton} disabled={loading}>
                    {loading ? '処理中...' : '本番インポートを実行'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h2>📋 CSVフォーマット</h2>
          <div className={styles.formatInfo}>
            <p>以下のカラムを含むCSVファイルを用意してください：</p>
            <table className={styles.formatTable}>
              <thead>
                <tr>
                  <th>カラム名</th>
                  <th>必須</th>
                  <th>説明</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>project_name</td>
                  <td>○</td>
                  <td>プロジェクト名</td>
                </tr>
                <tr>
                  <td>task_code</td>
                  <td></td>
                  <td>タスクコード（一意キー）</td>
                </tr>
                <tr>
                  <td>task_name</td>
                  <td>○</td>
                  <td>タスク名</td>
                </tr>
                <tr>
                  <td>start_date</td>
                  <td>○</td>
                  <td>開始日（YYYY-MM-DD形式）</td>
                </tr>
                <tr>
                  <td>end_date</td>
                  <td>○</td>
                  <td>終了日（YYYY-MM-DD形式）</td>
                </tr>
                <tr>
                  <td>progress</td>
                  <td></td>
                  <td>進捗率（0-100）</td>
                </tr>
                <tr>
                  <td>status</td>
                  <td></td>
                  <td>ステータス（planned/in_progress/done/blocked/on_hold）</td>
                </tr>
                <tr>
                  <td>assignee</td>
                  <td></td>
                  <td>担当者</td>
                </tr>
                <tr>
                  <td>predecessors</td>
                  <td></td>
                  <td>先行タスク（task_codeをセミコロン区切り）</td>
                </tr>
                <tr>
                  <td>is_milestone</td>
                  <td></td>
                  <td>マイルストン（TRUE/FALSE）</td>
                </tr>
                <tr>
                  <td>notes</td>
                  <td></td>
                  <td>備考</td>
                </tr>
              </tbody>
            </table>

            <div className={styles.sampleLink}>
              <a href="/sample_tasks.csv" download className={styles.downloadButton}>
                サンプルCSVをダウンロード
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
