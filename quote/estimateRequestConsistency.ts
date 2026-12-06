export type EstimateRequestConsistencyInput = {
  title?: string | null;
  body?: string | null;
  additionalNote?: string | null;
  budget?: string | null;
  period?: string | null;
  desiredAds?: string[] | null;
};

type Range = { min: number; max: number };

const DURATION_UNIT = "(?:일|주|개월|달|년)";
const DURATION_RANGE =
  `[0-9]+\\s*${DURATION_UNIT}?\\s*(?:~|-|부터)\\s*[0-9]+\\s*${DURATION_UNIT}`;
const DURATION_SINGLE = `[0-9]+\\s*${DURATION_UNIT}`;
const DURATION_EXPRESSION =
  `(?:${DURATION_RANGE}|${DURATION_SINGLE})\\s*(?:(?:이내|내|이하|이상|초과))?`;

const AMOUNT_UNIT = "(?:억|만|천)?";
const AMOUNT_SINGLE = `[0-9][0-9,.]*\\s*${AMOUNT_UNIT}\\s*원`;
const AMOUNT_RANGE =
  `[0-9][0-9,.]*\\s*${AMOUNT_UNIT}\\s*(?:원\\s*)?` +
  `(?:~|-|부터)\\s*[0-9][0-9,.]*\\s*${AMOUNT_UNIT}\\s*원`;
const AMOUNT_EXPRESSION =
  `(?:${AMOUNT_RANGE}|${AMOUNT_SINGLE})\\s*(?:(?:이내|이하|이상|초과))?`;

const REQUIRED_WHEN_MENTIONED = new Set([
  "SEARCH_ADS",
  "DISPLAY_ADS",
  "INFLUENCER",
  "OUTDOOR_OOH",
  "EVENT_EXPO",
  "APP_MARKETING",
  "B2B_MARKETING",
  "SOCIAL",
  "INSTAGRAM",
  "YOUTUBE",
  "BLOG_CAFE",
  "PLACE",
  "LIVE_COMMERCE",
  "MUSIC_MARKETING",
  "OFFLINE_ADS",
]);

const REQUIRED_IN_EXPLICIT_CONTEXT = new Set([
  "BRANDING",
  "PERFORMANCE",
  "VIDEO_PHOTO",
  "CONTENTS",
  "PR",
  "MARKET_RESEARCH",
]);

const ACTIVITY_TERMS: Record<string, string[]> = {
  BRANDING: ["브랜딩", "브랜드 구축", "브랜드 리뉴얼"],
  PERFORMANCE: [
    "퍼포먼스",
    "성과형 광고",
    "전환 광고",
    "roas",
    "스마트스토어",
    "capi 설정",
    "capi 구축",
    "capi 연동",
    "capi 진단",
    "capi 점검",
    "capi 개선",
    "conversion api",
    "전환 api",
    "픽셀 설정",
    "픽셀 구축",
    "픽셀 연동",
    "픽셀 진단",
    "픽셀 점검",
    "픽셀 개선",
    "전환 추적 설정",
    "전환추적 설정",
    "전환 추적 연동",
    "전환 추적 진단",
    "전환 추적 점검",
    "전환 추적 개선",
    "랜딩페이지 개선",
    "랜딩 페이지 개선",
    "랜딩페이지 최적화",
    "랜딩 페이지 최적화",
    "랜딩페이지 성과 개선",
    "랜딩 페이지 성과 개선",
    "상세페이지 개선",
    "상세 페이지 개선",
    "상세페이지 최적화",
    "상세 페이지 최적화",
    "상세페이지 전환 개선",
    "상세 페이지 전환 개선",
    "상세페이지 성과 개선",
    "상세 페이지 성과 개선",
  ],
  VIDEO_PHOTO: ["영상·사진", "영상/사진", "영상", "사진", "숏폼", "촬영"],
  CONTENTS: ["콘텐츠", "컨텐츠", "콘텐츠 마케팅", "컨텐츠 마케팅"],
  PR: [
    "언론 홍보", "보도자료",
    "pr 마케팅", "pr 대행", "pr 홍보", "pr 캠페인",
    "pr마케팅", "pr대행", "pr홍보", "pr캠페인", "pr",
  ],
  SOCIAL: [
    "소셜 미디어", "소셜미디어", "sns 마케팅", "sns 광고", "sns 운영",
    "소셜", "메타 광고", "페이스북", "페북", "틱톡",
  ],
  SEARCH_ADS: ["검색광고", "검색 광고", "키워드 광고", "네이버 광고", "구글 광고"],
  DISPLAY_ADS: [
    "디스플레이광고", "디스플레이 광고", "배너 광고", "gdn광고", "gdn",
    "카카오모먼트", "카카오 광고", "카카오 비즈보드", "당근",
  ],
  INFLUENCER: ["인플루언서", "체험단"],
  OUTDOOR_OOH: ["옥외광고", "옥외 광고", "옥외/ooh", "ooh 광고", "ooh광고", "ooh"],
  EVENT_EXPO: ["이벤트/박람회", "이벤트 대행", "이벤트 기획", "행사 대행", "행사 기획", "박람회", "전시회"],
  APP_MARKETING: ["앱 마케팅", "앱 광고", "앱 설치 광고", "cpi 광고"],
  B2B_MARKETING: ["b2b 마케팅", "b2b 광고"],
  MARKET_RESEARCH: ["시장 조사", "시장조사", "마케팅 리서치", "시장 리서치", "경쟁사 리서치", "리서치"],
  INSTAGRAM: ["인스타그램", "인스타", "릴스"],
  YOUTUBE: ["유튜브", "youtube 영상", "youtube 광고", "youtube영상", "youtube광고", "youtube"],
  BLOG_CAFE: ["블로그", "카페 바이럴", "카페 커뮤니티", "카페 마케팅"],
  PLACE: ["플레이스", "지도 최적화"],
  LIVE_COMMERCE: ["라이브커머스", "라이브 커머스"],
  MUSIC_MARKETING: ["음악 마케팅", "음원 마케팅"],
  OFFLINE_ADS: ["오프라인 광고", "현수막", "전단지"],
};

