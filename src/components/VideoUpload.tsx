"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";


/**
 * Uploads a video file from the browser straight to Vercel Blob, then puts its address in a hidden
 * field so saving the form attaches it to the recording. The Save button is disabled while uploading.
 */
export function VideoUpload({ name, current, enabled, hint }: { name: string; current: string | null; enabled: boolean; hint?: string }) {
  const [url, setUrl] = useState(current ?? "");
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  if (!enabled)
    return (
      <div className="stack" style={{ gridColumn: "1/-1", gap: ".3rem" }}>
        <strong>Video file</strong>
        <p className="hint">Video upload isn&apos;t switched on yet: a Vercel Blob store needs to be connected to this project. Until then, use the Recording link box.</p>
        <input type="hidden" name={name} value={current ?? ""} />
      </div>
    );

  const setSaving = (busy: boolean) => {
    box.current?.closest("form")?.querySelectorAll<HTMLButtonElement>("button[type=submit]").forEach((b) => (b.disabled = busy));
  };

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setPct(0);
    setSaving(true);
    try {
      const safe = file.name.replace(/[^\w.-]+/g, "-").slice(-80) || "video.mp4";
      const blob = await upload(`videos/${safe}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/video-upload",
        multipart: file.size > 50 * 1024 ** 2,
        contentType: file.type || undefined,
        onUploadProgress: (p) => setPct(Math.round(p.percentage)),
      });
      setUrl(blob.url);
      setRemove(false);
      setPct(null);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed. Try again.");
      setPct(null);
      e.target.value = "";
    } finally {
      setSaving(false);
    }
  }

  return (
    <div ref={box} className="stack" style={{ gridColumn: "1/-1", gap: ".5rem" }}>
      <label htmlFor={`f-${name}`}>
        Video file
        <input id={`f-${name}`} type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v,.mp4,.mov,.m4v,.webm" onChange={onPick} disabled={pct !== null} />
        {hint && <span className="hint">{hint}</span>}
      </label>
      <input type="hidden" name={name} value={remove ? "" : url} />
      {pct !== null && (
        <div className="upload-progress" role="status">
          <progress max={100} value={pct} aria-label="Upload progress" /> <span>Uploading… {pct}%. Keep this page open.</span>
        </div>
      )}
      {err && <div className="flash err" role="alert">{err}</div>}
      {url && pct === null && (
        <div className="stack" style={{ gap: ".4rem" }}>
          {!remove && <video src={url} controls preload="metadata" style={{ width: "100%", maxWidth: 420, borderRadius: 8, background: "#000" }} />}
          <span className="hint">{url === current ? "Current video." : "Uploaded. Save the recording to attach it."}</span>
          {url === current && (
            <label className="inline" htmlFor={`f-${name}-remove`}>
              <input type="checkbox" id={`f-${name}-remove`} checked={remove} onChange={(e) => setRemove(e.target.checked)} /> Remove this video
            </label>
          )}
        </div>
      )}
    </div>
  );
}

