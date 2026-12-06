# 광고 견적 플랫폼 코드 발췌

광고주가 채팅으로 조건을 설명한 뒤 견적 요청서를 작성하고, 대행사 제안을 확인하는 흐름에서 핵심 로직을 발췌했습니다.

| 기능 | 읽을 코드 |
| --- | --- |
| 상담 | [초안에 반영한 조건 판정](consultation/QuoteDraftCoverage.java) · [상담 종료 의도 판정](consultation/QuoteCompletionIntent.java) · [광고 채널 범위 판정](consultation/AdChannelScope.java) |
| 견적 요청서 | [서버 본문 정리](quote/EstimateRequestBodyFormatter.java) · [화면 초안 정리](quote/estimateRequestDraft.ts) · [본문과 입력값 일치 검사](quote/estimateRequestConsistency.ts) |
| 제안과 거래 | [견적 유효기간 표시](trade/estimateValidity.ts) · [거래 단계 표시](trade/proposalTradeStage.ts) · [대행사 제안 상태 표시](trade/agencyProposalDisplayStatus.ts) |
| 채팅 | [메시지 재시도 ID 재사용](chat/chatSendIdempotency.ts) · [채팅 목록 스크롤 유지](chat/chatScroll.ts) |

Java 코드는 기존 로직을 별도로 읽을 수 있도록 클래스와 import를 정리했습니다. 채널 범위 예제는 기존 정규식의 호출 조건을 별도 메서드로 보여줍니다. TypeScript는 화면에서 쓰는 계산과 상태 표시 코드입니다.