const AUDITABLE_ACTIVITIES = new Set(Object.keys(ACTIVITY_TERMS));

const NESTED_SUPPORTING_ACTIVITIES = new Set([
  "SOCIAL",
  "INSTAGRAM",
  "YOUTUBE",
  "BLOG_CAFE",
  "INFLUENCER",
  "VIDEO_PHOTO",
  "CONTENTS",
]);

const ACTIVITY_BOUNDARY_TERMS = [
  "검색광고", "검색 광고", "키워드 광고", "네이버 광고", "구글 광고",
  "디스플레이광고", "디스플레이 광고", "배너 광고", "gdn",
  "인스타그램", "인스타", "릴스", "유튜브", "youtube",
  "블로그", "카페 바이럴", "카페 커뮤니티", "카페 마케팅",
  "플레이스", "지도 최적화", "라이브커머스", "라이브 커머스",
  "음악 마케팅", "음원 마케팅", "옥외광고", "옥외 광고", "ooh",
  "오프라인 광고", "현수막", "전단지", "인플루언서", "체험단",
  "앱 마케팅", "앱 광고", "b2b", "퍼포먼스", "브랜딩",
  "pr", "소셜", "메타 광고", "페이스북", "틱톡",
  "카카오모먼트", "카카오 광고", "당근", "스마트스토어",
  "이벤트/박람회", "리서치",
];

const NON_CURRENT_ACTIVITY =
  /(?:제외|취소|폐기|삭제|중단|말고|대신|아닌|아니라|했지만|였지만|이었지만|빼(?:고|주세요|줘)?|하지\s*않|(?:^|[^가-힣A-Za-z0-9]|[은는을를도])안\s*(?:할|해|함|하|쓰|진행|운영)|원하지\s*않|원치\s*않|필요\s*없|없이|그만)/;
const NEGATED_ACTIVITY_REMOVAL =
  /(?:(?:취소|제외|삭제|폐기|중단|빼)\S*\s*(?:하지\s*말|하지\s*마|말고|마세요|할\s*(?:생각|계획)(?:은|이)?\s*없|않(?:을게(?:요)?|겠습니다|을래(?:요)?)?)|(?:^|[^가-힣A-Za-z0-9])안\s*(?:취소|제외|삭제|폐기|중단|빼))/;
const SOURCE_REFERENCE_ACTIVITY =
  /(?:영상|사진|자료|소재|성과|계정|콘텐츠|컨텐츠|데이터|게시물)[^.!?\n]{0,18}(?:참고|활용|기반|재사용)/;
const HISTORICAL_ACTIVITY_PREFIX = /(?:기존|예전|과거|종전)[^.!?\n]{0,10}$/;
const HISTORICAL_ACTIVITY_TAIL =
  /(?:했|였|운영했|진행했|사용했)[^.!?\n]{0,10}(?:지만|이제|현재)/;
const STATUS_ACTIVITY_PREFIX =
  /(?:현재|최근|기존|예전|과거|종전|이미|그동안)[^.!?\n]{0,12}$/;
const STATUS_ACTIVITY_TAIL =
  /^[^.!?\n]{0,24}?(?:리뷰|게시물|대표\s*사진|소재|성과|현황|데이터|수치|반응|계정)/;
