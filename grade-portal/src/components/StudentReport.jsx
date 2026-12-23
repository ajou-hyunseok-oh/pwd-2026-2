function formatScore(score, maxScore) {
  if (typeof score !== 'number') return `미반영 / ${maxScore}`;
  return `${score.toFixed(1)} / ${maxScore}`;
}

function getPercent(score, maxScore) {
  if (typeof score !== 'number' || !maxScore) return 0;
  return Math.max(0, Math.min(100, (score / maxScore) * 100));
}

function CategoryHeader({ badge, title, score, maxScore, status }) {
  const isGraded = status === 'graded' && typeof score === 'number';
  return (
    <div className="cat-head">
      <div className="cat-head__left">
        <span className="cat-tag">{badge}</span>
        <h3>{title}</h3>
      </div>
      <div className="cat-head__right">
        <span className={`badge ${isGraded ? 'badge--done' : 'badge--pending'}`}>
          {isGraded ? '채점 반영' : '채점 예정'}
        </span>
        <strong className="cat-score">{formatScore(score, maxScore)}</strong>
      </div>
    </div>
  );
}

function RubricTable({ rubric }) {
  if (!rubric || rubric.length === 0) return null;
  return (
    <div className="table-wrap">
      <table className="detail-table">
        <thead>
          <tr>
            <th>평가 항목</th>
            <th>배점</th>
            <th>득점</th>
            <th>채점 근거 / 코멘트</th>
          </tr>
        </thead>
        <tbody>
          {rubric.map((row, idx) => (
            <tr key={idx}>
              <td><strong>{row.criterion}</strong></td>
              <td>{row.maxScore}</td>
              <td><strong>{typeof row.score === 'number' ? row.score.toFixed(1) : '-'}</strong></td>
              <td>{row.comment || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentReport({ record, meta, onLogout }) {
  const { student, summary, categories } = record;
  const { attendance, assignments, projectDeliverable, projectPerformance, finalExam } = categories;

  return (
    <div className="report-layout">
      <div className="report-toolbar no-print">
        <button type="button" className="ghost-btn" onClick={onLogout}>
          ← 성적 공지 메인으로
        </button>
        <div className="toolbar-actions">
          <button type="button" className="ghost-btn" onClick={() => window.print()}>
            인쇄 / PDF 저장
          </button>
          <button type="button" className="ghost-btn ghost-btn--danger" onClick={onLogout}>
            로그아웃
          </button>
        </div>
      </div>

      <section className="student-hero">
        <div className="student-hero__identity">
          <p className="eyebrow">
            {meta?.semester || '2026학년도 2학기'} · {meta?.courseTitle || '실전 웹서비스 개발'}
          </p>
          <h1>{student.name}</h1>
          <dl className="identity-meta">
            <div>
              <dt>학번</dt>
              <dd>{student.studentId}</dd>
            </div>
            <div>
              <dt>소속</dt>
              <dd>
                {student.department} ({student.year})
              </dd>
            </div>
            <div>
              <dt>평가 구분</dt>
              <dd>{student.evaluationGroup}</dd>
            </div>
            {projectDeliverable.projectTitle && (
              <div>
                <dt>프로젝트</dt>
                <dd>{projectDeliverable.projectTitle}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="grade-stamp">
          <span className="grade-stamp__label">
            {summary.isFinalized ? '최종 등급' : '현재 상태'}
          </span>
          <strong className="grade-stamp__value">
            {summary.letterGrade || '집계 중'}
          </strong>
          {summary.rankInGroup && summary.groupSize ? (
            <span className="grade-stamp__sub">
              {student.evaluationGroup} 내 {summary.rankInGroup} / {summary.groupSize}위
            </span>
          ) : (
            <span className="grade-stamp__sub">
              반영 항목 {summary.currentMax}점 중 {summary.currentTotal.toFixed(1)}점
            </span>
          )}
        </div>
      </section>

      <section className="kpi-grid" aria-label="성적 요약">
        <article className="kpi-card kpi-card--accent">
          <span className="kpi-label">현재 누적 총점</span>
          <strong className="kpi-value">
            {summary.currentTotal.toFixed(1)}
            <small> / {summary.isFinalized ? summary.totalMax : summary.currentMax}점</small>
          </strong>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${getPercent(summary.currentTotal, summary.isFinalized ? summary.totalMax : summary.currentMax)}%` }}
            />
          </div>
          <span className="kpi-sub">
            전체 배점 {summary.totalMax}점 중 {summary.currentMax}점 채점 반영됨
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">참여 점수 (배점 50%)</span>
          <strong className="kpi-value">
            {summary.participationTotal.toFixed(1)}
            <small> / {summary.participationGradedMax || 50}점</small>
          </strong>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${getPercent(summary.participationTotal, summary.participationGradedMax || 50)}%` }}
            />
          </div>
          <span className="kpi-sub">출석 10 · 과제 20 · 프로젝트 결과물 20</span>
        </article>

        <article className="kpi-card">
          <span className="kpi-label">수행 점수 (배점 50%)</span>
          <strong className="kpi-value">
            {summary.performanceGradedMax > 0 ? summary.performanceTotal.toFixed(1) : '-'}
            <small> / {summary.performanceGradedMax || 50}점</small>
          </strong>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${getPercent(summary.performanceTotal, summary.performanceGradedMax || 50)}%` }}
            />
          </div>
          <span className="kpi-sub">기말고사 30 · 프로젝트 성과 평가 20</span>
        </article>
      </section>

      {summary.overallComment && (
        <section className="overall-comment">
          <h2>교수자 종합 피드백</h2>
          <p>{summary.overallComment}</p>
        </section>
      )}

      <section className="categories-stack" aria-label="항목별 세부 평가 내역">
        {/* 1. 출석 */}
        <article className="cat-card">
          <CategoryHeader
            badge="참여 1 · 10%"
            title="출석"
            score={attendance.score}
            maxScore={attendance.maxScore}
            status={attendance.status}
          />
          <div className="cat-body">
            <div className="att-summary-row">
              <span>정상 수업 <strong>{attendance.totalSessions}회</strong></span>
              <span>출석 <strong>{attendance.present}회</strong></span>
              <span>지각 <strong>{attendance.tardy}회</strong></span>
              <span>결석 <strong>{attendance.absent}회</strong></span>
              <span>총 감점 <strong>-{attendance.deduction.toFixed(1)}점</strong></span>
            </div>
            <p className="rule-note">{attendance.ruleSummary}</p>

            <div className="session-grid" role="list" aria-label="주차별 출결 기록">
              {attendance.sessions.map((s) => (
                <div key={s.date} className={`session-chip is-${s.status}`} role="listitem">
                  <span className="session-date">{s.date}</span>
                  <strong className="session-label">{s.label}</strong>
                  {s.deduction !== 0 && (
                    <span className="session-ded">{s.deduction.toFixed(1)}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* 2. 과제 */}
        <article className="cat-card">
          <CategoryHeader
            badge="참여 2 · 20%"
            title="과제"
            score={assignments.score}
            maxScore={assignments.maxScore}
            status={assignments.status}
          />
          <div className="cat-body">
            {assignments.items && assignments.items.length > 0 ? (
              <div className="table-wrap">
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>과제명</th>
                      <th>제출 상태</th>
                      <th>점수</th>
                      <th>피드백</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.items.map((item, idx) => (
                      <tr key={idx}>
                        <td><strong>{item.title}</strong></td>
                        <td>{item.status || '-'}</td>
                        <td>{typeof item.score === 'number' ? `${item.score} / ${item.maxScore}` : '-'}</td>
                        <td>{item.comment || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-state">과제 채점 데이터가 아직 반영되지 않았습니다.</p>
            )}
            {assignments.feedback && <p className="feedback-box">{assignments.feedback}</p>}
          </div>
        </article>

        {/* 3. 프로젝트 결과물 */}
        <article className="cat-card">
          <CategoryHeader
            badge="참여 3 · 20%"
            title="프로젝트 결과물"
            score={projectDeliverable.score}
            maxScore={projectDeliverable.maxScore}
            status={projectDeliverable.status}
          />
          <div className="cat-body">
            {projectDeliverable.projectTitle && (
              <div className="project-meta-banner">
                <span>등록 프로젝트</span>
                <strong>{projectDeliverable.projectTitle}</strong>
                {projectDeliverable.planningStatus && (
                  <span className="badge badge--neutral">{projectDeliverable.planningStatus}</span>
                )}
              </div>
            )}
            {projectDeliverable.items && projectDeliverable.items.length > 0 ? (
              <RubricTable rubric={projectDeliverable.items} />
            ) : (
              <p className="empty-state">프로젝트 결과물 세부 채점 내역이 아직 반영되지 않았습니다.</p>
            )}
            {projectDeliverable.feedback && <p className="feedback-box">{projectDeliverable.feedback}</p>}
          </div>
        </article>

        {/* 4. 프로젝트 성과 평가 */}
        <article className="cat-card">
          <CategoryHeader
            badge="수행 1 · 20%"
            title="프로젝트 성과 평가"
            score={projectPerformance.score}
            maxScore={projectPerformance.maxScore}
            status={projectPerformance.status}
          />
          <div className="cat-body">
            {projectPerformance.rubric && projectPerformance.rubric.length > 0 ? (
              <RubricTable rubric={projectPerformance.rubric} />
            ) : (
              <p className="empty-state">프로젝트 성과 평가 내역이 아직 반영되지 않았습니다.</p>
            )}
            {projectPerformance.feedback && <p className="feedback-box">{projectPerformance.feedback}</p>}
          </div>
        </article>

        {/* 5. 기말고사 */}
        <article className="cat-card">
          <CategoryHeader
            badge="수행 2 · 30%"
            title="기말고사 (프로젝트 최종보고서)"
            score={finalExam.score}
            maxScore={finalExam.maxScore}
            status={finalExam.status}
          />
          <div className="cat-body">
            {finalExam.session && (
              <p className="rule-note">응시 회차: <strong>{finalExam.session}</strong></p>
            )}
            {finalExam.rubric && finalExam.rubric.length > 0 ? (
              <RubricTable rubric={finalExam.rubric} />
            ) : (
              <p className="empty-state">기말고사 채점 결과가 아직 반영되지 않았습니다.</p>
            )}
            {finalExam.feedback && <p className="feedback-box">{finalExam.feedback}</p>}
          </div>
        </article>
      </section>
    </div>
  );
}
