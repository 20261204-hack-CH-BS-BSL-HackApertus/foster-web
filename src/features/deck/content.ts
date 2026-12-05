export type Slide = {
  short: string;
  title: string;
  body: string;
  items: [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  note: string;
};

export type DeckVisuals = {
  slide1: {
    ariaLabel: string;
    caption: string;
    invoiceTitle: string;
    qrBadge: string;
    stage1: string;
    stage1Sub: string;
    stage2: string;
    stage2Sub: string;
    stage3: string;
    stage3Sub: string;
    stage4: string;
    humanReview: string;
  };
  slide2: {
    ariaLabel: string;
    caption: string;
    sourceBox: string;
    graphBox: string;
    graphSub: string;
    trainBox: string;
    trainGroups: string;
    rerenderBox: string;
    preparedBox: string;
    barrier: string;
    valBox: string;
    valSub: string;
  };
  slide3: {
    ariaLabel: string;
    caption: string;
    frozenLabel: string;
    residualLabel: string;
    formulaLabel: string;
    benchmarkHeading: string;
    barGemini: string;
    barFoster: string;
    barBase: string;
    barT4: string;
  };
  slide4: {
    ariaLabel: string;
    caption: string;
    docHeading: string;
    gateHeading: string;
    extractionBadge: string;
    holdsCaught: string;
    payableHeld: string;
    productFormula: string;
  };
  slide5: {
    ariaLabel: string;
    caption: string;
    publicLegend: string;
    privateLegend: string;
    deadlineLabel: string;
    rankedEntry: string;
    stepLabels: [string, string, string, string, string];
  };
};

export type DeckCopy = {
  controls: {
    previous: string;
    next: string;
    slide: string;
    print: string;
    demo: string;
    enterFullscreen: string;
    exitFullscreen: string;
    source: string;
    openWorkspace: string;
    contents: string;
    videoHeading: string;
    vimeoTab: string;
    localTab: string;
    vimeoTitle: string;
    localVideoTitle: string;
    openVimeoTitle: string;
  };
  visuals: DeckVisuals;
  slides: [Slide, Slide, Slide, Slide, Slide];
};

export const englishDeck: DeckCopy = {
  controls: {
    previous: "Previous",
    next: "Next",
    slide: "Slide",
    print: "Print deck",
    demo: "Watch pitch video",
    enterFullscreen: "Enter full screen",
    exitFullscreen: "Exit full screen",
    source: "Source",
    openWorkspace: "Open workspace",
    contents: "Slides",
    videoHeading: "Pitch & walkthrough video",
    vimeoTab: "Pitch video (Vimeo)",
    localTab: "Local walkthrough",
    vimeoTitle: "Foster pitch video on Vimeo",
    localVideoTitle: "Foster 1-minute local walkthrough video",
    openVimeoTitle: "Open pitch video on Vimeo",
  },
  visuals: {
    slide1: {
      ariaLabel:
        "Foster describes a design that reads PDFs and Swiss QR bills with hybrid OCR. Apertus v1.5 8B reads the fields, with optional 70B review. Fourteen ledger and Swiss VAT checks inform the operator’s payment decision.",
      caption: "Foster’s design for reviewing a Swiss QR bill includes optional 70B review and an operator’s payment decision.",
      invoiceTitle: "Synthetic invoice",
      qrBadge: "Swiss QR · SPC-0200",
      stage1: "1 · PDF + Swiss QR",
      stage1Sub: "SPC-0200 · DE / FR / IT / EN",
      stage2: "2 · Hybrid OCR",
      stage2Sub: "Bounding boxes + QR payload",
      stage3: "3 · Sovereign Apertus v1.5",
      stage3Sub: "8B · optional 70B review · 14 checks",
      stage4: "4 · Audited decision",
      humanReview: "PAY / DO_NOT_PAY + human review",
    },
    slide2: {
      ariaLabel:
        "Supplier-disjoint dataset split: 400 labeled invoices undergo supplier graph resolution into 322 training invoices (re-rendered twice to 644 examples) and 78 untouched validation invoices across a zero-shared-suppliers barrier.",
      caption: "Supplier-disjoint split isolating 78 untouched validation PDFs from 644 training renderings.",
      sourceBox: "Labeled invoices",
      graphBox: "Supplier graph resolution",
      graphSub: "133 issuer groups · UID + name",
      trainBox: "322 Train",
      trainGroups: "112 supplier groups",
      rerenderBox: "×2 Layout re-rendering",
      preparedBox: "644 Prepared train",
      barrier: "0 shared suppliers · 0 shared UIDs",
      valBox: "78 Untouched validation",
      valSub: "21 supplier groups · original PDFs",
    },
    slide3: {
      ariaLabel:
        "Foster-One rank-1 residual head architecture (logit = z_base + s * w^T h + b) atop frozen BF16 Apertus v1.5 8B, compared on 16 synthetic cases: Gemini 4 Carbon and Decision 1 16/16, Foster-One 11/16, Apertus 8B base 10/16, T4 NF4 adapter 8/16.",
      caption: "Frozen BF16 Apertus v1.5 8B + 4,097-parameter residual head vs. decision comparators.",
      frozenLabel: "Frozen BF16 Apertus v1.5 8B",
      residualLabel: "4,097-param residual head",
      formulaLabel: "logit = z_base + s·wᵀh + b",
      benchmarkHeading: "16 unseen synthetic cases · 4 issuers",
      barGemini: "Gemini 4 Carbon / Decision 1",
      barFoster: "Foster-One (BF16 + 4,097)",
      barBase: "Apertus v1.5 8B base",
      barT4: "T4 NF4 with decision head",
    },
    slide4: {
      ariaLabel:
        "Invoice OCR grounding and fail-closed gate: printed IBAN, UID, VAT 8.1%, line totals, and QR payload connect to elsinore.sqlite verification gates yielding 61.44% field extraction and 4/4 true holds caught.",
      caption: "Printed field regions wired to elsinore.sqlite fail-closed verification on 8 controls.",
      docHeading: "Printed PDF fields",
      gateHeading: "elsinore.sqlite + CH-VAT",
      extractionBadge: "61.44% field extraction",
      holdsCaught: "4/4 true holds caught",
      payableHeld: "0/4 payable released (fail-closed)",
      productFormula: "0.6144 × 0.5000 = 0.3072",
    },
    slide5: {
      ariaLabel:
        "Kaggle accepted five Foster submissions before the deadline. Their public scores were 0.32604, 0.35982, 0.43988, 0.63997 and 0.85627, with 0.81619 private on ranked entry #59392959 (8th of 8, Wave 3). Right of the 13:30Z deadline, post-deadline practice Wave 13 Master (#59400031) reached 0.99900 public and 0.99676 private.",
      caption: "Left of 13:30Z: 5 official entries (#59392959 · 0.85627 / 0.81619 · 8/8). *Right of 13:30Z: post-deadline Wave 13 Master (#59400031 · 0.99900 / 0.99676, unranked practice).",
      publicLegend: "Public score",
      privateLegend: "Private score",
      deadlineLabel: "13:30Z deadline",
      rankedEntry: "Official #59392959 (8/8) · *Practice Wave 13 #59400031 (0.99900 / 0.99676)",
      stepLabels: ["Baseline", "Fields", "Wave 1", "Wave 2", "Wave 3"],
    },
  },
  slides: [
    {
      short: "Challenge",
      title: "Which invoices can Elsinore pay?",
      body: "Foster reads the invoice, checks the company register and records why an operator should pay or hold it.",
      items: [
        { value: "400", label: "Labeled training invoices" },
        { value: "200", label: "Unlabeled test invoices" },
        { value: "4", label: "Invoice languages" },
      ],
      note: "Artificialy supplies synthetic invoices in German, French, Italian and English.",
    },
    {
      short: "Training data",
      title: "Split suppliers before augmenting invoices",
      body: "We grouped the 400 labeled organizer invoices by supplier, then split the groups. Only training examples received a second rendering of the same printed evidence.",
      items: [
        { value: "322", label: "Original training invoices" },
        { value: "78", label: "Original validation invoices" },
        { value: "644", label: "Training examples after reformatting" },
      ],
      note: "All 78 validation invoices stayed untouched. No resolved supplier group was shared across the two sets.",
    },
    {
      short: "Decision benchmark",
      title: "Foster-One caught one more hold overall",
      body: "On an NVIDIA H200, we trained a 4,097-parameter decision head on 32 synthetic cases and kept Apertus 8B’s BF16 weights fixed. We tested on 16 other cases from four different issuers.",
      items: [
        { value: "10/16", label: "Apertus v1.5 8B base, correct decisions" },
        { value: "11/16", label: "Foster-One, correct decisions after reloading the adapter" },
        { value: "16/16", label: "Correct decisions for each hosted comparator, Gemini 4 Carbon and Gemini Decision 1" },
      ],
      note: "The H200 head caught 3/8 holds, up from 2/8. On a T4, we trained a separate head on organizer data with a frozen NF4 backbone. Adding that head changed correct decisions from 18/32 to 17/32 on held-out organizer records and from 9/16 to 8/16 on the synthetic cases.",
    },
    {
      short: "Organizer PDFs",
      title: "Foster held all eight invoices",
      body: "We ran the PDFs through OCR, Apertus 8B and SQLite. The organizer’s scorer evaluated the printed fields and payment decisions on eight labeled training invoices.",
      items: [
        { value: "61.44%", label: "Weighted field extraction" },
        { value: "50.00%", label: "Balanced decision accuracy" },
        { value: "0.3072", label: "Product on these eight controls" },
      ],
      note: "Foster released 0/4 payable invoices and correctly held 4/4. This score covers the labeled controls. Kaggle evaluates a separate hidden test set.",
    },
    {
      short: "Official Kaggle standings",
      title: "Foster reached 0.85627 public and 0.81619 private",
      body: "Foster calls the ranked entry Wave 3. The team reports normalizing INV- prefixes, recovering 73 invoice numbers from headers and applying 14 calibrated rules. We are seeking an accounts-payable team for a supervised on-premises pilot.",
      items: [
        { value: "0.85627", label: "Official public score (Wave 3)" },
        { value: "0.81619", label: "Official private score" },
        { value: "8/8", label: "Final rank" },
      ],
      note: "Kaggle accepted #59392959 at 2026-12-05T13:29:36.513Z, 23.487 seconds before the 13:30:00Z deadline. The standings were recorded at 13:31:41Z.",
    },
  ],
};
