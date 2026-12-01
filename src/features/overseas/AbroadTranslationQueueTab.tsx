import { useState, useCallback } from "react";
import { callProxyPost, UnauthenticatedError } from "../../shared/api/client";
import { useAuth } from "../../shared/auth/AuthProvider";
import { useEnv } from "../../shared/config/EnvContext";
import { ResultBox, type ResultState } from "../../shared/ui/ResultBox";

export function AbroadTranslationQueueTab() {
  const [busy, setBusy]     = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  const { logout } = useAuth();
  const { env }    = useEnv();

  const handleRun = useCallback(async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await callProxyPost("/admin/test/abroad/translation-queue/run", {}, { env });

      if (!r.body.trim()) { setResult({ ok: false, message: `빈 응답 (${r.status})` }); return; }
      const json = JSON.parse(r.body) as { isSuccess: boolean; systemMessage: string | null };
      if (r.ok && json.isSuccess) {
        setResult({ ok: true, message: json.systemMessage ?? "워커 실행 완료" });
      } else {
        setResult({ ok: false, message: json.systemMessage ?? `실패 (${r.status})` });
      }
    } catch (e) {
      if (e instanceof UnauthenticatedError) { await logout(); return; }
      setResult({ ok: false, message: `오류: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy(false);
    }
  }, [env, logout]);

  return (
    <div>
      <p className="page-title">번역 워커 실행</p>
      <p className="page-subtitle">번역 큐에 쌓인 작업을 즉시 처리합니다.</p>

      <div className="section">
        <p className="section-title">워커 실행</p>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: "#718096" }}>
          별도 입력값 없이 실행합니다. 큐에 작업이 없으면 아무 처리도 하지 않습니다.
        </p>
        <button
          type="button"
          className="btn btn-send"
          disabled={busy}
          onClick={() => void handleRun()}
        >
          {busy ? "실행 중..." : "워커 실행"}
        </button>
        <ResultBox result={result} />
      </div>
    </div>
  );
}
