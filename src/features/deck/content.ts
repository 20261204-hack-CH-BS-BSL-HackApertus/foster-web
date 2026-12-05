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
    demo: string;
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
    demo: "Watch 1-minute demo",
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
      body: "On an NVIDIA H200, we fitted a 4,097-parameter adapter to frozen BF16 Apertus using 32 synthetic cases. We tested on 16 other cases from four different issuers.",
      items: [
        { value: "10/16", label: "Apertus v1.5 8B base, correct decisions" },
        { value: "11/16", label: "Foster-One, correct decisions after reloading the adapter" },
        { value: "16/16", label: "Correct decisions for each hosted comparator, Gemini 4 Carbon and Gemini Decision 1" },
      ],
      note: "H200 holds caught rose from 2/8 to 3/8. A separate NF4 adapter trained on organizer data on a T4 fell from 18/32 to 17/32 on held-out organizer records and from 9/16 to 8/16 on the same synthetic cases.",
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
      note: "Kaggle scores printed-field extraction and payment decisions together. The figures in this pitch are internal measurements.",
    },
  ],
};
