import { formatSAR } from "@/lib/utils";
import type { CancelSource } from "@/types";

export function cancelMessage(by: CancelSource, amount: number) {
  const refund = `Your payment of ${formatSAR(amount)} will be refunded.`;
  return by === "user"
    ? { title: "You cancelled your order 😔", text: `We're sorry to see it go. ${refund}` }
    : {
        title: "The cafeteria cancelled your order 🙏",
        text: `We're really sorry for the inconvenience. ${refund} Please order again or choose another cafeteria.`,
      };
}