const ACTIVITY_REQUEST_TAIL =
  /^[^.!?\n]{0,32}?(?:맡(?:기|길|겨|아|을)|의뢰|요청|(?:진행|운영|집행)(?:해|할|해주세요|해줘)|필요|원하|하고\s*싶|해주세요|해\s*줘)/;
const TRANSITION_FROM_ACTIVITY =
  /^\s*(?:은|는|을|를|에서)[^.!?\n]{1,24}(?:로|으로)\s*(?:변경|전환|교체|바꾸|바꿔)/;
const HISTORICAL_SCALAR_MARKERS = [
  "현재까지",
  "지금까지",
  "그동안",
  "현재",
  "기존",
  "예전",
  "과거",
  "종전",
  "이전",
  "지난",
];
const REQUEST_SCALAR_MARKERS = [
  "새로운",
  "신규",
  "새 ",
  "이번",
  "향후",
  "앞으로",
  "희망",
  "요청",
  "목표",
  "예정",
  "집행할",
  "진행할",
  "운영할",
  "사용할",
  "책정",
];

export function findEstimateRequestConsistencyIssues(
  input: EstimateRequestConsistencyInput,
): string[] {
  const text =
    `${input.title ?? ""}\n${input.body ?? ""}\n${input.additionalNote ?? ""}`;
  const issues: string[] = [];

  const bodyDuration = extractBodyDuration(text);
  const fieldDuration = parseDuration(input.period ?? "");
  if (bodyDuration && (!fieldDuration || !overlaps(bodyDuration, fieldDuration))) {
    issues.push("본문의 진행 기간과 ‘진행 기간’ 값이 다릅니다.");
  }

  const bodyBudget = extractBodyBudget(text);
  const fieldBudget = parseBudget(input.budget ?? "");
  if (bodyBudget && (!fieldBudget || !overlaps(bodyBudget, fieldBudget))) {
    issues.push("본문의 예산과 ‘예산’ 값이 다릅니다.");
  }

  const mentioned = inferActivities(text);
  const explicitlyRemoved = inferExplicitlyRemovedActivities(text);
  const selected = new Set(
    (input.desiredAds ?? [])
      .map(normalizeActivity)
      .filter((value): value is string => !!value && AUDITABLE_ACTIVITIES.has(value)),
  );
  const requiredMentioned = requiredMentionedActivities(
    text,
    mentioned,
    selected,
  );
  let activityMismatch = false;
  // 희망 광고를 고르지 않은 상태는 본문과의 충돌이 아니라 미분류 상태다.
  // 실제 선택값이 있을 때만 본문과 구조화 선택의 불일치를 제출 전에 막는다.
  if (selected.size > 0) {
    activityMismatch = [...explicitlyRemoved].some((value) =>
      isSelectedActivityCompatible(value, selected)
        && !hasPositiveAliasReplacement(value, requiredMentioned, selected),
    );
    if (mentioned.size > 0) {
      const missing = [...requiredMentioned].filter(
        (value) => !isSelectedActivityCompatible(value, selected),
      );
      activityMismatch = activityMismatch || missing.length > 0;
    }
  }
  if (activityMismatch) {
    issues.push("본문의 광고 채널과 ‘희망 광고’ 선택이 다릅니다.");
  }

  return issues;
}

function extractBodyDuration(raw: string): Range | null {
  const text = normalizeKoreanDurations(raw);
  const contextual = new RegExp(
    `(?:(?:진행\\s*)?기간\\s*[:은는]?\\s*|)(${DURATION_EXPRESSION})` +
    "\\s*(?:로\\s*)?(?:동안|간|짜리|정도\\s*진행|진행|운영)",
    "g",
  );
  for (const match of text.matchAll(contextual)) {
    if (isHistoricalScalarContext(text, match.index ?? 0)) continue;
    const parsed = parseDuration(match[1]);
    if (parsed) return parsed;
  }

  const labelled = new RegExp(
    `(?:진행\\s*)?기간\\s*[:은는]?\\s*(${DURATION_EXPRESSION})`,
    "g",
  );
  for (const match of text.matchAll(labelled)) {
    if (isHistoricalScalarContext(text, match.index ?? 0)) continue;
    const parsed = parseDuration(match[1]);
    if (parsed) return parsed;
  }
  return null;
}

