"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";

const WPM = 225;

function toPlain(html: string) {
  return (html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// Browsers cut long utterances off, so read sentence-sized chunks.
function chunk(text: string, max = 220) {
  const out: string[] = [];
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  let cur = "";
  for (const s of sentences) {
    if ((cur + s).length > max && cur) {
      out.push(cur.trim());
      cur = s;
    } else cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.flatMap((c) =>
    c.length <= max * 2 ? [c] : c.match(new RegExp(`.{1,${max}}(\\s|$)`, "g")) ?? [c]
  );
}

type Props = { html: string; title?: string };

/** Reading time, scroll progress, listen-to-article (browser speech) and share. */
export default function ReaderTools({ html, title }: Props) {
  const text = toPlain(html);
  const words = text ? text.split(" ").length : 0;
  const minutes = Math.max(1, Math.round(words / WPM));

  const [progress, setProgress] = useState(0);
  const [canSpeak, setCanSpeak] = useState(false);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const queue = useRef<string[]>([]);
  const idx = useRef(0);
  const stopped = useRef(true);

  useEffect(() => {
    setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window);
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      stopped.current = true;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const speakNext = useCallback(() => {
    if (stopped.current || idx.current >= queue.current.length) {
      stopped.current = true;
      setState("idle");
      return;
    }
    const u = new SpeechSynthesisUtterance(queue.current[idx.current++]);
    u.onend = speakNext;
    u.onerror = () => {
      stopped.current = true;
      setState("idle");
    };
    window.speechSynthesis.speak(u);
  }, []);

  const onListen = () => {
    const synth = window.speechSynthesis;
    if (state === "playing") {
      synth.pause();
      setState("paused");
    } else if (state === "paused") {
      synth.resume();
      setState("playing");
    } else {
      synth.cancel();
      queue.current = chunk(`${title ? title + ". " : ""}${text}`);
      idx.current = 0;
      stopped.current = false;
      setState("playing");
      speakNext();
    }
  };

  const onStop = () => {
    stopped.current = true;
    window.speechSynthesis.cancel();
    setState("idle");
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: title || document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      /* user cancelled share */
    }
  };

  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900";

  return (
    <>
      <div
        aria-hidden
        className="fixed left-0 top-0 z-50 h-1 bg-blue-600 transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-gray-600">
        <span>{minutes} min read</span>
        <span aria-hidden>·</span>
        <span>{words.toLocaleString()} words</span>
        <span className="mx-1 hidden sm:inline" aria-hidden>
          |
        </span>
        {canSpeak && words > 0 && (
          <>
            <button type="button" onClick={onListen} className={btn} aria-label="Listen to this article">
              {state === "playing" ? "⏸ Pause" : state === "paused" ? "▶ Resume" : "🔊 Listen"}
            </button>
            {state !== "idle" && (
              <button type="button" onClick={onStop} className={btn} aria-label="Stop listening">
                ⏹ Stop
              </button>
            )}
          </>
        )}
        <button type="button" onClick={onShare} className={btn}>
          🔗 Share
        </button>
      </div>
    </>
  );
}
