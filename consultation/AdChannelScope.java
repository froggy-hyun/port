import java.util.regex.Pattern;

public final class AdChannelScope {
    private static final int REGEX_FLAGS =
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE;

    private static final Pattern ONLY_CONTEXT = Pattern.compile(
            "^\\s*(?:은|는|을|를|도)?\\s*(?:만|만으로)"
                    + "(?!\\s*아니라)"
                    + "|^\\s*(?:은|는|을|를|도)?\\s*"
                    + "(?:광고|캠페인|채널)\\s*(?:만|만으로)"
                    + "(?!\\s*아니라)",
            REGEX_FLAGS
    );

    // 채널명 바로 뒤에서 선택 대상을 한 채널로 좁히는 표현을 찾는다.
    public static boolean restrictsToMentionedChannel(String textAfterChannel) {
        return textAfterChannel != null && ONLY_CONTEXT.matcher(textAfterChannel).find();
    }
}