function parseDuration(raw: string): Range | null {
  if (!raw.trim() || /협의|미정/.test(raw)) return null;
  const text = normalizeKoreanDurations(raw);
  const range = text.match(
    /([0-9]+)\s*(일|주|개월|달|년)?\s*(?:~|-|부터)\s*([0-9]+)\s*(일|주|개월|달|년)/,
  );
  if (range) {
    const first = durationDays(Number(range[1]), range[2] || range[4]);
    const second = durationDays(Number(range[3]), range[4]);
    return sortedRange(first, second);
  }
  const single = text.match(/([0-9]+)\s*(일|주|개월|달|년)/);
  if (!single) return null;
  const days = durationDays(Number(single[1]), single[2]);
  const suffix = text.slice((single.index ?? 0) + single[0].length).trimStart();
  if (/^(?:이내|내|이하)(?:\s|$)/.test(suffix)) return { min: 0, max: days };
  if (/^이상(?:\s|$)/.test(suffix)) return { min: days, max: Number.POSITIVE_INFINITY };
  if (/^초과(?:\s|$)/.test(suffix)) return { min: days + 1, max: Number.POSITIVE_INFINITY };
  return { min: days, max: days };
}

function normalizeKoreanDurations(raw: string): string {
  return raw
    .replace(/한\s*달/g, "1개월")
    .replace(/두\s*달/g, "2개월")
    .replace(/세\s*달/g, "3개월")
    .replace(/반\s*년/g, "6개월")
    .replace(/보름/g, "15일")
    .replace(/하루/g, "1일");
}

function durationDays(value: number, unit: string): number {
  if (unit === "주") return value * 7;
  if (unit === "개월" || unit === "달") return value * 30;
  if (unit === "년") return value * 365;
  return value;
}

function extractBodyBudget(text: string): Range | null {
  const labelled = new RegExp(
    `(?:예산|광고비|비용)\\s*[:은는]?\\s*(${AMOUNT_EXPRESSION})`,
    "g",
  );
  for (const match of text.matchAll(labelled)) {
    if (isHistoricalScalarContext(text, match.index ?? 0)) continue;
    const parsed = parseBudget(match[1]);
    if (parsed) return parsed;
  }

  const monthly = new RegExp(`월\\s*(${AMOUNT_EXPRESSION})`, "g");
  for (const match of text.matchAll(monthly)) {
    if (isHistoricalScalarContext(text, match.index ?? 0)) continue;
    const parsed = parseBudget(match[1]);
    if (parsed) return parsed;
  }
  return null;
}

function isHistoricalScalarContext(raw: string, matchStart: number): boolean {
  const before = raw.slice(0, Math.max(0, matchStart));
  const boundary = Math.max(
    before.lastIndexOf("\n"),
    before.lastIndexOf("."),
    before.lastIndexOf("!"),
    before.lastIndexOf("?"),
    before.lastIndexOf("。"),
    before.lastIndexOf("！"),
    before.lastIndexOf("？"),
    before.lastIndexOf(","),
    before.lastIndexOf("，"),
    before.lastIndexOf(";"),
  );
  const localPrefix = before.slice(boundary + 1).slice(-96).toLowerCase();
  const historicalIndex = lastMarkerIndex(
    localPrefix,
    HISTORICAL_SCALAR_MARKERS,
  );
  if (historicalIndex < 0) return false;
  const requestIndex = lastMarkerIndex(localPrefix, REQUEST_SCALAR_MARKERS);
  return requestIndex < historicalIndex;
}

function lastMarkerIndex(raw: string, markers: string[]): number {
  return markers.reduce(
    (latest, marker) => Math.max(latest, raw.lastIndexOf(marker)),
    -1,
  );
}

function parseBudget(raw: string): Range | null {
  if (!raw.trim() || /협의|미정/.test(raw)) return null;

  const range = raw.match(
    /([0-9][0-9,.]*)\s*(억|만|천)?\s*(?:원\s*)?(?:~|-|부터)\s*([0-9][0-9,.]*)\s*(억|만|천)?\s*원/,
  );
  if (range) {
    const secondUnit = range[4] ?? "";
    const first = parseAmount(range[1], range[2] ?? secondUnit);
    const second = parseAmount(range[3], secondUnit);
    if (first != null && second != null) return sortedRange(first, second);
  }

  const matches = [...raw.matchAll(/([0-9][0-9,.]*)\s*(억|만|천)?\s*원/g)];
  const amounts = matches
    .map((match) => parseAmount(match[1], match[2] ?? ""))
    .filter((value): value is number => value != null)
    .filter(Number.isFinite);
  if (amounts.length === 0) return null;
  if (amounts.length > 1) return sortedRange(amounts[0], amounts[1]);
  const amount = amounts[0];
  const match = matches[0];
  const suffix = raw.slice((match.index ?? 0) + match[0].length).trimStart();
  if (/^(?:이내|이하)(?:\s|$)/.test(suffix)) return { min: 0, max: amount };
  if (/^이상(?:\s|$)/.test(suffix)) return { min: amount, max: Number.POSITIVE_INFINITY };
  if (/^초과(?:\s|$)/.test(suffix)) return { min: amount + 1, max: Number.POSITIVE_INFINITY };
  return { min: amount, max: amount };
}

