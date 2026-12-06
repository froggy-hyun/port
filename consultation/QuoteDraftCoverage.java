import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

public final class QuoteDraftCoverage {
    // 상담에서 받은 요청이 초안에 이미 반영됐는지 확인한다.
    public boolean sourceDetailCoveredByDraft(
            String body,
            String sourceDetail
    )
    {
        String normalizedBody = Optional.ofNullable(body)
                .orElse("")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^가-힣a-z0-9]+", " ")
                .trim();
        String normalizedSource = Optional.ofNullable(sourceDetail)
                .orElse("")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^가-힣a-z0-9]+", " ")
                .trim();
        if (normalizedSource.isEmpty()
                || normalizedBody.contains(normalizedSource))
        {
            return true;
        }
        if (normalizedBody.length() < 60)
        {
            return false;
        }

        List<String> tokens = Arrays.stream(
                        normalizedSource.split("\\s+")
                )
                .map(String::trim)
                .filter(token -> token.length() >= 2)
                .map(this::normalizeSourceCoverageToken)
                .filter(token -> token.length() >= 2)
                .filter(token -> !isSourceCoverageNoise(token))
                .distinct()
                .toList();
        if (tokens.size() < 3)
        {
            return false;
        }
        long covered = tokens.stream()
                .filter(normalizedBody::contains)
                .count();
        if (tokens.size() < 6)
        {
            return covered == tokens.size();
        }
        return covered * 10 >= tokens.size() * 8L;
    }

    private String normalizeSourceCoverageToken(String raw)
    {
        String token = Optional.ofNullable(raw)
                .orElse("")
                .trim();
        String stripped = token
                .replaceFirst(
                        "(?:했습니다|했어요|했고|했으며|합니다|해요|"
                                + "하고|하며)$",
                        ""
                )
                .replaceFirst(
                "(?:에게서|에게|한테|께서|에서|으로|까지|부터|"
                        + "처럼|보다|이라도|이고요|이며|이고|"
                        + "은|는|이|가|을|를|의|에|로|과|와|도)$",
                ""
                );
        return stripped.length() >= 2 ? stripped : token;
    }

    private boolean isSourceCoverageNoise(String token)
    {
        if (Set.of(
                "마케팅", "견적", "요청", "요청합니다",
                "원합니다", "원해요", "싶어요", "싶어서",
                "있습니다", "합니다", "그리고", "하지만",
                "같이", "함께", "모두", "전부",
                "위해서", "대한", "구체적으로", "자세히",
                "알려주세요", "맡기고", "맡겨주세요",
                "맡겨줘", "맡겨", "진행하고", "진행해요",
                "늘려줘", "높여줘", "올려줘", "키워줘",
                "확대해줘", "증가시켜줘", "개선해줘"
        ).contains(token))
        {
            return true;
        }
        return Pattern.compile(
                "^(?:맡기|맡겨|요청하|진행하|운영하|작성하|"
                        + "알려주|해주|원하|바라|늘려|높여|"
                        + "올려|키워|확대해|증가시켜|개선해).*$"
        ).matcher(token).matches();
    }
}
