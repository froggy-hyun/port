export type AgencyProposalStatus =
  | "WAITING"
  | "CHATTING"
  | "CONFIRMED"
  | "CANCELED"
  | "NOT_SELECTED"
  | "EXPIRED"
  | "RESTRICTED";

export type AgencyProposalDisplayStatus = AgencyProposalStatus;

/**
 * 모집 의뢰가 취소되면 아직 검토 중이던 제안도 더 이상 대기 상태가 아니다.
 *
 * 상담이나 거래가 이미 시작된 제안은 의뢰 모집 상태와 별도의 이력이므로 원래
 * 상태를 유지한다. 이 해석을 화면에서 적용하면 과거 데이터의 proposal row가
 * WAITING으로 남아 있어도 취소된 의뢰를 다시 "대기중"으로 표시하지 않는다.
 */
export function agencyProposalDisplayStatus(
  requestStatus?: string | null,
  proposalStatus?: AgencyProposalStatus | null,
): AgencyProposalDisplayStatus | null {
  if (
    String(requestStatus || "").trim().toUpperCase() === "CANCELED" &&
    proposalStatus === "WAITING"
  ) {
    return "CANCELED";
  }

  return proposalStatus ?? null;
}
