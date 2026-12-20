"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Sparkles, Wand2, ListTree, AlignLeft, Check } from "lucide-react";

interface AiAssistProps {
  title: string;
  contentHtml: string;
  onApplyTitle?: (s: string) => void;
  onApplyTags?: (t: string[]) => void;
}

type Action = "seo" | "outline" | "summary";

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const asText = (v: any): string => {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v))
    return v.map((x) => (typeof x === "string" ? x : asText(x))).join("\n");
  if (typeof v === "object")
    return Object.values(v)
      .map((x) => asText(x))
      .join("\n");
  return String(v);
};

const AiAssist: React.FC<AiAssistProps> = ({
  title,
  contentHtml,
  onApplyTitle,
  onApplyTags,
}) => {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<any>(null);
  const [resultAction, setResultAction] = useState<Action | null>(null);
  const [applied, setApplied] = useState("");

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/ai")
      .then((res) => {
        if (!cancelled) setEnabled(Boolean(res.data?.enabled));
      })
      .catch(() => {
        if (!cancelled) setEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!enabled) return null;

  const run = async (action: Action) => {
    const content = stripHtml(contentHtml);
    if (!title.trim() && !content) {
      setError("Add a title or some content first.");
      return;
    }
    setBusy(action);
    setError("");
    setApplied("");
    try {
      const res = await axios.post("/api/ai", { action, title, content });
      setResult(res.data);
      setResultAction(action);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401) setError("Please sign in to use AI assist.");
      else if (status === 429)
        setError("You’re going a bit fast. Try again in a minute.");
      else if (status === 503) setError("AI assist isn’t configured yet.");
      else setError(e?.response?.data?.error || "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  const seoTitle: string =
    result?.seoTitle || result?.title || result?.result?.title || "";
  const seoDesc: string =
    result?.metaDescription ||
    result?.description ||
    result?.result?.metaDescription ||
    result?.result?.description ||
    "";
  const tags: string[] = (result?.tags || result?.result?.tags || []).filter(
    (t: any) => typeof t === "string"
  );

  const buttons: { action: Action; label: string; icon: React.ReactNode }[] = [
    { action: "seo", label: "SEO title & tags", icon: <Wand2 size={14} aria-hidden /> },
    { action: "outline", label: "Outline", icon: <ListTree size={14} aria-hidden /> },
    { action: "summary", label: "Summary", icon: <AlignLeft size={14} aria-hidden /> },
  ];

  return (
    <section
      aria-label="AI assist"
      className="mb-4 rounded-xl border bg-accent/60 p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground">
          <Sparkles size={16} aria-hidden /> AI assist
        </span>
        {buttons.map((b) => (
          <button
            key={b.action}
            type="button"
            onClick={() => run(b.action)}
            disabled={busy !== null}
            className="btn btn-secondary btn-sm"
          >
            {busy === b.action ? <span className="spinner" aria-hidden /> : b.icon}
            {b.label}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {error && (
          <p className="mt-2 text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}

        {result && !error && (
          <div className="mt-3 space-y-3 rounded-lg border bg-card p-3 text-sm">
            {resultAction === "seo" && (
              <>
                {seoTitle && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Suggested title
                    </p>
                    <p className="mt-0.5 font-medium">{seoTitle}</p>
                    {onApplyTitle && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm mt-1.5"
                        onClick={() => {
                          onApplyTitle(seoTitle);
                          setApplied("title");
                        }}
                      >
                        {applied === "title" ? <Check size={14} aria-hidden /> : null}
                        {applied === "title" ? "Applied" : "Use as title"}
                      </button>
                    )}
                  </div>
                )}
                {seoDesc && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Meta description
                    </p>
                    <p className="mt-0.5">{seoDesc}</p>
                  </div>
                )}
                {tags.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Tags
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {tags.map((t) => (
                        <span key={t} className="badge">
                          {t}
                        </span>
                      ))}
                    </div>
                    {onApplyTags && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm mt-1.5"
                        onClick={() => {
                          onApplyTags(tags);
                          setApplied("tags");
                        }}
                      >
                        {applied === "tags" ? "Applied" : "Apply tags"}
                      </button>
                    )}
                  </div>
                )}
                {!seoTitle && !seoDesc && tags.length === 0 && (
                  <p className="whitespace-pre-wrap">{asText(result)}</p>
                )}
              </>
            )}
            {resultAction === "outline" && (
              <p className="whitespace-pre-wrap">
                {asText(result?.outline ?? result?.result ?? result)}
              </p>
            )}
            {resultAction === "summary" && (
              <p className="whitespace-pre-wrap">
                {asText(result?.summary ?? result?.result ?? result)}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AiAssist;
