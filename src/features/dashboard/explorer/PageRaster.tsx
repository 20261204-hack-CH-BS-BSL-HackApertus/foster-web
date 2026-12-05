"use client";

import { useEffect, useRef, useState } from "react";
import type { PageLocations } from "./fieldLocations";
import type { LocationLabels } from "./fieldLocationCopy";
import { MAX_SOURCE_BYTES, rasterType } from "./localSource";
import { fingerprintSource } from "./sourceFingerprint";
import styles from "./CorpusExplorerStyles.module.css";

export function PageRaster({ sourceUrl, page, region, locations, alt, readError }: {
  sourceUrl: string | null; page?: PageLocations; region?: PageLocations["regions"][number];
  locations: LocationLabels; alt: string; readError: string;
}) {
  const resource = useRef({ request: 0, url: "" });
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [error, setError] = useState<"raster" | "read" | null>(null);
  const url = sourceUrl ?? pageUrl;
  const sameSize = dimensions && page && dimensions.width === page.width && dimensions.height === page.height;

  useEffect(() => {
    const handle = resource.current;
    return () => {
      handle.request++;
      if (handle.url) URL.revokeObjectURL(handle.url);
    };
  }, []);

  async function attachPage(file: File) {
    const handle = resource.current;
    const request = ++handle.request;
    if (handle.url) URL.revokeObjectURL(handle.url);
    handle.url = ""; setPageUrl(null); setDimensions(null); setError(null);
    if (!page) return;
    try {
      if (file.size <= 0 || file.size > MAX_SOURCE_BYTES) throw new Error();
      const bytes = await file.arrayBuffer();
      const type = rasterType(new Uint8Array(bytes));
      if (!type || await fingerprintSource(bytes) !== page.imageSha256) throw new Error();
      if (handle.request !== request) return;
      handle.url = URL.createObjectURL(file.slice(0, file.size, type));
      setPageUrl(handle.url);
    } catch {
      if (handle.request === request) setError("raster");
    }
  }

  return <>
    {!sourceUrl && page && <>
      <p>{locations.rasterHelp}</p>
      <label className={styles.fileButton}>{locations.chooseRaster}
        <input type="file" accept=".png,.jpg,.jpeg" onChange={(event) => {
          const file = event.currentTarget.files?.[0]; event.currentTarget.value = "";
          if (file) void attachPage(file);
        }} />
      </label>
    </>}
    {url && <div className={styles.pageFrame}>
      <img src={url} alt={alt} className={styles.preview}
        onLoad={(event) => setDimensions({width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight})}
        onError={() => { setDimensions(null); setError("read"); }} />
      {page && sameSize && region && <svg data-field-overlay="" viewBox={`0 0 ${page.width} ${page.height}`} aria-hidden="true">
        <rect {...region.rect} vectorEffect="non-scaling-stroke" />
      </svg>}
    </div>}
    {((dimensions && page && !sameSize) || error) && <p role="alert">
      {error === "read" ? readError : locations.rasterMismatch}
    </p>}
  </>;
}