function parseAmount(rawValue: string, rawUnit: string): number | null {
  const value = Number(rawValue.replaceAll(",", ""));
  if (!Number.isFinite(value)) return null;
  const multiplier =
    rawUnit === "억" ? 100_000_000 :
    rawUnit === "만" ? 10_000 :
    rawUnit === "천" ? 1_000 : 1;
  return value * multiplier;
}

function inferActivities(raw: string): Set<string> {
  const activities = new Set<string>();
  Object.entries(ACTIVITY_TERMS).forEach(([activity, terms]) => {
    if (containsPositiveAny(raw, terms)) activities.add(activity);
  });
  return activities;
}

function requiredMentionedActivities(
  raw: string,
  mentioned: Set<string>,
  selected: Set<string>,
): Set<string> {
  const required = new Set<string>();
  mentioned.forEach((activity) => {
    if (isOnlyNestedSupportingActivity(raw, activity, selected)) return;
    if (
      REQUIRED_WHEN_MENTIONED.has(activity)
      || (
        REQUIRED_IN_EXPLICIT_CONTEXT.has(activity)
        && hasExplicitActivityIntent(raw, activity)
      )
    ) {
      required.add(activity);
    }
  });
  return required;
}

function isSelectedActivityCompatible(
  required: string,
  selected: Set<string>,
): boolean {
  if (selected.has(required)) return true;
  return (
    (required === "SOCIAL" && selected.has("INSTAGRAM"))
    || (required === "INSTAGRAM" && selected.has("SOCIAL"))
  );
}

function hasPositiveAliasReplacement(
  removed: string,
  positivelyRequested: Set<string>,
  selected: Set<string>,
): boolean {
  if (removed === "INSTAGRAM") {
    return positivelyRequested.has("SOCIAL")
      && isSelectedActivityCompatible("SOCIAL", selected);
  }
  if (removed === "SOCIAL") {
    return positivelyRequested.has("INSTAGRAM")
      && isSelectedActivityCompatible("INSTAGRAM", selected);
  }
  return false;
}

/**
 * 채널·제작 형식은 다른 마케팅 상품의 세부 조건으로도 쓰인다.
 * 예를 들어 "크리에이터 채널: 인스타그램"과
 * "음악 협업 콘텐츠 형식: 릴스·숏폼"은 음악 마케팅의 실행 조건이지,
 * 인스타그램 광고나 영상 제작을 별도로 의뢰한다는 뜻이 아니다.
 *
 * 동일 활동이 한 번이라도 일반 요청 문맥에 나타나면 숨기지 않는다.
 */
function isOnlyNestedSupportingActivity(
  raw: string,
  activity: string,
  selected: Set<string>,
): boolean {
  if (!NESTED_SUPPORTING_ACTIVITIES.has(activity)) return false;
  const terms = ACTIVITY_TERMS[activity] ?? [];
  const relevantLines = raw
    .split(/[\n.!?。！？]+/)
    .map((line) => line.trim())
    .filter((line) => line && containsPositiveAny(line, terms));
  return relevantLines.length > 0
    && relevantLines.every((line) => (
      isNestedSupportingActivityLine(line, activity)
      || (
        hasSelectedParentForSupportingActivity(activity, selected)
        && isLikelyNestedSupportingAnswer(line, activity)
      )
    ));
}

function isNestedSupportingActivityLine(
  raw: string,
  activity: string,
): boolean {
  const line = raw.toLowerCase().replace(/\s+/g, " ").trim();
  const musicDetail =
    /(?:^|[-–—]\s*)(?:음악|음원)\s*(?:마케팅\s*)?(?:방식|목적|협업\s*콘텐츠\s*(?:유형|형식|포맷)|콘텐츠\s*(?:제작\s*)?(?:유형|형식|포맷)|캠페인\s*목표)\s*[:：]/;
  const creatorDetail =
    /(?:^|[-–—]\s*)(?:크리에이터|인플루언서)\s*(?:활동\s*)?(?:채널|플랫폼|규모|유형|등급|인원)\s*[:：]/;
  const supportingContentDetail =
    /(?:^|[-–—]\s*)(?:sns|소셜|인스타그램|인스타|유튜브|youtube|인플루언서|크리에이터|영상|사진|숏폼)\s*(?:작업\s*)?(?:콘텐츠\s*)?(?:유형|형식|포맷|소재|게시\s*채널|노출\s*채널)\s*[:：]/;
  const generalRecommendationDetail =
    /(?:가장\s*필요한\s*마케팅\s*성과|현재\s*사업·?상품|현재\s*상황·?문제|주요\s*대상\s*고객)\s*[:：]/;
  const placeContentDetail =
    /(?:플레이스|지도)\s*(?:작업\s*목적|관리\s*범위|정보·?콘텐츠|콘텐츠\s*관리)\s*[:：]/;

  if (activity === "INFLUENCER") return musicDetail.test(line);
  if (activity === "VIDEO_PHOTO") {
    return musicDetail.test(line)
      || creatorDetail.test(line)
      || supportingContentDetail.test(line);
  }
  return musicDetail.test(line)
    || creatorDetail.test(line)
    || supportingContentDetail.test(line)
    || generalRecommendationDetail.test(line)
    || placeContentDetail.test(line);
}

