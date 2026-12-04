import { useState, useCallback } from 'react';
import { callProxy, UnauthenticatedError } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { useEnv } from '../../shared/config/EnvContext';
import { useToast } from '../../shared/ui/Toast';
import { ResultBox, type ResultState } from '../../shared/ui/ResultBox';

interface SetResponse {
  isSuccess: boolean;
  systemMessage: string | null;
  isShowSpecialSubject2022Popup: boolean;
  targetSubjects: string[];
  addedCount: number;
  removedLogCount: number;
  converted?: boolean;
}

export function SpecialSubjectPopupResetTab() {
  // ── 초기화 폼 상태 ──
  const [resetNickname, setResetNickname] = useState('');
  const [resetBusy, setResetBusy]         = useState(false);
  const [resetResult, setResetResult]     = useState<ResultState | null>(null);

  // ── 세팅 폼 상태 ──
  const [setNickname, setSetNickname]     = useState('');
  const [convert, setConvert]             = useState(false);
  const [setBusy, setSetBusy]             = useState(false);
  const [setResult, setSetResult]         = useState<ResultState | null>(null);
  const [setData, setSetData]             = useState<SetResponse | null>(null);

  const { logout }          = useAuth();
  const { env }             = useEnv();
  const { show: showToast } = useToast();

  // ── 초기화 제출 ──
  const handleReset = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!resetNickname.trim()) { setResetResult({ ok: false, message: 'nickname을 입력해주세요.' }); return; }

      setResetBusy(true);
      setResetResult(null);
      try {
        const r = await callProxy('/admin/test/reset/specialSubject/popup', { nickname: resetNickname.trim() }, { env });
        const json = JSON.parse(r.body) as { isSuccess: boolean; systemMessage: string | null };
        if (r.ok && json.isSuccess) {
          showToast('완료');
          setResetResult({ ok: true, message: json.systemMessage ?? '초기화 완료' });
          setResetNickname('');
        } else {
          setResetResult({ ok: false, message: json.systemMessage ?? `실패 (${r.status})` });
        }
      } catch (e) {
        if (e instanceof UnauthenticatedError) { await logout(); return; }
        setResetResult({ ok: false, message: `오류: ${e instanceof Error ? e.message : String(e)}` });
      } finally {
        setResetBusy(false);
      }
    },
    [resetNickname, env, logout, showToast],
  );

  // ── 세팅 제출 ──
  const handleSet = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!setNickname.trim()) { setSetResult({ ok: false, message: 'nickname을 입력해주세요.' }); return; }

      setSetBusy(true);
      setSetResult(null);
      setSetData(null);
      try {
        const params: Record<string, string> = { nickname: setNickname.trim() };
        if (convert) params.convert = 'true';
        const r = await callProxy('/admin/test/set/specialSubject/popup', params, { env });
        const json = JSON.parse(r.body) as SetResponse;
        setSetData(json);
        if (r.ok && json.isSuccess) {
          showToast('완료');
          setSetResult({ ok: true, message: json.systemMessage ?? '세팅 완료' });
          setSetNickname('');
        } else {
          setSetResult({ ok: false, message: json.systemMessage ?? `실패 (${r.status})` });
        }
      } catch (e) {
        if (e instanceof UnauthenticatedError) { await logout(); return; }
        setSetResult({ ok: false, message: `오류: ${e instanceof Error ? e.message : String(e)}` });
      } finally {
        setSetBusy(false);
      }
    },
    [setNickname, env, logout, showToast],
  );

  return (
    <div>
      <p className="page-title">2022 전문과목 재선택 팝업</p>
      <p className="page-subtitle">
        전문과목 재선택 팝업 관련 로그 초기화 및 세팅을 수행합니다.
      </p>

      {/* ── 초기화 ── */}
      <form className="section" onSubmit={(e) => void handleReset(e)} noValidate>
        <p className="section-title">🔄 팝업 초기화</p>

        <div className="field">
          <label htmlFor="ssp_reset_nick">
            nickname <span className="required">*</span>
          </label>
          <input
            id="ssp_reset_nick"
            type="text"
            placeholder="닉네임 입력"
            autoComplete="off"
            value={resetNickname}
            onChange={(e) => setResetNickname(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-reset" disabled={resetBusy}>
          {resetBusy ? '처리 중...' : '초기화'}
        </button>

        <ResultBox result={resetResult} />
      </form>

      {/* ── 세팅 ── */}
      <form className="section" style={{ marginTop: 16 }} onSubmit={(e) => void handleSet(e)} noValidate>
        <p className="section-title">⚙️ 팝업 세팅</p>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#718096' }}>
          사용 예시: 2015개정 교육과정 기준 과목을 전문과목에 추가한 뒤에 <strong>세팅</strong> 버튼을 눌러주세요.
        </p>

        <div className="field">
          <label htmlFor="ssp_set_nick">
            nickname <span className="required">*</span>
          </label>
          <input
            id="ssp_set_nick"
            type="text"
            placeholder="닉네임 입력"
            autoComplete="off"
            value={setNickname}
            onChange={(e) => setSetNickname(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={convert}
              onChange={(e) => setConvert(e.target.checked)}
              style={{ width: 16, height: 16, cursor: 'pointer' }}
            />
            <span style={{ fontSize: 13, fontWeight: 600, color: convert ? '#c05621' : '#4a5568' }}>
              과목 변환 포함 (convert=true)
            </span>
          </label>
          {convert && (
            <p style={{ margin: '6px 0 0 26px', fontSize: 12, color: '#c05621' }}>
              대상 생성 후 선생님 과목을 2022 교육과정으로 변환합니다.
              전문과목 물리 I → 물리학, 수업과목 물리 I → 물리학·역학과 에너지 등.
            </p>
          )}
        </div>

        <button type="submit" className="btn btn-send" disabled={setBusy}>
          {setBusy ? '처리 중...' : '세팅'}
        </button>

        <ResultBox result={setResult} />

        {setData?.isSuccess && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
                background: setData.isShowSpecialSubject2022Popup ? '#f0fff4' : '#fff5f5',
                border: `1px solid ${setData.isShowSpecialSubject2022Popup ? '#9ae6b4' : '#fed7d7'}`,
                color: setData.isShowSpecialSubject2022Popup ? '#276749' : '#c53030',
              }}>
                팝업 노출 {setData.isShowSpecialSubject2022Popup ? '✅ 가능' : '❌ 불가'}
              </span>
              <span style={{ padding: '3px 10px', borderRadius: 12, fontSize: 12, background: '#ebf8ff', border: '1px solid #bee3f8', color: '#2b6cb0' }}>
                추가 {setData.addedCount}건
              </span>
              <span style={{ padding: '3px 10px', borderRadius: 12, fontSize: 12, background: '#faf5ff', border: '1px solid #e9d8fd', color: '#553c9a' }}>
                로그 삭제 {setData.removedLogCount}건
              </span>
              {setData.converted !== undefined && (
                <span style={{
                  padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
                  background: setData.converted ? '#fffff0' : '#f7fafc',
                  border: `1px solid ${setData.converted ? '#f6e05e' : '#e2e8f0'}`,
                  color: setData.converted ? '#744210' : '#718096',
                }}>
                  과목 변환 {setData.converted ? '✅ 완료' : '— 없음'}
                </span>
              )}
            </div>

            {setData.targetSubjects.length > 0 && (
              <div>
                <p style={{ margin: '8px 0 4px', fontSize: 12, fontWeight: 600, color: '#2d3748' }}>팝업 대상 과목</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {setData.targetSubjects.map((s, i) => (
                    <span key={i} style={{
                      padding: '3px 10px', borderRadius: 12, fontSize: 12,
                      background: '#f7fafc', border: '1px solid #e2e8f0', color: '#4a5568',
                    }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
