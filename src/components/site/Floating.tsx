"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icons";

export interface ChatInfo {
  about: string;
  work: { l: string; t: string; p: string }[];
  roles: string[];
  phone: string;
  email: string;
  wa: string;
}

type Chip = [label: string, act: (() => void) | { href: string; g?: boolean }];
interface Msg {
  id: number;
  from: "b" | "u";
  body: React.ReactNode;
  chips?: Chip[];
}

const STOP = new Set("the and for you your are can how what which who does with have has want need about from this that please tell give more any get some is it to of in on a an do we us me my".split(" "));
const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

/** Floating stack (chat assistant above WhatsApp/call, back-to-top) and the rule-based chat assistant. */
export default function Floating({ info }: { info: ChatInfo }) {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(false);
  const [dot, setDot] = useState(true);
  const [top, setTop] = useState(false);
  const [log, setLog] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const state = useRef<null | { step: string; name?: string; phone?: string }>(null);
  const queue = useRef(Promise.resolve());
  const seq = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const started = useRef(false);

  const tel = info.phone.replace(/[^\d+]/g, "");
  const waHref = info.wa || (tel ? `https://wa.me/${tel.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}` : "");

  useEffect(() => {
    const on = () => setTop(scrollY > 700);
    addEventListener("scroll", on, { passive: true });
    on();
    if (sessionStorage.getItem("dpc-seen")) setDot(false);
    else {
      const a = setTimeout(() => setTip(true), 5000), b = setTimeout(() => setTip(false), 16000);
      return () => (clearTimeout(a), clearTimeout(b), removeEventListener("scroll", on));
    }
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log, typing]);

  const say = useCallback((body: React.ReactNode, chips?: Chip[], len = 80) => {
    queue.current = queue.current.then(
      () =>
        new Promise<void>((res) => {
          setTyping(true);
          const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
          setTimeout(() => {
            setTyping(false);
            setLog((l) => [...l.map((m) => ({ ...m, chips: undefined })), { id: ++seq.current, from: "b", body, chips }]);
            res();
          }, rm ? 150 : Math.min(1100, 380 + len * 2));
        }),
    );
  }, []);
  const user = (t: string) => setLog((l) => [...l.map((m) => ({ ...m, chips: undefined })), { id: ++seq.current, from: "u", body: t }]);

  /* ----- menus ----- */
  const contactChips = (): Chip[] => [
    ...(waHref ? ([["WhatsApp", { href: waHref, g: true }]] as Chip[]) : []),
    ...(tel ? ([["Call", { href: `tel:${tel}` }]] as Chip[]) : []),
  ];
  const menuChip: Chip = ["Main menu", () => menu()];
  function menu(t?: string) {
    say(t || "What would you like to know?", [
      ["About Debasish", () => about()],
      ["His work", () => work()],
      ["Join the team", () => join()],
      ["Volunteer card", () => card()],
      ["News & press", () => say("Newspaper clippings and news videos are in the press section.", [["Open press", { href: "#press" }], menuChip])],
      ["Talk to the team", () => talk()],
    ]);
  }
  function about() {
    const first = info.about.split(/\n\s*\n/)[0];
    say(first, [["Election 2024", () => election()], ["His journey", { href: "#journey" }], ["His work", () => work()], menuChip], first.length);
  }
  function election() {
    const e = info.about.split(/\n\s*\n/).find((p) => /election|constituency|candidate/i.test(p));
    say(e || "Please see the About section for details.", [["Join the team", () => join()], menuChip], 120);
  }
  function work() {
    say(
      <>
        Debasish leads these organisations:
        <ul>
          {info.work.map((w) => (
            <li key={w.t}>
              <b>{w.t}</b> ({w.l}): {w.p}
            </li>
          ))}
        </ul>
      </>,
      [["See on the page", { href: "#work" }], menuChip],
      200,
    );
  }
  function join() {
    say(
      <>
        We welcome volunteers! You can help as: {info.roles.join(", ")}.{"\n"}Fill in the short form and our team will contact you.
      </>,
      [["Open the form", { href: "#join" }], ["Request a call back", () => lead()], menuChip],
      160,
    );
  }
  function card() {
    say("Volunteers who have been approved get a digital card. Open your card with your card number and phone number.", [["Open my card", { href: "/card" }], ["Join the team", () => join()], menuChip]);
  }
  function talk() {
    say(
      <>
        {tel && <>📞 Phone: <a href={`tel:${tel}`}>{info.phone}</a>{"\n"}</>}
        {info.email && <>✉️ <a href={`mailto:${info.email}`}>{info.email}</a>{"\n"}</>}
        Or leave your number and our team will call you back.
      </>,
      [...contactChips(), ["Request a call back", () => lead()], menuChip],
    );
  }
  function lead() {
    state.current = { step: "name" };
    say("Happy to help. May I have your name?", [["Cancel", () => ((state.current = null), menu())]]);
  }
  async function leadStep(t: string) {
    const s = state.current!;
    if (s.step === "name") {
      if (t.length < 2) return say("Please type your full name.");
      s.name = t;
      s.step = "phone";
      return say(`Thanks, ${t.split(" ")[0]}! What is your mobile number?`);
    }
    if (s.step === "phone") {
      const d = t.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
      if (!/^[6-9]\d{9}$/.test(d)) return say("Please enter a valid 10-digit mobile number.");
      s.phone = d;
      s.step = "msg";
      return say("What would you like to talk about? (Type it, or tap Skip.)", [["Skip", () => leadStep("")]]);
    }
    if (s.step === "msg") {
      state.current = null;
      say("Sending your request…");
      try {
        const r = await fetch("/api/join", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: s.name, phone: s.phone, place: "", role: "Call back request", why: "[Chat assistant] " + (t || "Please call me back.") }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Could not send");
        say(`✅ Thank you, ${s.name!.split(" ")[0]}! Our team will call you on ${s.phone} soon.`, [...contactChips(), menuChip]);
      } catch (e) {
        say(`Sorry, I couldn't send that (${(e as Error).message}). Please call or WhatsApp us.`, [...contactChips(), menuChip]);
      }
    }
  }

  function answer(q: string) {
    const t = q.toLowerCase();
    if (state.current) return leadStep(q.trim());
    if (/^(hi+|hello+|hey+|namaste|namaskar|good (morning|afternoon|evening))\b/.test(t)) return menu("Namaskar! 🙏 How can I help you today?");
    if (/\b(thank|thanks|dhanyavad|dhanyabad)\b/.test(t)) return say("You're welcome! 🙏 Anything else?", [menuChip]);
    if (/\b(call ?back|call me|contact me)\b/.test(t)) return lead();
    if (/\b(card|id card|volunteer card)\b/.test(t)) return card();
    if (/\b(join|volunteer|member|team|help|work with)\b/.test(t)) return join();
    if (/\b(election|aap|aam aadmi|candidate|constituency|bhandaripokhari|bhadrak|vote|mla|party)\b/.test(t)) return election();
    if (/\b(phone|mobile|number|email|contact|talk|speak|meet|address|office|invite|event)\b/.test(t)) return talk();
    if (/\b(news|press|paper|video|media)\b/.test(t)) return say("See news coverage in the press section.", [["Open press", { href: "#press" }], menuChip]);
    if (/\b(photo|gallery|pictures?)\b/.test(t)) return say("Photos of programmes are in the gallery.", [["Open gallery", { href: "#gallery" }], menuChip]);
    if (/\b(journey|life|born|history|story)\b/.test(t)) return say("His life journey is shown on the page, step by step.", [["Open journey", { href: "#journey" }], menuChip]);
    const qw = words(q);
    const hit = info.work.find((w) => words(w.t + " " + w.l).some((x) => qw.includes(x)));
    if (hit) return say(`${hit.t} (${hit.l}): ${hit.p}`, [["His work", () => work()], menuChip]);
    if (/\b(who|about|debasish|panigrahi|social)\b/.test(t)) return about();
    say("Sorry, I didn't quite get that. 🤔 Choose an option below, or our team can answer you directly.", [["Request a call back", () => lead()], ...contactChips(), menuChip]);
  }

  const openChat = () => {
    setOpen(true);
    setTip(false);
    setDot(false);
    document.body.classList.add("chat-open");
    sessionStorage.setItem("dpc-seen", "1");
    if (!started.current) {
      started.current = true;
      const h = new Date().getHours();
      say(`${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}! 🙏 I'm the assistant on Debasish Panigrahi's website.`);
      menu("I can tell you about him, his work, joining the team and more. What would you like to know?");
    }
    setTimeout(() => inp.current?.focus({ preventScroll: true }), 60);
  };
  const closeChat = () => {
    setOpen(false);
    document.body.classList.remove("chat-open");
    btn.current?.focus({ preventScroll: true });
  };

  const chipEl = ([label, act]: Chip) =>
    typeof act === "function" ? (
      <button key={label} type="button" onClick={() => (user(label), act())}>
        {label}
      </button>
    ) : (
      <a
        key={label}
        href={act.href}
        className={act.g ? "g" : undefined}
        {...(/^https?:/.test(act.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() => act.href.startsWith("#") && matchMedia("(max-width:560px)").matches && closeChat()}
      >
        {label}
      </a>
    );

  return (
    <>
      <div className="fl">
        {top && (
          <button className="fb top" type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>
            <Icon n="up" />
          </button>
        )}
        <button ref={btn} className="fb bot" type="button" aria-label="Chat with the website assistant" aria-expanded={open} aria-controls="dpchat" onClick={() => (open ? closeChat() : openChat())}>
          <Icon n="bot" />
          {dot && <span className="bdot" aria-hidden="true" />}
          {tip && !open && <span className="btip">👋 Namaskar! Need help? Chat with us</span>}
        </button>
        {waHref ? (
          <a className="fb wa" href={waHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <Icon n="wa" />
          </a>
        ) : tel ? (
          <a className="fb call" href={`tel:${tel}`} aria-label="Call">
            <Icon n="phone" />
          </a>
        ) : null}
      </div>
      {open && (
        <div className="chat" id="dpchat" role="dialog" aria-label="Website assistant" onKeyDown={(e) => e.key === "Escape" && closeChat()}>
          <div className="chat-hd">
            <span className="chat-av" aria-hidden="true">DP</span>
            <div>
              <b>DP Assistant</b>
              <small>Online · replies instantly</small>
            </div>
            <button type="button" className="chat-x" aria-label="Close chat" onClick={closeChat}>
              ×
            </button>
          </div>
          <div className="chat-log" ref={logRef} aria-live="polite">
            {log.map((m) => (
              <div key={m.id} style={{ display: "contents" }}>
                <div className={`cm ${m.from}`}>{m.body}</div>
                {m.chips && <div className="chips">{m.chips.map(chipEl)}</div>}
              </div>
            ))}
            {typing && (
              <div className="typing">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
          <form
            className="chat-f"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              const q = text.trim();
              if (!q) return;
              setText("");
              user(q);
              answer(q);
            }}
          >
            <input ref={inp} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Type your question…" aria-label="Your message" />
            <button type="submit" aria-label="Send">
              <Icon n="send" />
            </button>
          </form>
          <div className="chat-ft">Automatic assistant · for a person, choose “Talk to the team”</div>
        </div>
      )}
    </>
  );
}
