/** AI 요청서 본문을 의미가 바뀌지 않는 범위에서 읽기 좋은 줄 구조로 정리한다. */
final class EstimateRequestBodyFormatter
{
    private EstimateRequestBodyFormatter() {}

    static String format(String raw)
    {
        if (raw == null || raw.isBlank())
        {
            return "";
        }

        String decoded = raw
                .replace("\r\n", "\n")
                .replace('\r', '\n')
                .replace("\\n", "\n")
                .replace("\\t", "\t")
                .replace("\\\"", "\"")
                .trim();

        StringBuilder formatted = new StringBuilder();
        for (String rawLine : decoded.split("\n", -1))
        {
            String line = rawLine.trim().replaceAll("[ \\t]{2,}", " ");
            if (!line.isEmpty())
            {
                line = line.replaceAll(
                        "([.!?][\\\"'”’)]*)\\s+",
                        "$1\n"
                );
            }
            formatted.append(line).append('\n');
        }

        return formatted.toString()
                .replaceAll("[ \\t]+\n", "\n")
                .replaceAll("\n[ \\t]+", "\n")
                .replaceAll("\n{3,}", "\n\n")
                .trim();
    }
}
