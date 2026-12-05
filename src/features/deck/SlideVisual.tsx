import type { DeckVisuals } from "./content";
import styles from "./deck.module.css";

type SlideVisualProps = {
  slideIndex: number;
  visuals: DeckVisuals;
};

const KAGGLE_TRAJECTORY = [
  { x: 86, pub: 0.32604, priv: 0.32226, pubText: "0.32604", privText: "0.32226", time: "06:22Z" },
  { x: 184, pub: 0.35982, priv: 0.35618, pubText: "0.35982", privText: "0.35618", time: "13:18Z" },
  { x: 282, pub: 0.43988, priv: 0.4413, pubText: "0.43988", privText: "0.44130", time: "13:24Z" },
  { x: 380, pub: 0.63997, priv: 0.6869, pubText: "0.63997", privText: "0.68690", time: "13:28Z" },
  { x: 478, pub: 0.85627, priv: 0.81619, pubText: "0.85627", privText: "0.81619", time: "13:29:36Z" },
] as const;

function scoreToY(score: number): number {
  return Number((302 - ((score - 0.25) / 0.67) * 236).toFixed(1));
}

export function SlideVisual({ slideIndex, visuals }: SlideVisualProps) {
  if (slideIndex === 0) {
    const v = visuals.slide1;
    return (
      <figure className={styles.visualCard}>
        <svg
          className={styles.visualSvg}
          role="img"
          aria-label={v.ariaLabel}
          viewBox="0 0 560 286"
        >
          {/* Left: Synthetic Invoice + Swiss QR-bill schematic */}
          <rect x="12" y="12" width="154" height="262" rx="10" fill="var(--raised)" stroke="var(--border)" strokeWidth="1.25" />
          <text x="24" y="32" fill="var(--text)" fontSize="11" fontWeight="700">{v.invoiceTitle}</text>
          <text x="24" y="46" fill="var(--accent)" fontSize="9.5" fontWeight="650">DE · FR · IT · EN</text>

          {/* Invoice header & line items */}
          <rect x="24" y="56" width="84" height="6" rx="3" fill="var(--border)" />
          <rect x="24" y="68" width="112" height="5" rx="2.5" fill="var(--soft-border)" />
          <rect x="24" y="84" width="130" height="54" rx="5" fill="var(--surface)" stroke="var(--soft-border)" />
          <text x="31" y="98" fill="var(--muted)" fontSize="8.5" style={{ fontVariantNumeric: "tabular-nums" }}>CHE-114.820.391 · MWST</text>
          <line x1="31" y1="105" x2="147" y2="105" stroke="var(--soft-border)" />
          <text x="31" y="117" fill="var(--muted)" fontSize="8.5" style={{ fontVariantNumeric: "tabular-nums" }}>2 × Service</text>
          <text x="147" y="117" fill="var(--text)" fontSize="8.5" fontWeight="650" textAnchor="end" style={{ fontVariantNumeric: "tabular-nums" }}>CHF 4 820.40</text>
          <text x="31" y="130" fill="var(--muted)" fontSize="8.5" style={{ fontVariantNumeric: "tabular-nums" }}>VAT 8.1%</text>
          <text x="147" y="130" fill="var(--accent)" fontSize="8.5" fontWeight="650" textAnchor="end" style={{ fontVariantNumeric: "tabular-nums" }}>+390.45</text>

          {/* Perforated Swiss QR tear line */}
          <line x1="16" y1="150" x2="162" y2="150" stroke="var(--border)" strokeDasharray="4 3" />
          <text x="24" y="166" fill="var(--accent)" fontSize="9.5" fontWeight="700">{v.qrBadge}</text>

          {/* Swiss QR code schematic with center Swiss cross */}
          <rect x="24" y="175" width="66" height="66" rx="4" fill="var(--surface)" stroke="var(--border)" />
          {/* Finder patterns */}
          <rect x="29" y="180" width="15" height="15" fill="none" stroke="var(--text)" strokeWidth="2" />
          <rect x="33" y="184" width="7" height="7" fill="var(--text)" />
          <rect x="70" y="180" width="15" height="15" fill="none" stroke="var(--text)" strokeWidth="2" />
          <rect x="74" y="184" width="7" height="7" fill="var(--text)" />
          <rect x="29" y="221" width="15" height="15" fill="none" stroke="var(--text)" strokeWidth="2" />
          <rect x="33" y="225" width="7" height="7" fill="var(--text)" />
          {/* QR data dots */}
          <rect x="50" y="182" width="4" height="4" fill="var(--muted)" />
          <rect x="58" y="186" width="4" height="4" fill="var(--muted)" />
          <rect x="72" y="202" width="4" height="4" fill="var(--muted)" />
          <rect x="78" y="210" width="4" height="4" fill="var(--muted)" />
          <rect x="50" y="226" width="4" height="4" fill="var(--muted)" />
          <rect x="62" y="230" width="4" height="4" fill="var(--muted)" />
          <rect x="74" y="224" width="8" height="8" fill="var(--muted)" />
          {/* Swiss Cross in center */}
          <rect x="49" y="200" width="16" height="16" rx="2" fill="var(--text)" />
          <rect x="55.5" y="203" width="3" height="10" fill="var(--surface)" />
          <rect x="52" y="206.5" width="10" height="3" fill="var(--surface)" />

          {/* QR structured lines */}
          <rect x="98" y="180" width="54" height="5" rx="2.5" fill="var(--border)" />
          <rect x="98" y="191" width="46" height="4.5" rx="2" fill="var(--soft-border)" />
          <rect x="98" y="201" width="52" height="4.5" rx="2" fill="var(--soft-border)" />
          <text x="98" y="222" fill="var(--text)" fontSize="8.5" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>IBAN · QRR</text>
          <text x="98" y="235" fill="var(--muted)" fontSize="8" style={{ fontVariantNumeric: "tabular-nums" }}>CHF 5 210.85</text>
          <text x="24" y="258" fill="var(--muted)" fontSize="8.5">elsinore.sqlite ↔ PDF</text>

          {/* Feed connector from Invoice to Pipeline */}
          <path d="M166 143 H184 V41 H194" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M190 37 L196 41 L190 45" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          {/* Stage 1 */}
          <rect x="198" y="14" width="350" height="54" rx="9" fill="var(--raised)" stroke="var(--border)" />
          <text x="212" y="36" fill="var(--text)" fontSize="12" fontWeight="700">{v.stage1}</text>
          <text x="212" y="53" fill="var(--muted)" fontSize="10.5">{v.stage1Sub}</text>

          <line x1="373" y1="68" x2="373" y2="79" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M369 75 L373 80 L377 75" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Stage 2 */}
          <rect x="198" y="81" width="350" height="54" rx="9" fill="var(--raised)" stroke="var(--border)" />
          <text x="212" y="103" fill="var(--text)" fontSize="12" fontWeight="700">{v.stage2}</text>
          <text x="212" y="120" fill="var(--muted)" fontSize="10.5">{v.stage2Sub}</text>

          <line x1="373" y1="135" x2="373" y2="146" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M369 142 L373 147 L377 142" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Stage 3: Sovereign Apertus v1.5 + 14 Controls */}
          <rect x="198" y="148" width="350" height="56" rx="9" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="212" y="171" fill="var(--accent)" fontSize="12" fontWeight="700">{v.stage3}</text>
          <text x="212" y="189" fill="var(--text)" fontSize="10.5" style={{ fontVariantNumeric: "tabular-nums" }}>{v.stage3Sub}</text>

          <line x1="373" y1="204" x2="373" y2="215" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M369 211 L373 216 L377 211" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Stage 4: Audited PAY / DO_NOT_PAY + Human Review */}
          <rect x="198" y="217" width="350" height="57" rx="9" fill="var(--raised)" stroke="var(--border)" />
          <text x="212" y="240" fill="var(--text)" fontSize="12" fontWeight="700">{v.stage4}</text>
          <text x="212" y="258" fill="var(--muted)" fontSize="10">{v.humanReview}</text>
          <rect x="412" y="229" width="46" height="24" rx="12" fill="var(--accent)" />
          <text x="435" y="245" fill="var(--on-accent)" fontSize="10" fontWeight="750" textAnchor="middle">PAY</text>
          <rect x="464" y="229" width="74" height="24" rx="12" fill="var(--surface)" stroke="var(--warm)" strokeWidth="1.3" />
          <text x="501" y="245" fill="var(--warm)" fontSize="9.5" fontWeight="750" textAnchor="middle">DO_NOT_PAY</text>
        </svg>
        <figcaption className={styles.visualCaption}>{v.caption}</figcaption>
      </figure>
    );
  }

  if (slideIndex === 1) {
    const v = visuals.slide2;
    return (
      <figure className={styles.visualCard}>
        <svg
          className={styles.visualSvg}
          role="img"
          aria-label={v.ariaLabel}
          viewBox="0 0 560 356"
        >
          {/* 400 Labeled Invoices */}
          <rect x="22" y="18" width="186" height="72" rx="10" fill="var(--raised)" stroke="var(--border)" />
          <text x="38" y="52" fill="var(--text)" fontSize="26" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>400</text>
          <text x="38" y="73" fill="var(--muted)" fontSize="11.5">{v.sourceBox}</text>

          {/* Arrow to Supplier Graph Resolution */}
          <line x1="208" y1="54" x2="244" y2="54" stroke="var(--accent)" strokeWidth="1.75" />
          <path d="M239 49 L246 54 L239 59" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />

          {/* Supplier Graph Resolution */}
          <rect x="248" y="18" width="290" height="72" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="266" y="47" fill="var(--text)" fontSize="13.5" fontWeight="700">{v.graphBox}</text>
          <text x="266" y="68" fill="var(--accent)" fontSize="11" fontWeight="650" style={{ fontVariantNumeric: "tabular-nums" }}>{v.graphSub}</text>

          {/* Branching connectors */}
          <path d="M393 90 V108 H134 V126" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M130 121 L134 128 L138 121" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          {/* Train branch: 322 Train -> x2 Re-rendering -> 644 Prepared */}
          <rect x="22" y="130" width="214" height="74" rx="10" fill="var(--raised)" stroke="var(--border)" />
          <text x="38" y="163" fill="var(--text)" fontSize="17" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>{v.trainBox}</text>
          <text x="38" y="184" fill="var(--muted)" fontSize="11" style={{ fontVariantNumeric: "tabular-nums" }}>{v.trainGroups}</text>

          <line x1="236" y1="167" x2="322" y2="167" stroke="var(--accent)" strokeWidth="1.75" />
          <path d="M317 162 L324 167 L317 172" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="242" y="140" width="76" height="20" rx="10" fill="var(--surface)" stroke="var(--accent)" />
          <text x="280" y="154" fill="var(--accent)" fontSize="10.5" fontWeight="700" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>×2 PDF</text>
          <text x="280" y="191" fill="var(--muted)" fontSize="9.5" textAnchor="middle">{v.rerenderBox}</text>

          <rect x="326" y="130" width="212" height="74" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.75" />
          <text x="342" y="163" fill="var(--accent)" fontSize="17" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>{v.preparedBox}</text>
          <text x="342" y="184" fill="var(--muted)" fontSize="11" style={{ fontVariantNumeric: "tabular-nums" }}>322 + 322 = 644</text>

          {/* Disjoint Supplier Barrier */}
          <line x1="22" y1="232" x2="538" y2="232" stroke="var(--warm)" strokeWidth="1.6" strokeDasharray="6 4" />
          <rect x="104" y="218" width="352" height="28" rx="14" fill="var(--surface)" stroke="var(--warm)" strokeWidth="1.4" />
          <text x="280" y="236" fill="var(--warm)" fontSize="11" fontWeight="700" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
            {v.barrier}
          </text>

          {/* Untouched Validation branch */}
          <rect x="22" y="264" width="516" height="74" rx="10" fill="var(--raised)" stroke="var(--border)" />
          {/* Lock icon */}
          <rect x="40" y="297" width="20" height="16" rx="3" fill="none" stroke="var(--accent)" strokeWidth="1.75" />
          <path d="M45 297 V292 A5 5 0 0 1 55 292 V297" fill="none" stroke="var(--accent)" strokeWidth="1.75" />
          <text x="74" y="297" fill="var(--text)" fontSize="16.5" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>{v.valBox}</text>
          <text x="74" y="319" fill="var(--muted)" fontSize="11.5" style={{ fontVariantNumeric: "tabular-nums" }}>{v.valSub}</text>
          <rect x="420" y="287" width="100" height="28" rx="14" fill="var(--surface)" stroke="var(--border)" />
          <text x="470" y="305" fill="var(--accent)" fontSize="10.5" fontWeight="700" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
            0% synthetic
          </text>
        </svg>
        <figcaption className={styles.visualCaption}>{v.caption}</figcaption>
      </figure>
    );
  }

  if (slideIndex === 2) {
    const v = visuals.slide3;
    const bars = [
      { label: v.barGemini, score: "16/16", width: 224, fill: "var(--border)", textFill: "var(--text)", sub: "100%" },
      { label: v.barFoster, score: "11/16", width: 154, fill: "var(--accent)", textFill: "var(--accent)", sub: "3/8 hold" },
      { label: v.barBase, score: "10/16", width: 140, fill: "var(--muted)", textFill: "var(--text)", sub: "2/8 hold" },
      { label: v.barT4, score: "8/16", width: 112, fill: "var(--warm)", textFill: "var(--warm)", sub: "NF4 T4" },
    ];
    return (
      <figure className={styles.visualCard}>
        <svg
          className={styles.visualSvg}
          role="img"
          aria-label={v.ariaLabel}
          viewBox="0 0 560 390"
        >
          {/* Top: Residual Head Architecture */}
          <rect x="14" y="14" width="532" height="150" rx="10" fill="var(--raised)" stroke="var(--border)" />
          <rect x="26" y="63" width="76" height="52" rx="8" fill="var(--surface)" stroke="var(--border)" />
          <text x="64" y="86" fill="var(--text)" fontSize="12" fontWeight="700" textAnchor="middle">h ∈ ℝ⁴⁰⁹⁶</text>
          <text x="64" y="103" fill="var(--muted)" fontSize="9.5" textAnchor="middle">BF16 · H200</text>

          {/* Split paths */}
          <path d="M102 89 H114 V52 H126" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
          <path d="M102 89 H114 V124 H126" fill="none" stroke="var(--accent)" strokeWidth="1.6" />

          {/* Frozen Apertus 8B */}
          <rect x="126" y="28" width="218" height="48" rx="8" fill="var(--surface)" stroke="var(--border)" />
          <text x="138" y="49" fill="var(--text)" fontSize="11" fontWeight="700">{v.frozenLabel}</text>
          <text x="138" y="65" fill="var(--muted)" fontSize="10" style={{ fontVariantNumeric: "tabular-nums" }}>z_base · frozen weights</text>

          {/* 4,097-param residual head */}
          <rect x="126" y="98" width="218" height="50" rx="8" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.6" />
          <text x="138" y="119" fill="var(--accent)" fontSize="11" fontWeight="700">{v.residualLabel}</text>
          <text x="138" y="136" fill="var(--text)" fontSize="10.5" style={{ fontVariantNumeric: "tabular-nums" }}>s · wᵀh + b (4,096 + 1)</text>

          {/* Sum node */}
          <path d="M344 52 H374 V74" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
          <path d="M344 123 H374 V104" fill="none" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="374" cy="89" r="14" fill="var(--accent)" />
          <text x="374" y="94" fill="var(--on-accent)" fontSize="16" fontWeight="700" textAnchor="middle">+</text>

          <line x1="388" y1="89" x2="404" y2="89" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="404" y="54" width="130" height="70" rx="8" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.4" />
          <text x="469" y="79" fill="var(--accent)" fontSize="10.5" fontWeight="700" textAnchor="middle">{v.formulaLabel}</text>
          <text x="469" y="100" fill="var(--text)" fontSize="10.5" fontWeight="650" textAnchor="middle">PAY / HOLD</text>
          <text x="469" y="115" fill="var(--muted)" fontSize="9" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>BCE 10.37 → 3.68</text>

          {/* Bottom: Decision Benchmark Horizontal Bars */}
          <rect x="14" y="178" width="532" height="198" rx="10" fill="var(--raised)" stroke="var(--border)" />
          <text x="28" y="202" fill="var(--muted)" fontSize="11" fontWeight="700">{v.benchmarkHeading}</text>

          {bars.map((bar, idx) => {
            const y = 218 + idx * 40;
            return (
              <g key={bar.label}>
                <text x="28" y={y + 15} fill="var(--text)" fontSize="11" fontWeight={idx === 1 ? "700" : "550"}>
                  {bar.label}
                </text>
                <rect x="236" y={y + 2} width="224" height="18" rx="9" fill="var(--surface)" stroke="var(--soft-border)" />
                <rect x="236" y={y + 2} width={bar.width} height="18" rx="9" fill={bar.fill} />
                <text
                  x="468"
                  y={y + 15}
                  fill={bar.textFill}
                  fontSize="11.5"
                  fontWeight="700"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {bar.score}
                </text>
                <text
                  x="536"
                  y={y + 15}
                  fill="var(--muted)"
                  fontSize="9.5"
                  textAnchor="end"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {bar.sub}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className={styles.visualCaption}>{v.caption}</figcaption>
      </figure>
    );
  }

  if (slideIndex === 3) {
    const v = visuals.slide4;
    const fields = [
      { tag: "IBAN", sample: "CH44 3199 9123 0008", y: 54 },
      { tag: "UID", sample: "CHE-109.442.817", y: 112 },
      { tag: "VAT 8.1%", sample: "CH statutory tolerance", y: 170 },
      { tag: "Line Totals", sample: "∑ qty × unit_price", y: 228 },
      { tag: "QR Payload", sample: "SPC-0200 cross-check", y: 286 },
    ];
    return (
      <figure className={styles.visualCard}>
        <svg
          className={styles.visualSvg}
          role="img"
          aria-label={v.ariaLabel}
          viewBox="0 0 560 374"
        >
          {/* Left: Invoice PDF with bounding boxes */}
          <rect x="14" y="14" width="212" height="346" rx="10" fill="var(--raised)" stroke="var(--border)" />
          <text x="28" y="38" fill="var(--text)" fontSize="12" fontWeight="700">{v.docHeading}</text>

          {fields.map((field) => (
            <g key={field.tag}>
              <rect
                x="26"
                y={field.y}
                width="188"
                height="46"
                rx="6"
                fill="var(--surface)"
                stroke="var(--accent)"
                strokeWidth="1.25"
                strokeDasharray="4 2"
              />
              <text x="36" y={field.y + 19} fill="var(--accent)" fontSize="10.5" fontWeight="700">{field.tag}</text>
              <text x="36" y={field.y + 35} fill="var(--muted)" fontSize="9.5" style={{ fontVariantNumeric: "tabular-nums" }}>{field.sample}</text>
              {/* Wire to SQLite gate */}
              <path
                d={`M214 ${field.y + 23} C244 ${field.y + 23}, 248 92, 276 92`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.35"
              />
            </g>
          ))}

          {/* Right: elsinore.sqlite Verification Gate */}
          <rect x="276" y="34" width="270" height="114" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.65" />
          <text x="292" y="62" fill="var(--text)" fontSize="13.5" fontWeight="700">{v.gateHeading}</text>
          <rect x="292" y="74" width="238" height="28" rx="14" fill="var(--raised)" stroke="var(--accent)" />
          <text x="411" y="92" fill="var(--accent)" fontSize="11.5" fontWeight="700" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
            {v.extractionBadge}
          </text>
          <text x="292" y="128" fill="var(--muted)" fontSize="10">Apertus v1.5 8B + SQLite registry checks</text>

          <line x1="411" y1="148" x2="411" y2="172" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M407 167 L411 174 L415 167" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          {/* 4/4 True Holds Caught */}
          <rect x="276" y="176" width="270" height="64" rx="10" fill="var(--raised)" stroke="var(--accent)" strokeWidth="1.4" />
          <text x="292" y="214" fill="var(--accent)" fontSize="22" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>4/4</text>
          <text x="344" y="213" fill="var(--text)" fontSize="12" fontWeight="650">{v.holdsCaught}</text>

          {/* 0/4 Payable Released */}
          <rect x="276" y="252" width="270" height="52" rx="10" fill="var(--raised)" stroke="var(--warm)" strokeWidth="1.3" />
          <text x="292" y="282" fill="var(--warm)" fontSize="11.5" fontWeight="650" style={{ fontVariantNumeric: "tabular-nums" }}>{v.payableHeld}</text>

          {/* Product Formula */}
          <rect x="276" y="316" width="270" height="44" rx="9" fill="var(--surface)" stroke="var(--border)" />
          <text x="411" y="343" fill="var(--text)" fontSize="12.5" fontWeight="700" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
            {v.productFormula}
          </text>
        </svg>
        <figcaption className={styles.visualCaption}>{v.caption}</figcaption>
      </figure>
    );
  }

  const v = visuals.slide5;
  const pubPoints = KAGGLE_TRAJECTORY.map((pt) => `${pt.x},${scoreToY(pt.pub)}`).join(" ");
  const privPoints = KAGGLE_TRAJECTORY.map((pt) => `${pt.x},${scoreToY(pt.priv)}`).join(" ");
  const gridTicks = [0.3, 0.45, 0.6, 0.75, 0.9];

  return (
    <figure className={styles.visualCard}>
      <svg
        className={styles.visualSvg}
        role="img"
        aria-label={v.ariaLabel}
        viewBox="0 0 560 386"
      >
        <rect x="12" y="12" width="536" height="362" rx="10" fill="var(--raised)" stroke="var(--border)" />

        {/* Legend */}
        <line x1="28" y1="36" x2="54" y2="36" stroke="var(--accent)" strokeWidth="2.5" />
        <circle cx="41" cy="36" r="4" fill="var(--accent)" />
        <text x="62" y="40" fill="var(--text)" fontSize="11" fontWeight="650">{v.publicLegend} (0.85627)</text>

        <line x1="234" y1="36" x2="260" y2="36" stroke="var(--warm)" strokeWidth="2" strokeDasharray="5 3" />
        <circle cx="247" cy="36" r="3.5" fill="var(--warm)" />
        <text x="268" y="40" fill="var(--text)" fontSize="11" fontWeight="650">{v.privateLegend} (0.81619)</text>

        {/* Plot Canvas */}
        <rect x="62" y="56" width="468" height="254" rx="6" fill="var(--surface)" stroke="var(--soft-border)" />

        {/* Horizontal Y-axis gridlines */}
        {gridTicks.map((tick) => {
          const y = scoreToY(tick);
          return (
            <g key={tick}>
              <line x1="62" y1={y} x2="530" y2={y} stroke="var(--soft-border)" strokeDasharray="3 3" />
              <text x="54" y={y + 4} fill="var(--muted)" fontSize="10" textAnchor="end" style={{ fontVariantNumeric: "tabular-nums" }}>
                {tick.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Official 13:30:00Z Deadline vertical line */}
        <line x1="514" y1="62" x2="514" y2="306" stroke="var(--border)" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="508" y="76" fill="var(--muted)" fontSize="9.5" fontWeight="650" textAnchor="end">{v.deadlineLabel}</text>

        {/* Private Leaderboard dashed line */}
        <polyline fill="none" stroke="var(--warm)" strokeWidth="2.1" strokeDasharray="6 4" points={privPoints} />

        {/* Public Leaderboard solid line */}
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2.8" points={pubPoints} />

        {/* Trajectory Points & Callouts */}
        {KAGGLE_TRAJECTORY.map((pt, idx) => {
          const yPub = scoreToY(pt.pub);
          const yPriv = scoreToY(pt.priv);
          const isFinal = idx === KAGGLE_TRAJECTORY.length - 1;
          return (
            <g key={pt.time}>
              <circle cx={pt.x} cy={yPriv} r={isFinal ? 5 : 3.5} fill="var(--warm)" />
              <circle cx={pt.x} cy={yPub} r={isFinal ? 6 : 4.2} fill="var(--accent)" />
              {isFinal && <circle cx={pt.x} cy={yPub} r="10" fill="none" stroke="var(--accent)" strokeWidth="1.5" />}

              {/* Public score label */}
              {idx < 3 && (
                <text
                  x={pt.x}
                  y={yPub - 11}
                  fill="var(--text)"
                  fontSize="10.5"
                  fontWeight="650"
                  textAnchor="middle"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {pt.pubText}
                </text>
              )}
              {idx === 3 && (
                <>
                  <text x={pt.x - 6} y={yPriv - 10} fill="var(--warm)" fontSize="10" fontWeight="650" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {pt.privText}
                  </text>
                  <text x={pt.x + 8} y={yPub + 18} fill="var(--accent)" fontSize="10.5" fontWeight="700" textAnchor="start" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {pt.pubText}
                  </text>
                </>
              )}
              {isFinal && (
                <>
                  <rect x={pt.x - 74} y={yPub - 24} width="64" height="20" rx="10" fill="var(--accent)" />
                  <text x={pt.x - 42} y={yPub - 10} fill="var(--on-accent)" fontSize="10.5" fontWeight="750" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {pt.pubText}
                  </text>
                  <rect x={pt.x - 74} y={yPriv + 5} width="64" height="20" rx="10" fill="var(--raised)" stroke="var(--warm)" strokeWidth="1.3" />
                  <text x={pt.x - 42} y={yPriv + 19} fill="var(--warm)" fontSize="10.5" fontWeight="750" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {pt.privText}
                  </text>
                </>
              )}

              {/* X-axis step labels */}
              <text x={pt.x} y="326" fill="var(--text)" fontSize="10.5" fontWeight={isFinal ? "700" : "600"} textAnchor="middle">
                {v.stepLabels[idx]}
              </text>
              <text x={pt.x} y="340" fill="var(--muted)" fontSize="9" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
                {pt.time}
              </text>
            </g>
          );
        })}

        {/* Provenance footer strip */}
        <text x="280" y="362" fill="var(--muted)" fontSize="9.5" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
          #59392959 · Apertus v1.5 (8B + 70B) · SPC-0200 QR · R01–R28 · 14 elsinore.sqlite / CH-VAT
        </text>
      </svg>
      <figcaption className={styles.visualCaption}>{v.caption}</figcaption>
    </figure>
  );
}
