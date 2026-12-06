# 광고 견적 플랫폼 코드 발췌

| 기능 | 프론트엔드 | 백엔드 |
| --- | --- | --- |
| 상담·초안 미리보기 | [aiEstimatePreview](consultation/aiEstimatePreview.ts) — 미리보기 요청에 전용 카드가 돌아오면 모달을 엽니다. | [QuotePreviewCard](consultation/QuotePreviewCard.java) — 같은 초안에 전용 표시 값을 붙입니다. [상담 종료](consultation/QuoteCompletionIntent.java)·[광고 채널 범위](consultation/AdChannelScope.java)·[조건 중복](consultation/QuoteDraftCoverage.java)은 상담 문장을 처리하는 규칙입니다. |
| 견적 요청서 본문 | [estimateRequestDraft](quote/estimateRequestDraft.ts) — 미리보기에서 문장과 줄바꿈을 정리합니다. | [EstimateRequestBodyFormatter](quote/EstimateRequestBodyFormatter.java) — 상담에서 생성한 본문의 줄바꿈과 공백을 정리합니다. |
| 거래 진행 표시 | [proposalTradeStage](trade/proposalTradeStage.ts) — 서버가 준 거래 단계를 화면 문구와 배지로 바꿉니다. | [ProposalTradeStageResolver](trade/ProposalTradeStageResolver.java) — 견적·결제·작업물 전달·구매 확정·환불 상태를 거래 단계 하나로 계산합니다. |
| 채팅 재시도 | [chatSendIdempotency](chat/chatSendIdempotency.ts) — 전송 결과를 받지 못한 메시지를 다시 보낼 때 같은 ID를 씁니다. | [ChatMessageRetry](chat/ChatMessageRetry.java) — 이미 저장된 메시지를 찾아 같은 본문인지 확인하고 재사용합니다. |

서버 코드 중 카드 생성, 채팅 중복 조회, 거래 단계 계산은 외부 의존성을 덜어낸 발췌본입니다.
