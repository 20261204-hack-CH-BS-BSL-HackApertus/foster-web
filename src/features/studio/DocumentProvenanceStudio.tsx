"use client";

import { useState } from "react";
import type { Locale } from "@/features/shell/preferences";
import {
  formatBBoxLabel,
  PROVENANCE_CASES,
  provenanceCopy,
  type ProvenanceCertainty,
  type ProvenanceFieldKey,
} from "./provenance-cases";
import styles from "./DocumentProvenanceStudio.module.css";

const ZOOM_STEPS = [0.8, 0.9, 1, 1.15, 1.3] as const;

const explorerGuide = {
  en: { scope: "The fields and checks in these examples are predefined.", link: "Open your own invoice CSV in the explorer" },
  es: { scope: "Los campos y las comprobaciones de estos ejemplos están predefinidos.", link: "Abrir tu propio CSV de facturas en el explorador" },
  de: { scope: "Die Felder und Prüfungen dieser Beispiele sind vorgegeben.", link: "Eigene Rechnungsdaten als CSV im Explorer öffnen" },
  fr: { scope: "Les champs et les contrôles de ces exemples sont prédéfinis.", link: "Ouvrir votre propre fichier CSV de factures dans l’explorateur" },
  it: { scope: "I campi e le verifiche di questi esempi sono predefiniti.", link: "Apri il tuo CSV di fatture nell’esploratore" },
} satisfies Record<Locale, { scope: string; link: string }>;

function badgeStyle(certainty: ProvenanceCertainty): string {
  switch (certainty) {
    case "READ · OCR/QR":
      return styles.badgeRead;
    case "DERIVED · MATH":
      return styles.badgeMath;
    case "LEDGER · MATCH":
      return styles.badgeLedger;
    case "VETO · MISMATCH":
      return styles.badgeVeto;
  }
}

function bboxTone(certainty: ProvenanceCertainty): string {
  switch (certainty) {
    case "VETO · MISMATCH":
      return styles.bboxVeto;
    case "DERIVED · MATH":
      return styles.bboxMath;
    default:
      return styles.bboxOk;
  }
}

