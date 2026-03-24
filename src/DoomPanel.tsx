import React, { useCallback, useEffect, useRef, useState } from "react";

// -- Plugin base URL (captured at module scope during script loading) --

const _scriptSrc = (document.currentScript as HTMLScriptElement | null)?.src ?? "";

const PLUGIN_BASE = (() => {
  if (_scriptSrc) {
    try {
      // Bundle loaded from e.g. /plugins/@Org/my-plugin/dist/index.umd.js
      // Strip /dist/<filename> to get the plugin root path
      return new URL(_scriptSrc).pathname.replace(/\/dist\/.*$/, "");
    } catch {}
  }
  return "";
})();

// -- IndexedDB helpers --

const DB_NAME = "dwasm-wad-cache";
const STORE_NAME = "wads";
const WAD_KEY = "current-wad";

interface CachedWad {
  name: string;
  data: ArrayBuffer;
  timestamp: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getCachedWad(): Promise<CachedWad | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(WAD_KEY);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function setCachedWad(name: string, data: ArrayBuffer): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(
      { name, data, timestamp: Date.now() } as CachedWad,
      WAD_KEY
    );
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearCachedWad(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(WAD_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// -- WAD validation --

function validateWad(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const magic = new TextDecoder().decode(new Uint8Array(buffer, 0, 4));
  return magic === "IWAD" || magic === "PWAD";
}

// -- Main component --

type PanelState = "select-wad" | "loading" | "playing";

export function DoomPanel() {
  const [state, setState] = useState<PanelState>("select-wad");
  const [error, setError] = useState<string | null>(null);
  const [hasCached, setHasCached] = useState(false);
  const [wadName, setWadName] = useState<string>("");
  const wadBuffer = useRef<ArrayBuffer | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Check for cached WAD on mount
  useEffect(() => {
    getCachedWad().then((cached) => {
      if (cached) {
        setHasCached(true);
        setWadName(cached.name);
        wadBuffer.current = cached.data;
        setState("loading");
      }
    }).catch(() => {});
  }, []);

  // Listen for postMessage from iframe
  useEffect(() => {
    if (state !== "loading") return;

    const timeout = setTimeout(() => {
      clearCachedWad().catch(() => {});
      setHasCached(false);
      wadBuffer.current = null;
      setWadName("");
      setError("Engine failed to start — check browser console for details");
      setState("select-wad");
    }, 30_000);

    const handler = (event: MessageEvent) => {
      if (!event.data || typeof event.data.type !== "string") return;

      if (event.data.type === "dwasm-ready" && wadBuffer.current) {
        const data = wadBuffer.current.slice(0); // clone for transfer
        iframeRef.current?.contentWindow?.postMessage(
          { type: "load-wad", data, name: wadName },
          "*",
          [data]
        );
      } else if (event.data.type === "dwasm-started") {
        clearTimeout(timeout);
        setState("playing");
      } else if (event.data.type === "dwasm-error") {
        clearTimeout(timeout);
        setError(event.data.message || "Unknown engine error");
        setState("select-wad");
      }
    };

    window.addEventListener("message", handler);
    return () => {
      window.removeEventListener("message", handler);
      clearTimeout(timeout);
    };
  }, [state, wadName]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".wad")) {
      setError("Please select a .wad file");
      return;
    }

    setError(null);

    const buffer = await file.arrayBuffer();
    if (!validateWad(buffer)) {
      setError("Invalid WAD file (missing IWAD/PWAD header)");
      return;
    }

    try {
      await setCachedWad(file.name, buffer);
      setHasCached(true);
    } catch {
      // Cache failure is non-fatal
    }

    setWadName(file.name);
    wadBuffer.current = buffer;
    setState("loading");
  }, []);

  const handleClearCache = useCallback(async () => {
    try {
      await clearCachedWad();
    } catch {
      // IndexedDB failure is non-fatal; proceed with clearing local state
    }
    setHasCached(false);
    wadBuffer.current = null;
    setWadName("");
    setState("select-wad");
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    const iframe = e.currentTarget.querySelector("iframe");
    if (iframe) iframe.focus();
  }, []);