function hasSelectedParentForSupportingActivity(
  activity: string,
  selected: Set<string>,
): boolean {
  if (selected.has("MUSIC_MARKETING")) return true;
  if (activity === "BLOG_CAFE") {
    return selected.has("INFLUENCER") || selected.has("CONTENTS");
  }
  if (activity === "VIDEO_PHOTO" || activity === "CONTENTS") {
    return selected.has("SOCIAL")
      || selected.has("INSTAGRAM")
      || selected.has("INFLUENCER")
      || selected.has("PLACE")
      || selected.has("PERFORMANCE")
      || selected.has("LIVE_COMMERCE")
      || selected.has("CONTENTS");
  }
  if (
    activity === "SOCIAL"
    || activity === "INSTAGRAM"
    || activity === "YOUTUBE"
  ) {
    return selected.has("INFLUENCER")
      || selected.has("VIDEO_PHOTO")
      || selected.has("CONTENTS");
  }
  return false;
}

function isLikelyNestedSupportingAnswer(
  raw: string,
  activity: string,
): boolean {
  const text = raw.toLowerCase().replace(/\s+/g, " ").trim();
  const placeContentAnswer =
    (activity === "VIDEO_PHOTO" || activity === "CONTENTS")
    && /(?:플레이스|지도)[^.!?\n]{0,40}(?:정보|사진|메뉴|콘텐츠|컨텐츠)[^.!?\n]{0,28}(?:관리|수정|등록|개선|필요|원하|하고\s*싶)/.test(text);
  const musicFormatAnswer =
    /(?:음악|음원)[^.!?\n]{0,24}(?:사용|활용|협업)[^.!?\n]{0,24}(?:릴스|숏폼|영상|사진|인스타그램|인스타|유튜브|youtube|인플루언서|크리에이터)/.test(text);
  const creatorProfileAnswer =
    /^(?:나노|마이크로|매크로|메가)?\s*(?:인플루언서|크리에이터)(?:\s*(?:협업|중심|위주|급|규모))?$/.test(text);
  const socialContentAnswer =
    /(?:sns|소셜|인스타그램|인스타)[^.!?\n]{0,28}(?:게시물|콘텐츠|컨텐츠)[^.!?\n]{0,28}(?:제작|운영|중심|위주)/.test(text);
  const supportingFieldAnswer =
    isProseSupportingFieldAnswer(text, activity);
  if (
    placeContentAnswer
    || musicFormatAnswer
    || creatorProfileAnswer
    || socialContentAnswer
    || supportingFieldAnswer
  ) {
    return !hasExplicitAdditionalServiceIntent(text, activity);
  }
  if (!text || hasIndependentServiceIntent(text, activity)) return false;
  return text.length <= 120;
}

function isProseSupportingFieldAnswer(
  raw: string,
  activity: string,
): boolean {
  const terms = ACTIVITY_TERMS[activity] ?? [];
  if (terms.length === 0) return false;
  const activityTerms = terms.map(escapeRegExp).join("|");
  return new RegExp(
    "(?:(?:콘텐츠\\s*)?"
      + "(?:형식|유형|포맷|게시\\s*채널|노출\\s*채널)"
      + "|(?:인플루언서\\s*)?(?:활동\\s*)?(?:채널|플랫폼))"
      + "\\s*(?:은|는|이|가|으로|로|:|：)?"
      + `[^.!?\\n]{0,40}(?:${activityTerms})`,
  ).test(raw);
}

function hasExplicitAdditionalServiceIntent(
  raw: string,
  activity: string,
): boolean {
  const addition =
    "(?:추가로|별도로|따로|함께|같이|외에|뿐\\s*아니라)";
  return (ACTIVITY_TERMS[activity] ?? []).some((term) => {
    const escaped = escapeRegExp(term);
    return new RegExp(`${escaped}\\s*(?:광고|마케팅)`).test(raw)
      || new RegExp(`${escaped}[^.!?\\n]{0,24}${addition}`).test(raw)
      || new RegExp(`${addition}[^.!?\\n]{0,24}${escaped}`).test(raw)
      || new RegExp(
        `${escaped}\\s*(?:도|까지)[^.!?\\n]{0,24}`
        + "(?:맡|의뢰|요청|운영|진행|집행|제작|필요|원하|해\\s*줘)",
      ).test(raw);
  });
}

