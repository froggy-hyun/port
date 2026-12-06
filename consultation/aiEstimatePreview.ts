const AI_PROFILE_SUBMIT = "SUBMIT_CONSULTATION_PROFILE:";
const AI_PROFILE_CONFIRM = "이 정보로 견적서 보기";


export const AI_ESTIMATE_PREVIEW_ACTION = "OPEN_ESTIMATE_PREVIEW";

type EstimatePreviewMessage = {
  sender?: string | null;
  contentType?: string | null;
  content?: string | null;
};

export function isModalOnlyAiEstimatePreviewCard(
  message: EstimatePreviewMessage,
): boolean {
  if (
    message.sender !== "AI"
    || message.contentType !== "SYSTEM_ESTIMATE_REQUEST_CARD"
    || !message.content
  ) return false;

  try {
    return JSON.parse(message.content)?.presentation === "MODAL_ONLY";
  } catch {
    return false;
  }
}

export function isAiEstimatePreviewControlMessage(
  message: EstimatePreviewMessage,
): boolean {
  return (
    message.sender !== "AI"
    && message.contentType === "TEXT"
    && message.content?.trim() === AI_ESTIMATE_PREVIEW_ACTION
  ) || isModalOnlyAiEstimatePreviewCard(message);
}

/**
 * 미리보기 액션의 서버 응답 카드가 도착한 순간에만 모달을 연다.
 * 사용자가 "없어요"라고 답한 경우에는 카드를 채팅에 남기고 자동으로
 * 모달을 열지 않아 제출·추가 정보 입력 중 원하는 동작을 고를 수 있다.
 */
export function shouldOpenAiEstimatePreview(
  requestedAction: string | null | undefined,
  responseMessages: EstimatePreviewMessage[],
): boolean {
  return (requestedAction?.trim() === AI_ESTIMATE_PREVIEW_ACTION
      || requestedAction?.trim() === AI_PROFILE_CONFIRM
      || requestedAction?.startsWith(AI_PROFILE_SUBMIT) === true)
    && responseMessages.some(
      (message) => isModalOnlyAiEstimatePreviewCard(message),
    );
}