  const showIframe = state === "loading" || state === "playing";

  return (
    <div
      onClick={state === "playing" ? handleClick : undefined}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#000",
      }}
    >
      {/* Select WAD screen */}
      {state === "select-wad" && (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            padding: 40,
          }}
        >
          <div
            style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 48,
              fontWeight: "bold",
              color: "#c00",
              letterSpacing: 8,
              textShadow: "0 0 20px rgba(200,0,0,0.5)",
            }}
          >
            DOOM
          </div>
          <div style={{ color: "#888", fontSize: 14, textAlign: "center", maxWidth: 400 }}>
            Select a WAD file to play. Supports DOOM1.WAD (shareware),
            DOOM.WAD, DOOM2.WAD, FreeDoom, and other compatible IWADs.
          </div>

          <label
            style={{
              marginTop: 12,
              padding: "12px 32px",
              backgroundColor: "#8b0000",
              color: "#fff",
              fontFamily: "'Courier New', monospace",
              fontSize: 16,
              fontWeight: "bold",
              border: "2px solid #c00",
              borderRadius: 4,
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#a00")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#8b0000")}
          >
            SELECT WAD FILE
            <input
              type="file"
              accept=".wad"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />
          </label>

          {error && (
            <div style={{ color: "#f44", fontSize: 13, marginTop: 4 }}>
              {error}
            </div>
          )}

          {hasCached && (
            <button
              onClick={handleClearCache}
              style={{
                marginTop: 8,
                background: "none",
                border: "none",
                color: "#666",
                fontSize: 12,
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Clear cached WAD ({wadName})
            </button>
          )}
        </div>
      )}

      {/* Iframe + loading overlay — single iframe persists across loading→playing */}
      {showIframe && (
        <div style={{ flex: 1, position: "relative" }}>
          <iframe
            ref={iframeRef}
            src={`${PLUGIN_BASE}/dwasm/index.html`}
            allow="autoplay; pointer-lock; fullscreen"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              outline: "none",
            }}
          />
          {state === "loading" && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0,0,0,0.85)",
                color: "#c00",
                fontFamily: "'Courier New', monospace",
                fontSize: 18,
                gap: 12,
              }}
            >
              <div>Loading {wadName}...</div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  border: "4px solid #333",
                  borderTopColor: "#c00",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
              <button
                onClick={handleClearCache}
                style={{
                  marginTop: 8,
                  background: "none",
                  border: "none",
                  color: "#888",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: "'Courier New', monospace",
                  textDecoration: "underline",
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Controls bar */}
      <div
        style={{
          padding: "4px 12px",
          backgroundColor: "#1a1a1a",
          color: "#888",
          fontFamily: "monospace",
          fontSize: 11,
          display: "flex",
          gap: 16,
          flexWrap: "wrap",
          borderTop: "1px solid #333",
        }}
      >
        <span><b style={{ color: "#aaa" }}>Move:</b> Arrows</span>
        <span><b style={{ color: "#aaa" }}>Strafe:</b> Alt+Arrows</span>
        <span><b style={{ color: "#aaa" }}>Fire:</b> Ctrl</span>
        <span><b style={{ color: "#aaa" }}>Use/Open:</b> Space</span>
        <span><b style={{ color: "#aaa" }}>Run:</b> Shift</span>
        <span><b style={{ color: "#aaa" }}>Weapons:</b> 1-7</span>
        <span><b style={{ color: "#aaa" }}>Map:</b> Tab</span>
        <span><b style={{ color: "#aaa" }}>Menu:</b> Esc</span>
        {state === "playing" && (
          <>
            <span style={{ marginLeft: "auto", color: "#555" }}>
              Click game area to capture keyboard &amp; mouse
            </span>
            <button
              onClick={handleClearCache}
              style={{
                background: "none",
                border: "none",
                color: "#555",
                fontSize: 11,
                cursor: "pointer",
                fontFamily: "monospace",
                textDecoration: "underline",
                padding: "0 0 0 8px",
              }}
            >
              Clear WAD
            </button>
          </>
        )}
      </div>
    </div>
  );
}
