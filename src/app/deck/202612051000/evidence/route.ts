import evidence from "@/features/deck/evidence.json";

export function GET(request: Request) {
  const experiment = new URL(request.url).searchParams.get("experiment");
  if (experiment === "text" || experiment === "pdf" || experiment === "dataset" || experiment === "decisions") {
    return Response.json(evidence[experiment]);
  }
  return Response.json(evidence);
}
