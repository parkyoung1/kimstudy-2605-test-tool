import { useState, useCallback } from "react";
import { callProxy, UnauthenticatedError } from "../../shared/api/client";
import { useAuth } from "../../shared/auth/AuthProvider";
import { useEnv } from "../../shared/config/EnvContext";

export function AlarmSettingTab() {
  const [nickname, setNickname] = useState("");
  const [busy, setBusy]         = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [messages, setMessages] = useState<string[]>([]);

  const { logout } = useAuth();
  const { env }    = useEnv();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!nickname.trim()) { setError("닉네임을 입력해주세요."); return; }

      setBusy(true);
      setError(null);
      setMessages([]);
      try {
        const r = await callProxy("/admin/testr/set/alarm/setting", { nickname: nickname.trim() }, { env });

        if (!r.body.trim()) { setError(`빈 응답 (${r.status})`); return; }
        const json = JSON.parse(r.body) as { isSuccess: boolean; systemMessage: string | null };
        if (r.ok && json.isSuccess) {
          setMessages((json.systemMessage ?? "완료").split(" / ").map((s) => s.trim()).filter(Boolean));
        } else {
          setError(json.systemMessage ?? `실패 (${r.status})`);
        }
      } catch (e) {
        if (e instanceof UnauthenticatedError) { await logout(); return; }
        setError(`오류: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        setBusy(false);
      }
    },
    [nickname, env, logout],
  );

  return (
    <div>
      <p className="page-title">알림 설정 초기화</p>
      <p className="page-subtitle">새로운 과외 제안 알림 설정을 채팅 알림 설정에 맞춰 초기화합니다.</p>

      <form className="section" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <p className="section-title">알림 설정</p>

        <div className="field">
          <label htmlFor="alarm_nickname">
            nickname <span className="required">*</span>
          </label>
          <input
            id="alarm_nickname"
            type="text"
            placeholder="닉네임 입력"
            autoComplete="off"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-send" disabled={busy}>
          {busy ? "처리 중..." : "실행"}
        </button>

        {error && (
          <div className="result-box result-error" role="status" aria-live="polite">{error}</div>
        )}

        {messages.length > 0 && (
          <div className="result-box result-ok" role="status" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <span style={{ fontSize: 13, color: "#276749", flexShrink: 0 }}>✓</span>
                <span style={{ fontSize: 13 }}>{msg}</span>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
