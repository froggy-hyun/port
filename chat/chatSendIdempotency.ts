type PendingMessage = {
  clientMessageId: string;
};

const pendingMessages = new Map<string, PendingMessage>();

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, child]) => child !== undefined)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, canonicalize(child)]),
    );
  }
  return value;
}

function pendingKey(scope: string, payload: unknown): string {
  return JSON.stringify([scope, canonicalize(payload)]);
}

/**
 * 성공 응답을 받지 못한 동일 payload 재시도에는 같은 id를 반환한다.
 * 서버 저장 후 응답만 유실된 경우에도 backend idempotency 조회로 한 건만 남는다.
 */
export function acquirePendingClientMessageId(
  scope: string,
  payload: unknown,
  createId: () => string,
): string {
  const key = pendingKey(scope, payload);
  const existing = pendingMessages.get(key);
  if (existing) return existing.clientMessageId;

  const clientMessageId = createId();
  pendingMessages.set(key, { clientMessageId });
  return clientMessageId;
}

export function settlePendingClientMessageId(
  scope: string,
  payload: unknown,
): void {
  pendingMessages.delete(pendingKey(scope, payload));
}

export function isDefinitiveClientMessageFailure(
  status: number | null | undefined,
): boolean {
  return status != null && status >= 400 && status < 500 && status !== 408;
}
