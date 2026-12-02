import Link from "next/link";
import { Fragment } from "react";

const LINK = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]*)\)/g;

/** One line of admin-edited text, with [label](https://… or /path) links. Everything else is plain text. */
export function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const [, label, href] = m;
    out.push(
      href.startsWith("/") ? <Link key={m.index} href={href}>{label}</Link>
        : <a key={m.index} href={href} target="_blank" rel="noopener noreferrer">{label}</a>,
    );
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>;
}

/** Paragraphs (split on blank lines) of admin-edited text. */
export function RichText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className={className} style={style}>
          {p.split("\n").map((line, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={line} /></Fragment>)}
        </p>
      ))}
    </>
  );
}
