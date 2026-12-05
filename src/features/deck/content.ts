export type Slide = {
  short: string;
  title: string;
  body: string;
  items: [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  note: string;
};

export type DeckCopy = {
  controls: {
    previous: string;
    next: string;
    slide: string;
    print: string;
    source: string;
    openWorkspace: string;
    contents: string;
  };
  slides: [Slide, Slide, Slide, Slide, Slide];
};

export const englishDeck: DeckCopy = {
  controls: {
    previous: "Previous",
    next: "Next",
    slide: "Slide",
    print: "Print deck",
    source: "Source",
    openWorkspace: "Open workspace",
    contents: "Slides",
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
      short: "Method",
      title: "From a printed field to a payment decision",
      body: "Apertus v1.5 8B reads the visible page. Keeping the register separate preserves the difference between what was printed and what the company knows.",
      items: [
        { value: "01", label: "Render the page and OCR the visible text" },
        { value: "02", label: "Check the supplier against SQLite" },
        { value: "03", label: "Return printed fields and a pay or hold decision" },
      ],
      note: "The invoice pipeline ran in a private Azure development job. An on-premises acceptance test is still due.",
    },
    {
      short: "Controlled trial",
      title: "Separating the register improved eight text cases",
      body: "On the same eight team-authored cases, the joint prompt and the evidence-first pipeline used the same 8B weights. Each case had four fields and one decision.",
      items: [
        { value: "1/8", label: "All fields and decision correct with one joint prompt" },
        { value: "8/8", label: "All fields and decision correct with separate extraction and fixed checks" },
        { value: "4/4", label: "Expected holds caught by the separate pipeline" },
      ],
      note: "This comparison changed the prompt, output contract and decision method together. It measures these eight text cases.",
    },
    {
      short: "PDF replay",
      title: "Two real PDF runs showed where review matters",
      body: "Two team-authored, image-only PDFs passed through OCR, live Apertus inference and SQLite. The payable invoice exposed a missed supplier ID.",
      items: [
        { value: "15/15", label: "Exact fields on the invoice correctly held" },
        { value: "13/15", label: "Exact fields on the payable invoice held in error" },
        { value: "1/2", label: "Correct payment decisions" },
      ],
      note: "Warm PDF-to-CSV time was 17.445 seconds and 21.575 seconds, respectively. Exact field counts include expected empty values.",
    },
    {
      short: "Pilot",
      title: "Test Foster with an accounts-payable team",
      body: "We are seeking a supervised on-premises pilot. Reviewers can inspect field evidence and resolve ambiguous supplier matches before a payment decision.",
      items: [
        { value: "01", label: "Replay held-out supplier PDFs inside the customer network" },
        { value: "02", label: "Track incorrect releases and holds for each language" },
        { value: "03", label: "Compare the weighted field score and balanced decision accuracy" },
      ],
      note: "The fixtures establish the workflow. A production release requires a customer acceptance test and independently scored invoices.",
    },
  ],
};