function hasIndependentServiceIntent(
  raw: string,
  activity: string,
): boolean {
  return (ACTIVITY_TERMS[activity] ?? []).some((term) => {
    const escaped = escapeRegExp(term);
    return new RegExp(`${escaped}\\s*(?:광고|마케팅)`).test(raw)
      || new RegExp(
        `${escaped}\\s*(?:도|을|를|까지)?\\s*`
        + "(?:(?:같이|함께|추가로|별도로|따로)\\s*)?"
        + "(?:해\\s*줘|해\\s*주세요|해주실래요|"
        + "부탁(?:해|드려|드립니다|합니다|할게)|하고\\s*싶)",
      ).test(raw)
      || new RegExp(
        `${escaped}[^.!?\\n]{0,24}`
        + "(?:원하|원해|필요|맡(?:기|길|겨|아|을)|"
        + "의뢰|요청|추가|별도|따로|운영|진행|집행|제작|"
        + "상위\\s*노출|팔로워|구독자)",
      ).test(raw)
      || new RegExp(
        "(?:원하|원해|필요|맡(?:기|길|겨|아|을)|"
        + "의뢰|요청|추가|별도|따로|운영|진행|집행|제작)"
        + `[^.!?\\n]{0,20}${escaped}`,
      ).test(raw);
  });
}

function hasExplicitActivityIntent(raw: string, activity: string): boolean {
  const text = raw.toLowerCase().trim();
  if (isSpecificChannelQualifiedBroadActivity(text, activity)) return false;

  return (ACTIVITY_TERMS[activity] ?? []).some((term) => {
    const escaped = escapeRegExp(term);
    return new RegExp(`^\\s*${escaped}\\s*$`).test(text)
      || new RegExp(
        `${escaped}[^.!?\\n]{0,28}`
        + "(?:의뢰|요청|진행|제작|운영|대행|광고|마케팅|필요|원하|하고\\s*싶|맡(?:기|길|겨|아|을))",
      ).test(text)
      || new RegExp(
        "(?:의뢰|요청|진행|제작|운영|대행|필요|원하|맡(?:기|길|겨|아|을))"
        + `[^.!?\\n]{0,20}${escaped}`,
      ).test(text);
  });
}

