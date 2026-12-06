import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

public final class QuoteCompletionIntent {
    private static final Pattern EXIT_DIRECTIVE = Pattern.compile(
            "(?:"
                    + "^(?:그냥|알아서)\\s*"
                    + "(?:(?:이대로|지금까지(?:의)?\\s*내용으로)\\s*)?"
                    + "(?:견적(?:서)?\\s*)?"
                    + "(?:작성|정리|완성|요청|진행|만들|써)"
                    + "(?:해\\s*줘|해주세요|해줘|할게|할래|하자|해)?"
                    + "\\s*[.!?]?$"
                    + "|^(?:(?:이대로|현재\\s*정보로|"
                    + "지금까지(?:의)?\\s*내용으로)\\s*)?"
                    + "(?:견적(?:서)?\\s*)"
                    + "(?:써\\s*줘|써주세요|작성(?:해\\s*줘|해주세요|해줘)|"
                    + "만들(?:어\\s*줘|어주세요)|완성(?:해\\s*줘|해주세요))"
                    + "\\s*[.!?]?$"
                    + "|^(?:현재\\s*정보로|"
                    + "지금까지(?:의)?\\s*내용으로)\\s*"
                    + "(?:작성|정리|완성|진행)"
                    + "(?:해\\s*줘|해주세요|해줘)?\\s*[.!?]?$"
                    + "|더\\s*(?:이상\\s*)?(?:묻|물어보)\\S*\\s*"
                    + "(?:말고|마|않)"
                    + "|(?:질문|상담)\\s*(?:그만|중단|끝)"
                    + "|이\\s*정도로\\s*(?:작성|정리|완성|진행)"
                    + "|^(?:(?:질문|상담)(?:이|을)?\\s*)?"
                    + "(?:너무\\s*)?(?:많\\S*\\s*)?"
                    + "귀찮(?:아|아요|네|네요|습니다|음)?"
                    + "(?:\\s*(?:그만|작성|정리|진행)"
                    + "(?:해\\s*줘|해주세요|해줘)?)?\\s*[.!?]?$"
                    + ")",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    // 사용자가 질문을 마치고 초안을 요청했는지 판정한다.
    public static boolean wantsToFinish(String raw)
    {
        String text = normalizeText(raw);
        return !text.isEmpty() && EXIT_DIRECTIVE.matcher(text).find();
    }

    private static String normalizeText(String raw)
    {
        return Optional.ofNullable(raw)
                .orElse("")
                .trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", " ");
    }
}
