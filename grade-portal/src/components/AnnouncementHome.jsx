import { useState } from 'react';

function formatDateTime(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AnnouncementHome({ meta, onLookup, loading, error }) {
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showId, setShowId] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !studentId.trim() || loading) return;
    onLookup(name.trim(), studentId.trim());
  };

  const published = meta?.publishedItems || {};

  return (
    <div className="home-layout">
      <section className="hero-block">
        <div className="hero-meta-row">
          <span className="eyebrow">
            {meta?.semester || '2026학년도 2학기'} · {meta?.courseCode || 'M014-1'}
          </span>
          <span className={`status-pill ${meta?.status === 'finalized' ? 'is-final' : 'is-progress'}`}>
            {meta?.statusLabel || '성적 집계 중'}
          </span>
        </div>
        <h1>
          {meta?.courseTitle || '실전 웹서비스 개발'}
          <br />
          최종 성적 공지
        </h1>
        <p className="hero-sub">
          이름과 학번을 입력하면 본인의 항목별 평가 내역, 출결 기록, 채점 근거 및 종합 피드백을 확인할 수 있습니다.
        </p>
        {meta?.updatedAt && (
          <p className="updated-at">최근 업데이트: {formatDateTime(meta.updatedAt)}</p>
        )}
      </section>

      <section className="lookup-grid" aria-labelledby="lookup-heading">
        <div className="panel panel--lookup">
          <div className="panel-header">
            <p className="eyebrow">INDIVIDUAL GRADE LOOKUP</p>
            <h2 id="lookup-heading">개인 성적 조회</h2>
          </div>

          <form className="lookup-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="student-name">이름</label>
              <input
                id="student-name"
                type="text"
                autoComplete="name"
                placeholder="예: 홍길동 또는 Aqilah"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <p className="field-hint">
                한글 이름은 <strong>정자(전체 이름)</strong>로 입력해 주세요. 영문 이름은 전체 이름, 이름, 성 모두 입력 가능합니다.
              </p>
            </div>

            <div className="field">
              <label htmlFor="student-id">학번 (비밀번호)</label>
              <div className="password-wrap">
                <input
                  id="student-id"
                  type={showId ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="current-password"
                  placeholder="학번 9자리 입력"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-vis-btn"
                  onClick={() => setShowId((prev) => !prev)}
                  aria-label={showId ? '학번 숨기기' : '학번 표시'}
                >
                  {showId ? '숨김' : '표시'}
                </button>
              </div>
            </div>

            {error && (
              <div className="error-banner" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-btn"
              disabled={loading || !name.trim() || !studentId.trim()}
            >
              {loading ? '복호화 및 조회 중...' : '내 성적 및 채점 결과 조회'}
            </button>
          </form>

          <div className="security-note">
            <strong>개인정보 보호 안내</strong>
            <span>
              모든 성적 데이터는 학생별 암호화(AES-256-GCM) 상태로 제공되며, 브라우저에서 본인 이름과 학번이 일치할 때만 복호화됩니다.
            </span>
          </div>
        </div>

        <aside className="panel panel--notice">
          <div className="panel-header">
            <p className="eyebrow">ANNOUNCEMENT</p>
            <h2>성적 공지 및 반영 현황</h2>
          </div>
          <p className="notice-text">{meta?.notice}</p>

          <div className="publish-checklist">
            <h3>항목별 채점 반영 현황</h3>
            <ul>
              {[
                { key: 'attendance', label: '출석 (10%)' },
                { key: 'assignments', label: '과제 (20%)' },
                { key: 'projectDeliverable', label: '프로젝트 결과물 (20%)' },
                { key: 'projectPerformance', label: '프로젝트 성과 평가 (20%)' },
                { key: 'finalExam', label: '기말고사 (30%)' },
              ].map((item) => {
                const isDone = Boolean(published[item.key]);
                return (
                  <li key={item.key}>
                    <span>{item.label}</span>
                    <span className={`badge ${isDone ? 'badge--done' : 'badge--pending'}`}>
                      {isDone ? '반영 완료' : '채점 예정'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </section>

      {meta?.criteria && (
        <section className="criteria-section" aria-labelledby="criteria-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">EVALUATION POLICY</p>
              <h2 id="criteria-heading">수업 평가 기준</h2>
            </div>
            <span className="section-caption">1주차 강의안 기준 · 총 100%</span>
          </div>

          <div className="criteria-grid">
            <div className="criteria-card">
              <div className="criteria-card__head">
                <h3>참여 점수</h3>
                <strong>50%</strong>
              </div>
              <ul className="criteria-list">
                {meta.criteria.participation.map((item) => (
                  <li key={item.key}>
                    <div className="criteria-item-top">
                      <strong>{item.label}</strong>
                      <span>{item.weight}%</span>
                    </div>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="criteria-card">
              <div className="criteria-card__head">
                <h3>수행 점수</h3>
                <strong>50%</strong>
              </div>
              <ul className="criteria-list">
                {meta.criteria.performance.map((item) => (
                  <li key={item.key}>
                    <div className="criteria-item-top">
                      <strong>{item.label}</strong>
                      <span>{item.weight}%</span>
                    </div>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="policy-strip">
            <div>
              <span className="policy-label">평가 분할</span>
              <p>{meta.criteria.groups.join(' / ')}</p>
            </div>
            <div>
              <span className="policy-label">상대평가 비율</span>
              <p>
                {meta.criteria.ratios.map((r) => `${r.grade} ${r.ratio}`).join(' · ')}
              </p>
            </div>
            <div>
              <span className="policy-label">산정 원칙</span>
              <p>{meta.criteria.note}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
