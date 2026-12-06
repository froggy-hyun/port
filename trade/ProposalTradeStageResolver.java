import java.time.LocalDateTime;

public final class ProposalTradeStageResolver {
    public enum EstimateStatus { OFFERED, CONFIRMED, PAID, CANCELED }
    public enum PaymentStatus {
        READY, PENDING, APPROVED, FAILED, PURCHASE_CONFIRMED, CANCELED, PARTIALLY_CANCELED
    }
    public enum RefundStatus { REQUESTED, APPROVED, PROCESSING, COMPLETED, FAILED, REJECTED }

    public enum ProposalTradeStage
    {
        AWAITING_PAYMENT,
        PAYMENT_PROCESSING,
        PAYMENT_FAILED,
        IN_PROGRESS,
        DELIVERED,
        REFUND_REQUESTED,
        REFUND_PROCESSING,
        REFUND_REJECTED,
        REFUND_FAILED,
        COMPLETED,
        CANCELED,
        PARTIALLY_CANCELED
    }

    // 견적, 결제, 전달, 구매 확정, 환불 기록을 화면용 거래 단계로 합친다.
    public static ProposalTradeStage resolve(
            EstimateStatus estimateStatus,
            PaymentStatus paymentStatus,
            LocalDateTime deliveredAt,
            LocalDateTime purchaseConfirmedAt,
            RefundStatus refundStatus
    )
    {
        if (paymentStatus == PaymentStatus.CANCELED)
        {
            return ProposalTradeStage.CANCELED;
        }
        if (paymentStatus == PaymentStatus.PARTIALLY_CANCELED)
        {
            return ProposalTradeStage.PARTIALLY_CANCELED;
        }

        if (refundStatus == RefundStatus.REQUESTED)
        {
            return ProposalTradeStage.REFUND_REQUESTED;
        }
        if (refundStatus == RefundStatus.APPROVED
                || refundStatus == RefundStatus.PROCESSING)
        {
            return ProposalTradeStage.REFUND_PROCESSING;
        }
        if (refundStatus == RefundStatus.COMPLETED)
        {
            return ProposalTradeStage.CANCELED;
        }

        boolean purchaseConfirmed =
                purchaseConfirmedAt != null
                        || paymentStatus == PaymentStatus.PURCHASE_CONFIRMED;
        if (refundStatus == RefundStatus.FAILED && !purchaseConfirmed)
        {
            return ProposalTradeStage.REFUND_FAILED;
        }
        if (refundStatus == RefundStatus.REJECTED && !purchaseConfirmed)
        {
            return ProposalTradeStage.REFUND_REJECTED;
        }

        if (purchaseConfirmed)
        {
            return ProposalTradeStage.COMPLETED;
        }
        if (paymentStatus == PaymentStatus.FAILED)
        {
            return ProposalTradeStage.PAYMENT_FAILED;
        }
        if (paymentStatus == PaymentStatus.PENDING)
        {
            return ProposalTradeStage.PAYMENT_PROCESSING;
        }
        if (paymentStatus == PaymentStatus.APPROVED)
        {
            return deliveredAt == null
                    ? ProposalTradeStage.IN_PROGRESS
                    : ProposalTradeStage.DELIVERED;
        }
        if (paymentStatus == PaymentStatus.READY)
        {
            return ProposalTradeStage.AWAITING_PAYMENT;
        }

        if (estimateStatus == EstimateStatus.PAID)
        {
            return ProposalTradeStage.IN_PROGRESS;
        }
        return ProposalTradeStage.AWAITING_PAYMENT;
    }
}