export default function DocumentProvenanceStudio({ locale }: { locale: Locale }) {
  const t = provenanceCopy[locale];
  const [caseIndex, setCaseIndex] = useState(0);
  const [rightTab, setRightTab] = useState<"fields" | "graph">("fields");
  const [zoomIndex, setZoomIndex] = useState(2);
  const [rotation, setRotation] = useState(0);
  const [showAllBoxes, setShowAllBoxes] = useState(true);
  const [selectedField, setSelectedField] = useState<ProvenanceFieldKey>("iban");
  const [hoveredField, setHoveredField] = useState<ProvenanceFieldKey | null>(null);

  const currentCase = PROVENANCE_CASES[caseIndex] ?? PROVENANCE_CASES[0];
  const activeKey = hoveredField ?? selectedField;
  const activeFieldObj =
    currentCase.fields.find((field) => field.key === activeKey) ?? currentCase.fields[0];
  const zoom = ZOOM_STEPS[zoomIndex] ?? 1;

  function selectCase(index: number) {
    const next = PROVENANCE_CASES[index] ?? PROVENANCE_CASES[0];
    setCaseIndex(index);
    const vetoField = next.fields.find((f) => f.certainty === "VETO · MISMATCH");
    setSelectedField(vetoField ? vetoField.key : "total_amount");
    setHoveredField(null);
  }

  function fieldVal(key: ProvenanceFieldKey): string {
    return currentCase.fields.find((f) => f.key === key)?.value ?? "";
  }

  const nodeCoords = new Map<string, { x: number; y: number }>();
  for (const node of currentCase.nodes) {
    const x = 16 + node.column * 178;
    const y = 24 + node.row * 86;
    nodeCoords.set(node.id, { x, y });
  }

  return (
    <section className={styles.studio} aria-labelledby="provenance-studio-title">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h2 id="provenance-studio-title" className={styles.title}>
            {t.title}
          </h2>
          <p className={styles.subtitle}>{t.subtitle} {explorerGuide[locale].scope}{" "}
            <a href="#explorer">{explorerGuide[locale].link}</a>.</p>
        </div>
        <span
          className={`${styles.verdictBadge} ${
            currentCase.disposition === "PAY" ? styles.verdictPay : styles.verdictHold
          }`}
        >
          {currentCase.disposition === "PAY" ? t.dispositionPay : t.dispositionHold}
        </span>
      </div>

      <fieldset className={styles.caseBar} aria-label={t.casePickerLabel}>
        {PROVENANCE_CASES.map((entry, idx) => {
          const active = idx === caseIndex;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={active}
              className={`${styles.caseBtn} ${active ? styles.caseBtnActive : ""}`}
              onClick={() => selectCase(idx)}
            >
              <span className={styles.caseBtnTop}>
                <span>{entry.code}</span>
                <span className={entry.disposition === "PAY" ? styles.caseTagPay : styles.caseTagHold}>
                  {entry.disposition}
                </span>
              </span>
              <span className={styles.caseBtnTitle}>{entry.title[locale]}</span>
            </button>
          );
        })}
      </fieldset>

      <div className={styles.trapBanner} aria-live="polite">
        <span
          className={`${styles.trapRule} ${
            currentCase.disposition === "DO_NOT_PAY" ? styles.trapRuleHold : ""
          }`}
        >
          {currentCase.vetoRuleCode}
        </span>
        <span className={styles.trapText}>{currentCase.trapSummary[locale]}</span>
      </div>

      <div className={styles.splitGrid}>
        {/* Left Pane: Interactive Synthetic Invoice + Swiss QR-Bill Sheet */}
        <div className={styles.viewerPane}>
          <div className={styles.toolbar}>
            <div className={styles.toolCluster}>
              <button
                type="button"
                className={styles.toolBtn}
                aria-label={t.zoomOut}
                title={t.zoomOut}
                disabled={zoomIndex === 0}
                onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
              >
                −
              </button>
              <button
                type="button"
                className={styles.toolBtn}
                aria-label={t.zoomReset}
                title={t.zoomReset}
                onClick={() => {
                  setZoomIndex(2);
                  setRotation(0);
                }}
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                className={styles.toolBtn}
                aria-label={t.zoomIn}
                title={t.zoomIn}
                disabled={zoomIndex === ZOOM_STEPS.length - 1}
                onClick={() => setZoomIndex((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
              >
                +
              </button>
              <button
                type="button"
                className={styles.toolBtn}
                aria-label={t.rotate}
                title={t.rotate}
                onClick={() => setRotation((r) => (r + 90) % 360)}
              >
                ↻ 90°
              </button>
            </div>
            <button
              type="button"
              aria-pressed={showAllBoxes}
              className={`${styles.toolBtn} ${showAllBoxes ? styles.toolBtnActive : ""}`}
              onClick={() => setShowAllBoxes((prev) => !prev)}
            >
              {showAllBoxes ? t.boxesOn : t.boxesOff}
            </button>
          </div>

          <div className={styles.canvasViewport}>
            <div
              className={styles.paperStage}
              ref={element => {
                if (element) element.style.transform = `scale(${zoom}) rotate(${rotation}deg)`;
              }}
            >
              <div className={styles.paperBody}>
                <div className={styles.paperTop}>
                  <div className={styles.supplierBlock}>
                    <strong>{fieldVal("supplier_name")}</strong>
                    <span className={styles.supplierUid}>{fieldVal("supplier_uid")}</span>
                    <div className={styles.supplierAddr}>{currentCase.supplierAddress}</div>
                  </div>
                  <div className={styles.metaBlock}>
                    <div className={styles.docLabel}>{t.invoiceHeader}</div>
                    <div className={styles.docNumber}>{fieldVal("invoice_number")}</div>
                    <div className={styles.docDates}>
                      <div>Date: {fieldVal("issue_date")}</div>
                      <div>Due: {currentCase.dueDate}</div>
                    </div>
                  </div>
                </div>

                <div className={styles.buyerStrip}>
                  <span>
                    <strong>{currentCase.buyerName}</strong> · {currentCase.buyerAddress}
                  </span>
                  <span>Ref: {currentCase.poNumber}</span>
                </div>

                <table className={styles.lineTable}>
                  <thead>
                    <tr>
                      <th>{t.tableSku}</th>
                      <th>{t.tableDesc}</th>
                      <th>{t.tableQty}</th>
                      <th>{t.tableUnit}</th>
                      <th>{t.tableAmount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentCase.items.map((item) => (
                      <tr key={item.sku} className={item.flagged ? styles.flaggedRow : undefined}>
                        <td>{item.sku}</td>
                        <td>{item.description}</td>
                        <td>{item.qty}</td>
                        <td>{item.unitPrice}</td>
                        <td>{item.lineTotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className={styles.totalsBox}>
                  <div className={styles.totalsRow}>
                    <span>Subtotal ({fieldVal("currency")})</span>
                    <span>{fieldVal("subtotal")}</span>
                  </div>
                  <div className={styles.totalsRow}>
                    <span>VAT / MWST ({fieldVal("vat_rate")})</span>
                    <span>{fieldVal("vat_amount")}</span>
                  </div>
                  <div className={styles.totalsGrand}>
                    <span>Total ({fieldVal("currency")})</span>
                    <span>{fieldVal("total_amount")}</span>
                  </div>
                </div>
              </div>

              {/* Perforated Swiss QR-Bill Payment Part */}
              <div className={styles.qrSlip}>
                <div className={styles.qrLeft}>
                  <div className={styles.qrTitle}>{t.qrHeader}</div>
                  <div className={styles.swissQrBox} aria-hidden="true">
                    <div className={styles.swissCross} />
                  </div>
                  <div>
                    <div>{t.qrAmountLabel}</div>
                    <div className={styles.qrAmount}>
                      {fieldVal("currency")} {fieldVal("total_amount")}
                    </div>
                  </div>
                </div>
                <div className={styles.qrRight}>
                  <div>
                    <strong>{t.qrAccountLabel}</strong>
                    <div className={styles.qrMono}>{fieldVal("iban")}</div>
                    <div>{fieldVal("supplier_name")}</div>
                  </div>
                  <div>
                    <strong>{t.qrRefLabel}</strong>
                    <div className={styles.qrMono}>{fieldVal("qr_reference")}</div>
                  </div>
                  <div>
                    <span>Payable by: {currentCase.buyerName}</span>
                  </div>
                </div>
              </div>

              {/* Synchronized OCR/QR Bounding Box Overlay */}
              <div className={styles.bboxLayer}>
                {currentCase.fields.map((field) => {
                  const isFocused = activeKey === field.key;
                  const visible = showAllBoxes || isFocused;
                  const label = `${field.key}: ${field.value} (${formatBBoxLabel(field.bbox)})`;
                  return (
                    <button
                      key={field.key}
                      type="button"
                      aria-label={label}
                      title={label}
                      ref={element => {
                        if (!element) return;
                        element.style.left = `${field.bbox.x * 100}%`;
                        element.style.top = `${field.bbox.y * 100}%`;
                        element.style.width = `${field.bbox.w * 100}%`;
                        element.style.height = `${field.bbox.h * 100}%`;
                      }}
                      className={`${styles.bboxBtn} ${bboxTone(field.certainty)} ${
                        visible ? "" : styles.bboxHidden
                      } ${isFocused ? styles.bboxActive : ""}`}
                      onClick={() => setSelectedField(field.key)}
                      onMouseEnter={() => setHoveredField(field.key)}
                      onMouseLeave={() => setHoveredField(null)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Extracted Fields & Provenance vs Decision Dependency Graph */}
        <div className={styles.inspectorPane}>
          <div className={styles.tabBar}>
            <div className={styles.tabs} role="tablist" aria-label={t.title}>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "fields"}
                className={styles.tabBtn}
                onClick={() => setRightTab("fields")}
              >
                {t.tabFields}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "graph"}
                className={styles.tabBtn}
                onClick={() => setRightTab("graph")}
              >
                {t.tabGraph}
              </button>
            </div>
            <span className={styles.schemaMeta}>{t.fieldCount}</span>
          </div>

          {rightTab === "fields" ? (
            <ul className={styles.fieldList}>
              {currentCase.fields.map((field) => {
                const isSelected = activeKey === field.key;
                const isVeto = field.certainty === "VETO · MISMATCH";
                return (
                  <li key={field.key}>
                    <button
                      type="button"
                      className={`${styles.fieldRow} ${isSelected ? styles.fieldRowActive : ""} ${
                        isVeto ? styles.fieldRowVeto : ""
                      }`}
                      onClick={() => setSelectedField(field.key)}
                      onMouseEnter={() => setHoveredField(field.key)}
                      onMouseLeave={() => setHoveredField(null)}
                    >
                      <span className={styles.fieldTop}>
                        <span className={styles.fieldName}>{field.key}</span>
                        <span className={`${styles.badge} ${badgeStyle(field.certainty)}`}>
                          {field.certainty}
                        </span>
                      </span>
                      <span className={styles.fieldValRow}>
                        <span className={styles.fieldValue}>{field.value}</span>
                        <span className={styles.bboxCoord}>{formatBBoxLabel(field.bbox)}</span>
                      </span>
                      <span className={styles.fieldNote}>{field.note[locale]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={styles.graphPanel}>
              <div className={styles.stageHeaders}>
                {t.graphStages.map((stage) => (
                  <span key={stage}>{stage}</span>
                ))}
              </div>

              <div className={styles.graphWrap}>
                <svg
                  className={styles.dagSvg}
                  viewBox="0 0 700 264"
                  role="img"
                  aria-label={t.tabGraph}
                >
                  <title>{t.tabGraph}</title>
                  <defs>
                    <marker
                      id="arrow-ok"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                    </marker>
                    <marker
                      id="arrow-veto"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--danger)" />
                    </marker>
                  </defs>

                  {currentCase.edges.map((edge) => {
                    const from = nodeCoords.get(edge.from);
                    const to = nodeCoords.get(edge.to);
                    if (!from || !to) return null;
                    const x1 = from.x + 146;
                    const y1 = from.y + 28;
                    const x2 = to.x - 4;
                    const y2 = to.y + 28;
                    const midX = (x1 + x2) / 2;
                    const isVeto = edge.status === "veto";
                    return (
                      <path
                        key={`${edge.from}-${edge.to}`}
                        d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                        fill="none"
                        stroke={isVeto ? "var(--danger)" : "var(--accent)"}
                        strokeWidth={isVeto ? 2.6 : 1.8}
                        strokeDasharray={isVeto ? undefined : "4 2"}
                        opacity={isVeto ? 0.96 : 0.78}
                        markerEnd={isVeto ? "url(#arrow-veto)" : "url(#arrow-ok)"}
                      />
                    );
                  })}

                  {currentCase.nodes.map((node) => {
                    const pos = nodeCoords.get(node.id);
                    if (!pos) return null;
                    const isVeto = node.status === "veto";
                    const isLinked = node.linkedField && node.linkedField === activeKey;
                    return (
                      <foreignObject key={node.id} x={pos.x} y={pos.y} width="146" height="56">
                        <button
                          type="button"
                          className={`${styles.dagNodeBtn} ${isVeto ? styles.dagNodeVeto : ""} ${
                            isLinked ? styles.dagNodeLinked : ""
                          }`}
                          onClick={() => {
                            if (node.linkedField) setSelectedField(node.linkedField);
                          }}
                          onMouseEnter={() => {
                            if (node.linkedField) setHoveredField(node.linkedField);
                          }}
                          onMouseLeave={() => setHoveredField(null)}
                        >
                          <span className={styles.dagNodeTitle}>{node.label}</span>
                          <span className={styles.dagNodeSub}>{node.sublabel}</span>
                        </button>
                      </foreignObject>
                    );
                  })}
                </svg>
              </div>

              <p className={styles.dagHint}>{t.graphHint}</p>

              <div className={styles.selectedCard}>
                <div className={styles.fieldTop}>
                  <span className={styles.fieldName}>{activeFieldObj.key}</span>
                  <span className={`${styles.badge} ${badgeStyle(activeFieldObj.certainty)}`}>
                    {activeFieldObj.certainty}
                  </span>
                </div>
                <div className={styles.fieldValRow}>
                  <span className={styles.fieldValue}>{activeFieldObj.value}</span>
                  <span className={styles.bboxCoord}>{formatBBoxLabel(activeFieldObj.bbox)}</span>
                </div>
                <p className={styles.fieldNote}>{activeFieldObj.note[locale]}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
