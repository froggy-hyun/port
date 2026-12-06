export function normalizeEstimateRequestText(
  body: string | null | undefined,
  additionalNote: string | null | undefined,
) {
  return {
    body: body ?? "",
    additionalNote: additionalNote?.trim() ?? "",
  };
}

/**
 * AI가 한 문단으로 돌려준 요청 내용도 미리보기에서는 문장 단위로 읽히게 한다.
 * 사용자가 이미 만든 줄바꿈은 유지하고, 글자 수를 기준으로 문장을 자르지 않는다.
 */
export function formatAiEstimateRequestBody(
  body: string | null | undefined,
): string {
  const decoded = (body ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .trim();

  if (!decoded) return "";

  const formattedLines = decoded.split("\n").map((line) =>
    line
      .trim()
      .replace(/[ \t]{2,}/g, " ")
      .replace(/([.!?]["'”’)]*)\s+/gu, "$1\n"),
  );

  return formattedLines
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
