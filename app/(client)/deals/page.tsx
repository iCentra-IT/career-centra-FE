import type { Metadata } from "next";
import { DealsContent } from "@/components/marketing/deals-content";

export const metadata: Metadata = {
  title: "Festive Season Sale — Save on Bestselling Courses",
  description:
    "Enjoy a limited-time discount on CareerCentra's bestselling certification programs this festive season. Discount applies automatically — no coupon needed.",
  alternates: { canonical: "/deals" },
};

export default function DealsPage() {
  return <DealsContent />;
}
