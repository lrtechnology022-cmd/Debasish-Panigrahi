import Floating from "@/components/site/Floating";
import Gallery from "@/components/site/Gallery";
import Header from "@/components/site/Header";
import Hero from "@/components/site/Hero";
import Icon, { Wheel } from "@/components/site/Icons";
import JoinForm from "@/components/site/JoinForm";
import Journey, { type Event } from "@/components/site/Journey";
import Reveal from "@/components/site/Reveal";
import LrCredit from "@/components/LrCredit";
import { getContent } from "@/lib/db";
import { ROLES, TEXT_DEFAULTS } from "@/lib/texts";

export const dynamic = "force-dynamic";

const WORK_ICONS = ["heart", "laptop", "food"];
const WORK_KINDS = ["Social service", "Technology", "Food & hospitality"];
const media = (k: string) => `/api/media/${k}`;
const yearOf = (y: string) => +(y.match(/\d{4}/)?.[0] ?? 0);
function ytThumb(u: string) {
  const m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : "";
}

export default async function Home() {
  const c = await getContent();
  const s = c.settings;
  const t = (k: string) => c.texts[k] || TEXT_DEFAULTS[k];

  const slides = [
    ...(s.hideBanner && c.slides.length ? [] : [{ src: "/hero.jpg", alt: "Debasish Panigrahi with folded hands, in front of a crowd and the Indian flag" }]),
    ...c.slides.slice(0, 5).reverse().map((x, i) => ({ src: media(x.asset), alt: x.caption || `Debasish Panigrahi, photo ${i + 1}`, caption: x.caption })),
  ];
  const events: Event[] = [...c.timeline]
    .sort((a, b) => yearOf(a.year) - yearOf(b.year) || a.ts - b.ts)
    .map((x) => ({ id: x.id, year: x.year, title: x.title, text: x.text, img: x.asset ? media(x.asset) : "" }));
  if (!events.length)
    events.push({ id: "ex", year: "Year", title: "Your first milestone", text: "Life events with photos will appear here: education, a business, a campaign, a big day.", img: "", ex: true });

  const links = [
    ["#about", "nAbout"],
    ["#journey", "nJourney"],
    ["#work", "nWork"],
    ["#gallery", "nGallery"],
    ["#press", "nPress"],
    ["#contact", "nContact"],
  ].map(([href, k]) => ({ href, label: t(k) }));
  const work = [1, 2, 3].map((n) => ({ l: t(`w${n}l`), t: t(`w${n}t`), p: t(`w${n}p`) }));
  const feats = [
    ["users", "r1"],
    ["cap", "r2"],
    ["heart", "r3"],
    ["chart", "r4"],
  ];
  const tel = s.phone.replace(/[^\d+]/g, "");
  const contacts = [
    s.phone && { cls: "ph", icon: "phone", href: `tel:${tel}`, b: "Call", sm: s.phone },
    s.email && { cls: "", icon: "mail", href: `mailto:${s.email}`, b: "Email", sm: s.email },
    s.wa && { cls: "wa", icon: "wa", href: s.wa, b: "WhatsApp Channel", sm: "Daily updates" },
    s.fb && { cls: "fb", icon: "fb", href: s.fb, b: "Facebook", sm: "Follow on Facebook" },
    s.ig && { cls: "ig", icon: "ig", href: s.ig, b: "Instagram", sm: "Photos and reels" },
    s.yt && { cls: "yt", icon: "yt", href: s.yt, b: "YouTube", sm: "Watch videos" },
  ].filter(Boolean) as { cls: string; icon: string; href: string; b: string; sm: string }[];

  const Head = ({ eb, h, sub, center }: { eb: string; h: string; sub?: string; center?: boolean }) => (
    <div className={`head rv${center ? " c" : ""}`}>
      <span className="eyebrow">{eb}</span>
      <h2 className="h2">{h}</h2>
      {sub && <p className="sub">{sub}</p>}
    </div>
  );

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Reveal />
      <Header links={links} join={t("nJoin")} logo={s.logo} />

      <main id="top">
        <section className="hero" aria-label="Welcome">
          <Wheel />
          <Wheel className="b" />
          <div className="w">
            <div className="frame">
              <Hero slides={slides} />
            </div>
            <div className="hero-row">
              <div className="who">
                <span className="pulse" aria-hidden="true" />
                <div>
                  <h1>Debasish Panigrahi</h1>
                  Social worker · Founder, True Kind Foundation · Odisha
                </div>
              </div>
              <div className="ctas">
                <a className="btn" href="#join">
                  {t("cta1")}
                  <span className="ar"><Icon n="arrow" /></span>
                </a>
                <a className="btn ghost" href="#journey">{t("cta2")}</a>
                <a className="btn ghost" href="#press">{t("cta3")}</a>
              </div>
            </div>
          </div>
        </section>

        <div className="strip" aria-label={`${t("st1")}, ${t("st2")}, ${t("st3")}`}>
          <div className="tr" aria-hidden="true">
            {Array.from({ length: 4 }).flatMap((_, r) => ["st1", "st2", "st3"].map((k) => <span key={r + k}>{t(k)}</span>))}
          </div>
        </div>

        {s.wa && (
          <div className="wa-bar">
            <div className="w">
              <span>{t("waText")}</span>
              <a className="btn sm" href={s.wa} target="_blank" rel="noopener noreferrer">
                <Icon n="wa" /> Join the Channel
              </a>
            </div>
          </div>
        )}

        <section id="about" className="sec">
          <Wheel />
          <div className="w">
            <Head eb={t("eAbout")} h={t("hAbout")} />
            <div className="about">
              <p className="about-txt rv">{s.about}</p>
              <blockquote className="quote rv d1">
                <p>{t("quote")}</p>
                <footer>{t("quoteBy")}</footer>
              </blockquote>
            </div>
            <div className="feats">
              {feats.map(([ic, k], i) => (
                <div key={k} className={`feat rv d${i}`}>
                  <span className="ico"><Icon n={ic} /></span>
                  <h3>{t(k + "t")}</h3>
                  <p>{t(k + "p")}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="journey" className="sec alt">
          <Wheel className="l" />
          <div className="w">
            <Journey items={events} head={<Head eb="Milestones" h={t("hJourney")} sub={t("sJourney")} />} />
          </div>
        </section>

        <section id="work" className="sec dark">
          <Wheel />
          <div className="w">
            <Head eb="Service & enterprise" h={t("hWork")} sub={t("sWork")} />
            <div className="bento">
              {work.map((w, i) => (
                <article key={i} className={`wk${i === 0 ? " big" : ""} rv d${i}`}>
                  <Icon n={WORK_ICONS[i]} className="wm" />
                  <div className="wk-top">
                    <span className="ico"><Icon n={WORK_ICONS[i]} /></span>
                    <span className="n">0{i + 1}</span>
                  </div>
                  <div className="wk-body">
                    <div className="tags">
                      <span className="t">{w.l}</span>
                      <span className="k">{WORK_KINDS[i]}</span>
                    </div>
                    <h3>{w.t}</h3>
                    <p>{w.p}</p>
                    {i === 0 && (
                      <a className="btn dark" href="#join">
                        Volunteer with the foundation
                        <span className="ar"><Icon n="arrow" /></span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="gallery" className="sec">
          <Wheel />
          <div className="w">
            <Head eb="Moments" h={t("hGallery")} sub={t("sGallery")} center />
            <Gallery pics={c.gallery.map((g) => ({ src: media(g.asset), caption: g.caption }))} />
          </div>
        </section>

        <section id="press" className="sec alt">
          <Wheel className="l" />
          <div className="w">
            <Head eb="Media coverage" h={t("hPress")} sub={t("sPress")} />
            {c.press.length ? (
              <div className="press">
                {c.press.map((p) => {
                  const video = p.kind === "video";
                  const img = p.asset ? media(p.asset) : video ? ytThumb(p.url) : "";
                  return (
                    <a key={p.id} className="pi rv" href={p.url || media(p.asset)} target="_blank" rel="noopener noreferrer">
                      <div className="th">
                        {img && <img src={img} alt="" loading="lazy" />}
                        {video ? <span className="play"><Icon n="play" /></span> : !img && <Icon n="news" />}
                        <span className="tag">{video ? "Video" : "Newspaper"}</span>
                      </div>
                      <div className="b">
                        <h3>{p.title}</h3>
                        <p>{[p.outlet, p.date].filter(Boolean).join(" · ")}</p>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="empty">News coverage will appear here soon.</div>
            )}
          </div>
        </section>

        <section id="contact" className="sec">
          <Wheel />
          <div className="w">
            <Head eb="Reach out" h={t("hContact")} sub={t("sContact")} />
            {contacts.length ? (
              <div className="cgrid">
                {contacts.map((x, i) => (
                  <a key={x.b} className={`cc ${x.cls} rv d${i % 4}`} href={x.href} {...(/^https?:/.test(x.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <span className="ico"><Icon n={x.icon} /></span>
                    <span>
                      <b>{x.b}</b>
                      <small>{x.sm}</small>
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="empty">Contact details will be added soon. Meanwhile, use the Join form below.</div>
            )}
          </div>
        </section>

        <section id="join" className="sec dark">
          <Wheel />
          <div className="w join">
            <div>
              <Head eb="Be part of the change" h={t("hJoin")} sub={t("sJoin")} />
              <ul className="perks rv">
                <li>Work on the ground for your village, town and community</li>
                <li>Join the youth wing, events, social media or bring your professional skills</li>
                <li>Approved volunteers get a digital volunteer card</li>
              </ul>
              <a className="card-link" href="/card">
                <Icon n="id" /> Already a volunteer? Open your card →
              </a>
            </div>
            <JoinForm />
          </div>
        </section>
      </main>

      <footer className="ft">
        <div className="w ft-top">
          <div>
            <a className="brand" href="#top">
              <span className="logo">{s.logo ? <img src={media(s.logo)} alt="" /> : "DP"}</span>
              <span>DEBASISH <i>PANIGRAHI</i></span>
            </a>
            <p>{t("quote")}</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {links.map((l) => (
                <li key={l.href}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Get involved</h4>
            <ul>
              <li><a href="#join">{t("nJoin")}</a></li>
              <li><a href="/card">Volunteer card</a></li>
              {s.phone && <li><a href={`tel:${tel}`}>{s.phone}</a></li>}
              {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            </ul>
          </div>
        </div>
        <div className="w ft-bot">
          <span>{t("fText")}</span>
          <LrCredit inline />
          <span>Serving people · Empowering youth · Building communities</span>
        </div>
      </footer>

      <Floating info={{ about: s.about, work, roles: ROLES, phone: s.phone, email: s.email, wa: s.wa }} />
    </>
  );
}
