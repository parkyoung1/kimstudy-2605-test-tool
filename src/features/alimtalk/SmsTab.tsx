import { useState, useCallback } from 'react';
import { callProxyPost, UnauthenticatedError } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { useEnv } from '../../shared/config/EnvContext';
import { useToast } from '../../shared/ui/Toast';
import { ResultBox, type ResultState } from '../../shared/ui/ResultBox';

interface SmsResponse {
  isSuccess: boolean;
  systemMessage: string | null;
  requestedCount?: number;
  phoneNumbers?: string[];
  invalidPhoneNumbers?: string[];
}

export function SmsTab() {
  const [message, setMessage]               = useState('');
  const [title, setTitle]                   = useState('');
  const [phoneNumbersText, setPhoneNumbers] = useState('');
  const [busy, setBusy]                     = useState(false);
  const [result, setResult]                 = useState<ResultState | null>(null);
  const [data, setData]                     = useState<SmsResponse | null>(null);

  const { logout }          = useAuth();
  const { env }             = useEnv();
  const { show: showToast } = useToast();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!message.trim())         { setResult({ ok: false, message: '메시지를 입력해주세요.' }); return; }
      if (!phoneNumbersText.trim()) { setResult({ ok: false, message: '전화번호를 입력해주세요.' }); return; }

      setBusy(true);
      setResult(null);
      setData(null);
      try {
        const body: Record<string, unknown> = {
          message: message.trim(),
          phoneNumbersText: phoneNumbersText.trim(),
        };
        if (title.trim()) body.title = title.trim();

        const r = await callProxyPost('/admin/test/send/sms', body, { env });
        const json = JSON.parse(r.body) as SmsResponse;
        setData(json);
        if (r.ok && json.isSuccess) {
          showToast('발송 완료');
          setResult({ ok: true, message: `${json.requestedCount}건 발송 요청 완료` });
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
    [message, title, phoneNumbersText, env, logout, showToast],
  );

  return (
    <div>
      <p className="page-title">문자 발송</p>
      <p className="page-subtitle">
        테스트용 SMS를 전화번호 목록으로 발송합니다. 최대 100건. 잘못된 번호가 하나라도 있으면 전체 발송되지 않습니다.
      </p>

      <form className="section" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <p className="section-title">📱 문자 발송</p>

        <div className="field">
          <label htmlFor="sms_message">
            메시지 <span className="required">*</span>
          </label>
          <textarea
            id="sms_message"
            placeholder="보낼 내용을 입력하세요"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="field">
          <label htmlFor="sms_title">
            제목 <span style={{ fontSize: 11, color: '#a0aec0', marginLeft: 4 }}>(선택 · LMS 제목)</span>
          </label>
          <input
            id="sms_title"
            type="text"
            placeholder="제목 (없으면 SMS, 있으면 LMS)"
            autoComplete="off"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="sms_phones">
            전화번호 <span className="required">*</span>
          </label>
          <p style={{ margin: '0 0 6px', fontSize: 11, color: '#718096' }}>
            줄바꿈·쉼표·공백으로 구분. dash 자동 제거. 예: 01012345678
          </p>
          <textarea
            id="sms_phones"
            placeholder={"01012345678\n01098765432\n010-1111-2222"}
            rows={5}
            value={phoneNumbersText}
            onChange={(e) => setPhoneNumbers(e.target.value)}
            style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 12 }}
          />
        </div>

        <button type="submit" className="btn btn-send" disabled={busy}>
          {busy ? '발송 중...' : '📤 발송'}
        </button>

        <ResultBox result={result} />
      </form>

      {data?.isSuccess && data.phoneNumbers && data.phoneNumbers.length > 0 && (
        <div className="section" style={{ marginTop: 12 }}>
          <p className="section-title">발송 결과</p>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: '#2d3748' }}>
            총 <strong>{data.requestedCount}</strong>건 발송 요청
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {data.phoneNumbers.map((p, i) => (
              <span key={i} style={{
                padding: '3px 10px', borderRadius: 12, fontSize: 12,
                background: '#f0fff4', border: '1px solid #9ae6b4', color: '#276749',
                fontFamily: 'monospace',
              }}>
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      {data && !data.isSuccess && data.invalidPhoneNumbers && data.invalidPhoneNumbers.length > 0 && (
        <div className="section" style={{ marginTop: 12 }}>
          <p className="section-title" style={{ color: '#c53030' }}>올바르지 않은 번호</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {data.invalidPhoneNumbers.map((p, i) => (
              <span key={i} style={{
                padding: '3px 10px', borderRadius: 12, fontSize: 12,
                background: '#fff5f5', border: '1px solid #fed7d7', color: '#c53030',
                fontFamily: 'monospace',
              }}>
                {p}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