function isSpecificChannelQualifiedBroadActivity(
  text: string,
  activity: string,
): boolean {
  if (activity !== "CONTENTS" && activity !== "VIDEO_PHOTO") return false;
  const broadTerm = activity === "CONTENTS"
    ? "(?:콘텐츠|컨텐츠)"
    : "(?:영상|사진)";
  return new RegExp(
    "(?:블로그|인스타그램|인스타|유튜브|youtube|sns|플레이스)"
    + `\\s*(?:용|의)?\\s*${broadTerm}`,
  ).test(text);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inferExplicitlyRemovedActivities(raw: string): Set<string> {
  const activities = new Set<string>();
  Object.entries(ACTIVITY_TERMS).forEach(([activity, terms]) => {
    if (containsExplicitlyRemovedAny(raw, terms)) activities.add(activity);
  });
  return activities;
}

function containsExplicitlyRemovedAny(
  raw: string,
  candidates: string[],
): boolean {
  const sentences = raw.toLowerCase().split(/[\n.!?。！？]+/);
  return sentences.some((sentence) =>
    candidates.some((candidate) => {
      let from = 0;
      while (from < sentence.length) {
        const index = sentence.indexOf(candidate, from);
        if (index < 0) return false;
        if (!isShadowedByLongerCandidate(sentence, index, candidate, candidates)
            && hasCandidateTokenBoundaries(sentence, index, candidate)
            && isExplicitlyRemovedActivityMention(sentence, index, candidate)) {
          return true;
        }
        from = index + candidate.length;
      }
      return false;
    }),
  );
}

function isExplicitlyRemovedActivityMention(
  sentence: string,
  index: number,
  candidate: string,
): boolean {
  const candidateEnd = index + candidate.length;
  const nextActivity = findNextActivityBoundary(sentence, candidateEnd);
  const localEnd = nextActivity < 0 ? sentence.length : nextActivity;
  const localTail = sentence.slice(candidateEnd, localEnd);
  if (NEGATED_ACTIVITY_REMOVAL.test(localTail)) return false;
  const fullTail = sentence.slice(candidateEnd);
  return NON_CURRENT_ACTIVITY.test(localTail)
    || TRANSITION_FROM_ACTIVITY.test(fullTail);
}

function normalizeActivity(value: string): string | null {
  const upper = value.trim().toUpperCase();
  const labels: Record<string, string> = {
    브랜딩: "BRANDING",
    퍼포먼스: "PERFORMANCE",
    "영상·사진": "VIDEO_PHOTO",
    "영상/사진": "VIDEO_PHOTO",
    콘텐츠: "CONTENTS",
    컨텐츠: "CONTENTS",
    PR: "PR",
    소셜: "SOCIAL",
    검색광고: "SEARCH_ADS",
    디스플레이광고: "DISPLAY_ADS",
    디스플레이: "DISPLAY_ADS",
    인플루언서: "INFLUENCER",
    "옥외/OOH": "OUTDOOR_OOH",
    "이벤트/박람회": "EVENT_EXPO",
    "행사/박람회": "EVENT_EXPO",
    "앱 마케팅": "APP_MARKETING",
    "B2B 마케팅": "B2B_MARKETING",
    리서치: "MARKET_RESEARCH",
    "리서치/전략": "MARKET_RESEARCH",
    인스타그램: "INSTAGRAM",
    인스타: "INSTAGRAM",
    유튜브: "YOUTUBE",
    "블로그/카페": "BLOG_CAFE",
    플레이스: "PLACE",
    라이브커머스: "LIVE_COMMERCE",
    "음악 마케팅": "MUSIC_MARKETING",
    "오프라인 광고": "OFFLINE_ADS",
    기타: "ETC",
  };
  return (AUDITABLE_ACTIVITIES.has(upper) || upper === "ETC")
    ? upper
    : labels[value.trim()] ?? null;
}

function containsPositiveAny(raw: string, candidates: string[]): boolean {
  const sentences = raw.toLowerCase().split(/[\n.!?。！？]+/);
  return sentences.some((sentence) =>
    candidates.some((candidate) => {
      let from = 0;
      while (from < sentence.length) {
        const index = sentence.indexOf(candidate, from);
        if (index < 0) return false;
        if (isShadowedByLongerCandidate(sentence, index, candidate, candidates)) {
          from = index + candidate.length;
          continue;
        }
        if (!hasCandidateTokenBoundaries(sentence, index, candidate)) {
          from = index + candidate.length;
          continue;
        }
        if (isCurrentActivityMention(sentence, index, candidate)) {
          return true;
        }
        from = index + candidate.length;
      }
      return false;
    }),
  );
}

function isShadowedByLongerCandidate(
  sentence: string,
  index: number,
  candidate: string,
  candidates: string[],
): boolean {
  return candidates.some(
    (other) =>
      other.length > candidate.length
      && other.startsWith(candidate)
      && sentence.startsWith(other, index),
  );
}

function hasCandidateTokenBoundaries(
  sentence: string,
  index: number,
  candidate: string,
): boolean {
  if (!/^[a-z0-9]+$/.test(candidate)) return true;
  const end = index + candidate.length;
  const letterOrNumber = /[\p{L}\p{N}]/u;
  const left = index === 0 || !letterOrNumber.test(sentence[index - 1]);
  const right = end >= sentence.length || !letterOrNumber.test(sentence[end]);
  return left && right;
}

function isCurrentActivityMention(
  sentence: string,
  index: number,
  candidate: string,
): boolean {
  const candidateEnd = index + candidate.length;
  const nextActivity = findNextActivityBoundary(sentence, candidateEnd);
  const localEnd = nextActivity < 0 ? sentence.length : nextActivity;
  const localTail = sentence.slice(candidateEnd, localEnd);
  const fullTail = sentence.slice(candidateEnd);
  const prefix = sentence.slice(Math.max(0, index - 16), index);

  if (NON_CURRENT_ACTIVITY.test(localTail)) return false;
  if (TRANSITION_FROM_ACTIVITY.test(fullTail)) return false;
  if (SOURCE_REFERENCE_ACTIVITY.test(localTail)) return false;
  if (
    (STATUS_ACTIVITY_PREFIX.test(prefix) || STATUS_ACTIVITY_TAIL.test(localTail))
    && !ACTIVITY_REQUEST_TAIL.test(localTail)
  ) return false;
  return !HISTORICAL_ACTIVITY_PREFIX.test(prefix)
    || !HISTORICAL_ACTIVITY_TAIL.test(localTail);
}

function findNextActivityBoundary(sentence: string, from: number): number {
  let nearest = -1;
  ACTIVITY_BOUNDARY_TERMS.forEach((term) => {
    const found = sentence.indexOf(term, from);
    if (found >= 0 && (nearest < 0 || found < nearest)) nearest = found;
  });
  return nearest;
}

function sortedRange(first: number, second: number): Range {
  return { min: Math.min(first, second), max: Math.max(first, second) };
}

function overlaps(first: Range, second: Range): boolean {
  return first.min <= second.max && second.min <= first.max;
}
