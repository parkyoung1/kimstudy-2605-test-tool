import { useState, useCallback } from "react";
import { UnauthenticatedError } from "../../shared/api/client";
import { useAuth } from "../../shared/auth/AuthProvider";
import { useEnv } from "../../shared/config/EnvContext";
import { ResultBox, type ResultState } from "../../shared/ui/ResultBox";

export function AbroadTranslationQueueTab() {
  const [limit, setLimit]   = useState("");
  const [busy, setBusy]     = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);

  const { logout } = useAuth();
  const { env }    = useEnv();

  const handleRun = useCallback(async () => {
    setBusy(true);
    setResult(null);
    try {
      const trimmed = limit.trim();
      const baseParams: Record<string, string> = {
        _p: "/admin/test/abroad/translation-queue/run",
      };
      if (env) baseParams._env = env;
      if (trimmed) baseParams.limit = trimmed;
      const search = new URLSearchParams(baseParams);
      const res = await fetch(`/api/proxy?${search.toString()}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json, */*", "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.status === 401) { await logout(); return; }
      const text = await res.text();
      const r = { ok: res.ok, status: res.status, body: text };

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
  }, [limit, env, logout]);

  return (
    <div>
      <p className="page-title">번역 워커 실행</p>
      <p className="page-subtitle">번역 큐에 쌓인 작업을 즉시 처리합니다.</p>

      <div className="section">
        <p className="section-title">워커 실행</p>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: "#718096" }}>
          처리 갯수를 비워두면 기본값(100개)으로 실행됩니다.
        </p>
        <div className="field">
          <label htmlFor="tq_limit">처리 갯수 (선택)</label>
          <input
            id="tq_limit"
            type="number"
            min={1}
            placeholder="미입력 시 기본값 100"
            autoComplete="off"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
          />
        </div>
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
