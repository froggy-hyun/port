import java.util.LinkedHashMap;
import java.util.Map;

public final class QuotePreviewCard {
    // 상담 카드에 표시 방식을 표시해 채팅과 미리보기에서 같은 초안을 쓴다.
    public static Map<String, Object> payload(String title, String body, boolean modalOnly) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("title", title);
        payload.put("body", body);
        if (modalOnly) {
            payload.put("presentation", "MODAL_ONLY");
        }
        return payload;
    }
}
