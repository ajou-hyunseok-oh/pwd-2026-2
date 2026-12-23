import { useEffect, useRef, useState } from 'react';

export default function AnnouncementHome({ meta, onLookup, loading, error, onClearError }) {
  const [step, setStep] = useState('name'); // 'name' | 'studentId'
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showId, setShowId] = useState(false);

  const nameInputRef = useRef(null);
  const idInputRef = useRef(null);

  useEffect(() => {
    if (step === 'name') {
      nameInputRef.current?.focus();
    } else {
      idInputRef.current?.focus();
    }
  }, [step]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onClearError?.();
    setStep('studentId');
  };

  const handleIdSubmit = (e) => {
    e.preventDefault();
    if (!studentId.trim() || loading) return;
    onLookup(name.trim(), studentId.trim());
  };

  const handleBackToName = () => {
    onClearError?.();
    setStudentId('');
    setShowId(false);
    setStep('name');
  };

  return (
    <section className="minimal-home" aria-label="성적 조회">
      <div className="minimal-box">
        <p className="minimal-eyebrow">
          {meta?.semester || '2026학년도 2학기'} · {meta?.courseTitle || '실전 웹서비스 개발'}
        </p>
        <h1 className="minimal-title">성적 조회</h1>

        {step === 'name' ? (
          <form className="minimal-form" onSubmit={handleNameSubmit} noValidate>
            <div className="minimal-input-row">
              <input
                ref={nameInputRef}
                id="student-name"
                type="text"
                autoComplete="name"
                placeholder="이름을 입력하세요"
                aria-label="이름"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <button
                type="submit"
                className="minimal-submit-btn"
                disabled={!name.trim()}
              >
                다음
              </button>
            </div>
          </form>
        ) : (
          <form className="minimal-form" onSubmit={handleIdSubmit} noValidate>
            <p className="minimal-step-label">
              <strong>{name.trim()}</strong> · 학번을 입력하세요
            </p>
            <div className="minimal-input-row">
              <input
                ref={idInputRef}
                id="student-id"
                type={showId ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="current-password"
                placeholder="학번 9자리 입력"
                aria-label="학번"
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  if (error) onClearError?.();
                }}
                required
              />
              <button
                type="button"
                className="minimal-vis-btn"
                onClick={() => setShowId((prev) => !prev)}
                aria-label={showId ? '학번 숨기기' : '학번 표시'}
              >
                {showId ? '숨김' : '표시'}
              </button>
              <button
                type="submit"
                className="minimal-submit-btn"
                disabled={loading || !studentId.trim()}
              >
                {loading ? '조회 중...' : '확인'}
              </button>
            </div>

            {error && (
              <div className="error-banner minimal-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="button"
              className="minimal-back-btn"
              onClick={handleBackToName}
            >
              ← 이름 다시 입력
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
