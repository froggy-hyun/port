export const ESTIMATE_VALIDITY_DAYS = 7;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const ISO_TIMEZONE_SUFFIX = /(Z|[+-]\d{2}:\d{2})$/i;

export type EstimateValidity = {
  status?: string | null;
  expiresAt?: string | null;
};

function upperStatus(status?: string | null): string {
  return String(status || "").trim().toUpperCase();
}

export function estimateExpiryTime(expiresAt?: string | null): number | null {
  if (!expiresAt) return null;
  // 구버전 응답의 LocalDateTime도 브라우저 현지 시간이 아닌 한국 표준시로 해석한다.
  const normalized = ISO_TIMEZONE_SUFFIX.test(expiresAt)
    ? expiresAt
    : `${expiresAt}+09:00`;
  const timestamp = new Date(normalized).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function isEstimateExpired(
  estimate?: EstimateValidity | null,
  now: number = Date.now(),
): boolean {
  if (!estimate) return false;

  const status = upperStatus(estimate.status);
  if (status === "EXPIRED") return true;
  if (status !== "OFFERED") return false;

  const expiresAt = estimateExpiryTime(estimate.expiresAt);
  return expiresAt != null && expiresAt <= now;
}

export function formatEstimateExpiry(expiresAt?: string | null): string | null {
  const timestamp = estimateExpiryTime(expiresAt);
  if (timestamp == null) return null;

  // 기기 타임존과 무관하게 플랫폼 기준 시각(Asia/Seoul)으로 표시한다.
  const date = new Date(timestamp + KST_OFFSET_MS);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hour = String(date.getUTCHours()).padStart(2, "0");
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  const second = String(date.getUTCSeconds()).padStart(2, "0");
  return `${year}.${month}.${day} ${hour}:${minute}:${second}까지`;
}

export function estimateHistoryStatusLabel(status?: string | null): string {
  switch (upperStatus(status)) {
    case "PAID":
      return "결제 완료";
    case "CONFIRMED":
      return "확정 완료";
    case "CANCELED":
      return "견적 취소";
    default:
      return "이전 견적";
  }
}
