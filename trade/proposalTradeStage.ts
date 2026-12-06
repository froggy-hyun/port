export type ProposalTradeStage =
  | "AWAITING_PAYMENT"
  | "PAYMENT_PROCESSING"
  | "PAYMENT_FAILED"
  | "IN_PROGRESS"
  | "DELIVERED"
  | "REFUND_REQUESTED"
  | "REFUND_PROCESSING"
  | "REFUND_REJECTED"
  | "REFUND_FAILED"
  | "COMPLETED"
  | "CANCELED"
  | "PARTIALLY_CANCELED";

export type ProposalTradeStageView = {
  label: string;
  badgeClassName: string;
};

const STAGE_VIEWS: Record<ProposalTradeStage, ProposalTradeStageView> = {
  AWAITING_PAYMENT: {
    label: "결제 대기",
    badgeClassName: "bg-[#FFF4E5] text-[#B45309]",
  },
  PAYMENT_PROCESSING: {
    label: "결제 확인 중",
    badgeClassName: "bg-[#EEF2FF] text-[#3D5AFE]",
  },
  PAYMENT_FAILED: {
    label: "결제 재시도 필요",
    badgeClassName: "bg-[#FDECEC] text-[#D14343]",
  },
  IN_PROGRESS: {
    label: "작업물 전달 대기",
    badgeClassName: "bg-[#EEF2FF] text-[#3D5AFE]",
  },
  DELIVERED: {
    label: "작업물 검수 중",
    badgeClassName: "bg-[#E8F5E9] text-[#237A45]",
  },
  REFUND_REQUESTED: {
    label: "환불 요청",
    badgeClassName: "bg-[#FFF5E6] text-[#9A5B13]",
  },
  REFUND_PROCESSING: {
    label: "환불 처리 중",
    badgeClassName: "bg-[#FFF5E6] text-[#9A5B13]",
  },
  REFUND_REJECTED: {
    label: "환불 반려",
    badgeClassName: "bg-[#FFF0F0] text-[#A83232]",
  },
  REFUND_FAILED: {
    label: "환불 확인 필요",
    badgeClassName: "bg-[#FFF0F0] text-[#A83232]",
  },
  COMPLETED: {
    label: "거래 완료",
    badgeClassName: "bg-[#E8F5E9] text-[#237A45]",
  },
  CANCELED: {
    label: "환불 완료",
    badgeClassName: "bg-[#F2F4F6] text-[#6B7280]",
  },
  PARTIALLY_CANCELED: {
    label: "부분 환불",
    badgeClassName: "bg-[#F2F4F6] text-[#6B7280]",
  },
};

const KNOWN_STAGES = new Set<ProposalTradeStage>(
  Object.keys(STAGE_VIEWS) as ProposalTradeStage[],
);

export function normalizeProposalTradeStage(
  stage?: string | null,
): ProposalTradeStage | null {
  const normalized = String(stage || "").trim().toUpperCase() as ProposalTradeStage;
  return KNOWN_STAGES.has(normalized) ? normalized : null;
}

/**
 * 제안 채택 여부와 서버가 결제 원장에서 파생한 거래 단계를 한 방식으로 표시한다.
 * 롤링 배포 중 구버전 응답처럼 tradeStage가 빠진 경우에는 진행/완료를 추측하지 않는다.
 */
export function proposalTradeStageView(
  proposalStatus?: string | null,
  tradeStage?: string | null,
): ProposalTradeStageView | null {
  if (String(proposalStatus || "").trim().toUpperCase() !== "CONFIRMED") {
    return null;
  }
  const normalized = normalizeProposalTradeStage(tradeStage);
  if (normalized) return STAGE_VIEWS[normalized];
  return {
    label: "거래 상태 확인",
    badgeClassName: "bg-[#F2F4F6] text-[#6B7280]",
  };
}

export function requestTradeStageView(
  tradeStage?: string | null,
): ProposalTradeStageView | null {
  const normalized = normalizeProposalTradeStage(tradeStage);
  return normalized ? STAGE_VIEWS[normalized] : null;
}
