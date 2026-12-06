export type ChatScrollContainer = Pick<
  HTMLElement,
  "scrollHeight" | "scrollTo" | "scrollTop"
>;

/**
 * 최초 카드 높이를 결정하는 보조 조회가 모바일 네트워크에서 영구 대기하지
 * 않도록 제한한다. 제한에 도달하면 각 요청의 catch 경로가 실패 UI를 확정한다.
 */
export const INITIAL_CHAT_LAYOUT_REQUEST_TIMEOUT_MS = 8_000;

export function withInitialChatLayoutTimeout<T>(
  request: Promise<T>,
  timeoutMs = INITIAL_CHAT_LAYOUT_REQUEST_TIMEOUT_MS,
  abortRequest?: () => void,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      abortRequest?.();
      reject(new Error("Initial chat layout request timed out"));
    }, timeoutMs);

    request.then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * 채팅 목록 내부에서만 하단으로 이동한다.
 *
 * 하단 sentinel의 scrollIntoView를 사용하면 iOS Safari/WebView가 #app-scroll 또는
 * document까지 함께 움직일 수 있으므로, 반드시 실제 채팅 스크롤 컨테이너를 직접
 * 조작한다.
 */
export function scrollChatContainerToBottom(
  container: ChatScrollContainer,
  behavior: ScrollBehavior = "auto",
): void {
  if (behavior === "smooth") {
    container.scrollTo({ top: container.scrollHeight, behavior });
    return;
  }

  container.scrollTop = container.scrollHeight;
}

type ChatResizePinState = {
  previousScrollHeight: number;
  nextScrollHeight: number;
  initialBottomReady: boolean;
  userScrolledAway: boolean;
};

/**
 * 비동기로 거래 카드의 내용이 늘어나도, 사용자가 바닥을 보고 있던 경우에만
 * 하단 고정을 유지한다. 사용자가 직접 과거 메시지를 보는 중이면 절대 끌어내리지 않는다.
 */
export function shouldKeepChatPinnedAfterResize({
  previousScrollHeight,
  nextScrollHeight,
  initialBottomReady,
  userScrolledAway,
}: ChatResizePinState): boolean {
  return (
    initialBottomReady &&
    previousScrollHeight > 0 &&
    nextScrollHeight !== previousScrollHeight &&
    !userScrolledAway
  );
}

const ESTIMATE_LAYOUT_CONTENT_TYPES = new Set([
  "SYSTEM_ESTIMATE_CONFIRM_REQUEST_CARD",
  "SYSTEM_ESTIMATE_CONFIRMED_CARD",
  "SYSTEM_PAYMENT_COMPLETED_CARD",
  "SYSTEM_DELIVERY_COMPLETED_CARD",
  "SYSTEM_PURCHASE_CONFIRMED_CARD",
]);

const PAYMENT_LAYOUT_CONTENT_TYPES = new Set([
  "SYSTEM_PAYMENT_COMPLETED_CARD",
  "SYSTEM_DELIVERY_COMPLETED_CARD",
]);

const TEST_PAYMENT_LAYOUT_CONTENT_TYPES = new Set([
  "SYSTEM_ESTIMATE_CONFIRMED_CARD",
]);

const REFUND_LAYOUT_CONTENT_TYPES = new Set([
  "SYSTEM_REFUND_REQUEST_CARD",
  "SYSTEM_REFUND_COMPLETED_CARD",
  "SYSTEM_REFUND_REJECTED_CARD",
  "SYSTEM_REFUND_WITHDRAWN_CARD",
]);

export type InitialChatLayoutDependencies = {
  needsEstimateStatus: boolean;
  needsPaymentStatus: boolean;
  needsTestPaymentStatus: boolean;
  needsRefundState: boolean;
};

/**
 * 최초 표시 높이가 서버 상태에 따라 달라지는 거래 카드를 찾는다.
 *
 * 이 카드들을 상태 조회 전에 먼저 그리면 loading 안내가 버튼 영역으로 교체되면서
 * 모바일 하단이 뒤늦게 움직인다.
 */
export function initialChatLayoutDependencies(
  contentTypes: ReadonlyArray<string | null | undefined>,
): InitialChatLayoutDependencies {
  let needsEstimateStatus = false;
  let needsPaymentStatus = false;
  let needsTestPaymentStatus = false;
  let needsRefundState = false;

  for (const contentType of contentTypes) {
    if (!contentType) continue;
    if (ESTIMATE_LAYOUT_CONTENT_TYPES.has(contentType)) {
      needsEstimateStatus = true;
    }
    if (PAYMENT_LAYOUT_CONTENT_TYPES.has(contentType)) {
      needsPaymentStatus = true;
    }
    if (TEST_PAYMENT_LAYOUT_CONTENT_TYPES.has(contentType)) {
      needsTestPaymentStatus = true;
    }
    if (REFUND_LAYOUT_CONTENT_TYPES.has(contentType)) {
      needsRefundState = true;
    }
  }

  return {
    needsEstimateStatus,
    needsPaymentStatus,
    needsTestPaymentStatus,
    needsRefundState,
  };
}

type InitialChatLayoutState = {
  conversationSideKnown: boolean;
  initialHistorySettled: boolean;
  messageCount: number;
  dependencies: InitialChatLayoutDependencies;
  estimateStatus: "idle" | "loading" | "loaded" | "failed";
  paymentStatusLoaded: boolean;
  paymentStatusFailed: boolean;
  testPaymentStatusSettled: boolean;
  refundStatusSettled: boolean;
  refundDerivedStateSettled: boolean;
};

/**
 * 상태 의존 카드의 최종 높이를 알기 전에는 최초 메시지 목록을 노출하지 않는다.
 * loaded뿐 아니라 failed도 오류 UI의 최종 높이가 확정된 terminal 상태다.
 */
export function shouldRevealInitialChatMessages({
  conversationSideKnown,
  initialHistorySettled,
  messageCount,
  dependencies,
  estimateStatus,
  paymentStatusLoaded,
  paymentStatusFailed,
  testPaymentStatusSettled,
  refundStatusSettled,
  refundDerivedStateSettled,
}: InitialChatLayoutState): boolean {
  if (
    !conversationSideKnown ||
    !initialHistorySettled ||
    messageCount <= 0
  ) {
    return false;
  }

  const estimateSettled =
    estimateStatus === "loaded" || estimateStatus === "failed";
  if (dependencies.needsEstimateStatus && !estimateSettled) return false;

  const paymentSettled = paymentStatusLoaded || paymentStatusFailed;
  if (dependencies.needsPaymentStatus && !paymentSettled) return false;

  if (
    dependencies.needsTestPaymentStatus &&
    !testPaymentStatusSettled
  ) {
    return false;
  }

  if (
    dependencies.needsRefundState &&
    (!refundStatusSettled || !refundDerivedStateSettled)
  ) {
    return false;
  }

  return true;
}
