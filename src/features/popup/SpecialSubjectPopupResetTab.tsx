import { useState, useCallback } from 'react';
import { callProxy, UnauthenticatedError } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { useEnv } from '../../shared/config/EnvContext';
import { useToast } from '../../shared/ui/Toast';
import { ResultBox, type ResultState } from '../../shared/ui/ResultBox';

export function SpecialSubjectPopupResetTab() {
  const [nickname, setNickname] = useState('');
  const [busy, setBusy]         = useState(false);
  const [result, setResult]     = useState<ResultState | null>(null);

  const { logout }          = useAuth();
  const { env }             = useEnv();
  const { show: showToast } = useToast();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!nickname.trim()) { setResult({ ok: false, message: 'nickname을 입력해주세요.' }); return; }

      setBusy(true);
      setResult(null);
      try {
        const r = await callProxy('/admin/test/reset/specialSubject/popup', { nickname: nickname.trim() }, { env });
        const json = JSON.parse(r.body) as { isSuccess: boolean; systemMessage: string | null };
        if (r.ok && json.isSuccess) {
          showToast('완료');
          setResult({ ok: true, message: json.systemMessage ?? '초기화 완료' });
          setNickname('');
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
    [nickname, env, logout, showToast],
  );

  return (
    <div>
      <p className="page-title">2022 전문과목 재선택 팝업 초기화</p>
      <p className="page-subtitle">
        전문과목 재선택 팝업 노출 여부를 결정하는 로그를 삭제합니다.
        초기화 후 해당 유저에게 팝업이 다시 노출됩니다.
      </p>

      <form className="section" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <p className="section-title">🔄 전문과목 재선택 팝업 로그 초기화</p>

        <div className="field">
          <label htmlFor="ssp_nick">
            nickname <span className="required">*</span>
          </label>
          <input
            id="ssp_nick"
            type="text"
            placeholder="닉네임 입력"
            autoComplete="off"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-reset" disabled={busy}>
          {busy ? '처리 중...' : '초기화'}
        </button>

        <ResultBox result={result} />
      </form>
    </div>
  );
}
