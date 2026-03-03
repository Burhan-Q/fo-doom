import React, { useCallback } from "react";

export function DoomPanel() {
  const handleClick = useCallback((e: React.MouseEvent) => {
    const iframe = e.currentTarget.querySelector("iframe");
    if (iframe) iframe.focus();
  }, []);

  return (
    <div
      onClick={handleClick}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#000",
      }}
    >
      <iframe
        src="/plugins/doom/dwasm/index.html"
        allow="autoplay; pointer-lock; fullscreen"
        style={{
          width: "100%",
          flex: 1,
          border: "none",
          outline: "none",
        }}
      />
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
        <span style={{ marginLeft: "auto", color: "#555" }}>
          Click game area to capture keyboard &amp; mouse
        </span>
      </div>
    </div>
  );
}
