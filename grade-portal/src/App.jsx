import { useEffect, useState } from 'react';
import AnnouncementHome from './components/AnnouncementHome.jsx';
import StudentReport from './components/StudentReport.jsx';
import { lookupAndDecryptStudent } from './crypto.js';

export default function App() {
  const [meta, setMeta] = useState(null);
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('./data/meta.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setMeta(data);
      })
      .catch(() => {
        // Fallback defaults in components
      });
  }, []);

  const handleLookup = async (name, studentId) => {
    setLoading(true);
    setError('');
    try {
      const decrypted = await lookupAndDecryptStudent(name, studentId);
      if (!decrypted) {
        setError('일치하는 학생 정보를 찾을 수 없습니다. 이름(한글은 정자)과 학번을 다시 확인해 주세요.');
        return;
      }
      setRecord(decrypted);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('성적 데이터를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setRecord(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="./">
          AGENTIC DEVELOPMENT
        </a>
        <div className="header-right">
          <span>2026-2 FINAL GRADES</span>
          <a className="header-back-link" href="./archive.html">
            강의 아카이브
          </a>
        </div>
      </header>

      <main className={record ? 'main-container' : 'main-container main-container--center'}>
        {record ? (
          <StudentReport record={record} meta={meta} onLogout={handleLogout} />
        ) : (
          <AnnouncementHome
            meta={meta}
            onLookup={handleLookup}
            loading={loading}
            error={error}
            onClearError={() => setError('')}
          />
        )}
      </main>

      <footer className="site-footer">
        <span>AJOU UNIVERSITY · 2026 FALL</span>
        <span>실전 웹서비스 개발 ({meta?.courseCode || 'M014-1'})</span>
      </footer>
    </div>
  );
}
