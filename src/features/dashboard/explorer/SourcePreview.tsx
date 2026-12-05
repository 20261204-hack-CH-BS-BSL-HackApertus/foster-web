"use client";

import { useEffect, useRef, useState } from "react";
import type { explorerCopy } from "./explorerCopy";
import { validateSource } from "./localSource";
import styles from "./CorpusExplorerStyles.module.css";

type Labels = (typeof explorerCopy)[keyof typeof explorerCopy];
type SourceIssue = "sourceName" | "sourceType" | "sourceSize" | "sourceRead";

export function SourcePreview({ id, labels }: { id: string; labels: Labels }) {
  const active = useRef<{ url?: string; request: number }>({ request: 0 });
  const [source, setSource] = useState<{ url: string; name: string; pdf: boolean } | null>(null);
  const [issue, setIssue] = useState<SourceIssue | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const resource = active.current;
    return () => {
      resource.request++;
      if (resource.url) URL.revokeObjectURL(resource.url);
    };
  }, []);

  function release() {
    const resource = active.current;
    resource.request++;
    if (resource.url) URL.revokeObjectURL(resource.url);
    resource.url = undefined;
    setSource(null);
    setIssue(null);
    setLoading(false);
  }

  async function select(file: File) {
    release();
    const request = active.current.request;
    setLoading(true);
    try {
      const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      if (active.current.request !== request) return;
      const type = validateSource(id, file.name, file.size, signature);
      const url = URL.createObjectURL(file.slice(0, file.size, type));
      active.current.url = url;
      setSource({ name: file.name, url, pdf: type === "application/pdf" });
    } catch (e) {
      if (active.current.request !== request) return;
      const message = e instanceof Error ? e.message : "";
      setIssue(message === "sourceName" || message === "sourceType" || message === "sourceSize" ? message : "sourceRead");
    } finally {
      if (active.current.request === request) setLoading(false);
    }
  }

  return <section className={styles.source} aria-label={labels.sourceTitle}>
    <h4>{labels.sourceTitle}</h4>
    <p>{labels.sourceHelp}</p>
    <div className={styles.actions}>
      <label className={styles.fileButton}>{labels.sourceChoose}
        <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file) void select(file);
        }} />
      </label>
      {(source || loading || issue) && <button type="button" onClick={release}>{labels.sourceRemove}</button>}
    </div>
    {loading && <p role="status">{labels.busy}</p>}
    {issue && <p role="alert">{labels[issue]}</p>}
    {source && <div className={styles.sourceFile}>
      <p><bdi>{source.name}</bdi></p>
      {source.pdf
        ? <a href={source.url} target="_blank" rel="noopener noreferrer">{labels.sourceOpen} ↗</a>
        : <img className={styles.preview} src={source.url} alt={labels.sourcePreview + " · " + id}
            onError={() => { release(); setIssue("sourceRead"); }} />}
    </div>}
  </section>;
}
