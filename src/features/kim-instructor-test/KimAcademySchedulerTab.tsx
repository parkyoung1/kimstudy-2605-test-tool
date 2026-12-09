import { useState, useCallback } from 'react';
import { callProxy, UnauthenticatedError } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { useEnv } from '../../shared/config/EnvContext';
import { useToast } from '../../shared/ui/Toast';
import { ResultBox, type ResultState } from '../../shared/ui/ResultBox';

export function KimAcademySchedulerTab() {
  const [busy, setBusy]     = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  const { logout }          = useAuth();
  const { env }             = useEnv();
  const { show: showToast } = useToast();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setBusy(true);
      setResult(null);
      try {
        const r = await callProxy('/admin/test/send/kimacademy/scheduler', {}, { env });
        const json = JSON.parse(r.body) as { isSuccess: boolean; systemMessage: string | null };
        if (r.ok && json.isSuccess) {
          showToast('발송 완료');
          setResult({ ok: true, message: json.systemMessage ?? '발송 완료' });
        } else {
          setResult({ ok: false, message: json.systemMessage ?? `실패 (${r.status})` });
        }
      } catch (e) {
        if (e instanceof UnauthenticatedError) { await logout(); return; }
        setResult({ ok: false, message: `오류: ${e instanceof Error ? e.message : String(e)}` });
      } finally {
        setBusy(false);
      }
    },
    [env, logout, showToast],
  );

  return (
    <div>
      <p className="page-title">스케줄러(테스트) 발송</p>
      <p className="page-subtitle">
        마감 하루 전 채용공고 알림 스케줄러를 테스트용으로 수동 실행합니다.
      </p>

      <div className="section" style={{ marginBottom: 16 }}>
        <p className="section-title">📋 발송 조건</p>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[
            '카카오 알림 설정이 꺼져있지 않음',
            '김강사 계정이 탈퇴 상태가 아님',
            '채용공고에 마감일이 설정되어 있고, 마감일이 내일로 설정되어 있음',
            '채용공고가 삭제되지 않았음',
          ].map((cond, i) => (
            <li key={i} style={{ fontSize: 13, color: '#2d3748' }}>{cond}</li>
          ))}
        </ul>
        <div style={{
          marginTop: 12, padding: '10px 14px',
          background: '#fffbeb', border: '1px solid #f6e05e', borderRadius: 8,
          fontSize: 12, color: '#744210',
        }}>
          ⚠️ 발송 버튼을 누르면 위 조건을 충족하는 채용공고 중 <strong>manager_phone이 "01053095304"인 학원</strong>에 대해서만 발송됩니다.
        </div>
      </div>

      <form className="section" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <p className="section-title">📤 스케줄러 수동 실행</p>

        <button type="submit" className="btn btn-send" disabled={busy}>
          {busy ? '발송 중...' : '발송'}
        </button>

        <ResultBox result={result} />
      </form>
    </div>
  );
}
