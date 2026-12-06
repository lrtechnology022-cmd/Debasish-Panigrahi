import type { Metadata } from "next";
import CardLookup from "./CardLookup";
import LrCredit from "@/components/LrCredit";

export const metadata: Metadata = { title: "Volunteer card", robots: { index: false } };

export default function CardPage() {
  return (
    <>
      <div className="page">
        <div className="w">
          <a href="/" style={{ color: "var(--gold)", fontWeight: 700, textDecoration: "none" }}>← Back to website</a>
          <h1 style={{ marginTop: 20 }}>My volunteer card</h1>
          <p className="lead">Enter the card number the team gave you and your registered phone number.</p>
          <CardLookup />
        </div>
      </div>
      <LrCredit />
    </>
  );
}
