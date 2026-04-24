"use client";

import React from "react";
import { DesignCanvas, DCSection, DCArtboard } from "@/components/design-lab/design-canvas";
import { LandingA } from "@/components/design-lab/LandingA";
import { LandingB } from "@/components/design-lab/LandingB";
import { DashboardA } from "@/components/design-lab/DashboardA";
import { DashboardB } from "@/components/design-lab/DashboardB";

const TWEAKS_DEFAULT = { accent: "navy" as const, dark: false };

export function DesignLabClient() {
  const [tweaks, setTweaks] = React.useState(TWEAKS_DEFAULT);
  const [panelOpen, setPanelOpen] = React.useState(false);

  React.useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== "object") return;
      if (e.data.type === "__activate_edit_mode") setPanelOpen(true);
      if (e.data.type === "__deactivate_edit_mode") setPanelOpen(false);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const setKey = (k: keyof typeof TWEAKS_DEFAULT, v: string | boolean) => {
    setTweaks((prev) => {
      const next = { ...prev, [k]: v };
      window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [k]: v } }, "*");
      return next;
    });
  };

  const { accent, dark } = tweaks;
  const props = { accent, dark };

  return (
    <>
      <DesignCanvas>
        <DCSection id="landing" title="Landing page" subtitle="Pre-auth · marketing site">
          <DCArtboard id="landing-a" label="A · Editorial — paper + technical" width={1280} height={1600}>
            <LandingA {...props} />
          </DCArtboard>
          <DCArtboard id="landing-b" label="B · Split hero — bolder, navy billboard" width={1320} height={1720}>
            <LandingB {...props} />
          </DCArtboard>
        </DCSection>

        <DCSection id="dashboard" title="Dashboard (post-auth)" subtitle="Monitor AI usage & token cost">
          <DCArtboard id="dash-a" label="A · Project-scoped — single project deep-dive" width={1440} height={1680}>
            <DashboardA {...props} />
          </DCArtboard>
          <DCArtboard id="dash-b" label="B · Org overview — all projects rolled up" width={1440} height={1800}>
            <DashboardB {...props} />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      {panelOpen && (
        <div
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            zIndex: 1000,
            background: "#fff",
            border: "1px solid rgba(0,0,0,0.15)",
            borderRadius: 16,
            boxShadow: "0 20px 40px -10px rgba(0,0,0,0.25)",
            padding: 18,
            width: 280,
            fontFamily: "var(--font-body)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: "-0.01em",
              }}
            >
              Tweaks
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#7F7F7F",
                background: "#F2F2F2",
                padding: "2px 8px",
                borderRadius: 99,
              }}
            >
              4 designs
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontWeight: 600,
                color: "#7F7F7F",
                marginBottom: 8,
              }}
            >
              Accent
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[
                { k: "navy" as const, c: "#17499F", label: "Navy" },
                { k: "yellow" as const, c: "#FDB515", label: "Yellow" },
              ].map((o) => (
                <button
                  key={o.k}
                  type="button"
                  onClick={() => setKey("accent", o.k)}
                  style={{
                    flex: 1,
                    padding: "10px 8px",
                    border: `1.5px solid ${accent === o.k ? o.c : "rgba(0,0,0,0.1)"}`,
                    background: accent === o.k ? `${o.c}14` : "#fff",
                    borderRadius: 10,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    justifyContent: "center",
                    fontFamily: "var(--font-sans)",
                    fontSize: 12,
                    fontWeight: accent === o.k ? 600 : 400,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 4,
                      background: o.c,
                    }}
                  />
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontWeight: 600,
                color: "#7F7F7F",
                marginBottom: 8,
              }}
            >
              Theme
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[
                { k: false, label: "Light" },
                { k: true, label: "Dark" },
              ].map((o) => (
                <button
                  key={String(o.k)}
                  type="button"
                  onClick={() => setKey("dark", o.k)}
                  style={{
                    flex: 1,
                    padding: "10px 8px",
                    border: `1.5px solid ${dark === o.k ? "#17499F" : "rgba(0,0,0,0.1)"}`,
                    background: dark === o.k ? "#17499F14" : "#fff",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    fontSize: 12,
                    fontWeight: dark === o.k ? 600 : 400,
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 11, color: "#7F7F7F", marginTop: 14, lineHeight: 1.5 }}>
            Changes apply live across all 4 artboards.
          </div>
        </div>
      )}
    </>
  );
}
