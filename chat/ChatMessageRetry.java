import java.util.Optional;
import java.util.function.Consumer;

public final class ChatMessageRetry {
    @FunctionalInterface
    public interface MessageLookup<T> {
        Optional<T> find(String conversationId, String senderId, String clientMessageId);
    }

    // 저장된 메시지가 있으면 같은 본문인지 검증한 뒤 재사용한다.
    public static <T> Optional<T> findExistingMessage(
            String conversationId,
            String senderId,
            String rawClientMessageId,
            MessageLookup<T> lookup,
            Consumer<T> verifySamePayload
    ) {
        String clientMessageId = normalizeClientMessageId(rawClientMessageId);
        if (clientMessageId == null) {
            return Optional.empty();
        }

        Optional<T> existing = lookup.find(conversationId, senderId, clientMessageId);
        existing.ifPresent(verifySamePayload);
        return existing;
    }

    private static String normalizeClientMessageId(String raw)
    {
        if (raw == null)
        {
            return null;
        }
        String normalized = raw.trim();
        return normalized.isEmpty() ? null : normalized;
    }
}
