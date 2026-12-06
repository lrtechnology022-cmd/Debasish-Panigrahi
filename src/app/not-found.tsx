import LrCredit from "@/components/LrCredit";

export default function NotFound() {
  return (
    <>
      <div className="page" style={{ display: "grid", placeItems: "center", textAlign: "center" }}>
        <div>
          <h1 style={{ fontSize: 80, color: "var(--gold)" }}>404</h1>
          <p className="lead">This page could not be found.</p>
          <a className="btn" href="/">Go to the home page</a>
        </div>
      </div>
      <LrCredit />
    </>
  );
}
