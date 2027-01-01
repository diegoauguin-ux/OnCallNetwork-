import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, Check, Music2, PartyPopper } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import DjEnquiryForm from "@/components/dj/dj-enquiry-form";
import PackageCta from "@/components/dj/package-cta";
import DjJsonLd, { DJ_ROOT_CRUMBS } from "@/components/dj/dj-jsonld";
import DjStickyCta from "@/components/dj/dj-sticky-cta";
import { DJ, DJ_AREAS_DETAIL, DJ_BASE_PATH, DJ_BENEFITS, DJ_FAQS, DJ_STEPS, DJ_TRUST, formatFrom } from "@/lib/dj";
import { DJ_SUBPAGES, DJ_SUBPAGE_PATH } from "@/lib/dj-pages";

const FROM = formatFrom(DJ.packages[0].from);
const TITLE = `DJ Hire Sydney | Corporate & Private Events | From ${FROM}`;
const DESCRIPTION = `Sydney DJ hire for corporate and private events. Reggaeton, Latin, house, R&B, hip-hop and Top 40. Sound and lighting packages from ${FROM}.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "dj sydney",
    "dj hire sydney",
    "corporate dj sydney",
    "party dj sydney",
    "birthday dj sydney",
    "open format dj sydney",
    "corporate event dj sydney cbd",
    "christmas party dj sydney",
    "office party dj sydney",
    "product launch dj sydney",
    "latin dj sydney",
    "reggaeton dj sydney",
    "cocktail event dj sydney",
  ],
  alternates: { canonical: DJ_BASE_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: DJ_BASE_PATH,
    siteName: "On Call Network",
    locale: "en_AU",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "On Call Network: DJ hire in Sydney" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-image.png"] },
};

const STEP_ICONS = [CalendarDays, Music2, PartyPopper];

export default function DjHirePage() {
  return (
    <>
      <DjJsonLd
        crumbs={DJ_ROOT_CRUMBS}
        faqs={DJ_FAQS.map((f) => ({ q: f.q, a: f.a }))}
        serviceName="DJ hire and event entertainment in Sydney"
        servicePath={DJ_BASE_PATH}
        withCatalog
        withPerson
      />
      <Header />
      <main>
        <section className="pt-32 md:pt-44">
          <div className={`wrap ${DJ.photo ? "grid items-center gap-12 lg:grid-cols-12" : ""}`}>
            <div className={DJ.photo ? "lg:col-span-7" : ""}>
            <p className="eyebrow mb-8">DJ hire, Sydney</p>
            <h1 className="h-display h-hero max-w-[16ch]">
              DJ hire in Sydney for <em className="italic text-forest">corporate and private</em> events.
            </h1>
            <p className="mt-8 max-w-[56ch] text-[19px] leading-[1.55] text-ink/75">
              Reggaeton, Latin, house, R&amp;B, hip-hop and Top 40, with sound and lighting for work functions, birthdays, weddings and venue nights across Sydney. Packages from {FROM}. Led by resident DJ{" "}
              {DJ.residentDj}.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#quote" className="btn btn-accent h-[56px] px-8 text-[16px]">Get a free quote</a>
              <a href="#packages" className="btn btn-outline h-[56px] px-7">See packages</a>
            </div>
            <p className="mt-4 text-[14px] text-muted">Written quote within one business day. No obligation.</p>
            <ul className="mt-14 grid gap-3 border-t border-ink pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {DJ_TRUST.map((t) => (
                <li key={t} className="flex gap-3 text-[15px] text-ink/80">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-accent" />
                  {t}
                </li>
              ))}
            </ul>
            </div>
            {DJ.photo && (
              <div className="lg:col-span-5">
                <Image
                  src={DJ.photo.src}
                  alt={DJ.photo.alt}
                  width={DJ.photo.width}
                  height={DJ.photo.height}
                  priority
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="mx-auto h-auto w-full max-w-[460px] rounded-md object-cover lg:ml-auto lg:mr-0"
                />
              </div>
            )}
          </div>
        </section>

        <section className="border-y border-line bg-white py-20 md:py-24">
          <div className="wrap">
            <p className="eyebrow mb-6">Why book with us</p>
            <h2 className="h-display h-section max-w-[20ch]">A DJ that makes your event easy.</h2>
            <ul className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {DJ_BENEFITS.map((b) => (
                <li key={b.t} className="flex gap-4">
                  <Check className="mt-1.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-[24px] leading-tight tracking-tight">{b.t}</h3>
                    <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink/70">{b.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="packages" className="py-24 md:py-32">
          <div className="wrap">
            <p className="eyebrow mb-6">Packages</p>
            <h2 className="h-display h-section max-w-[18ch]">Pick a starting point.</h2>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {DJ.packages.map((p) => (
                <article
                  key={p.id}
                  className={`flex flex-col rounded-md border p-8 ${p.featured ? "border-ink bg-white shadow-sm" : "border-line bg-paper"}`}
                >
                  {p.featured && <p className="eyebrow mb-3 !text-accent">Recommended for year-end events</p>}
                  <h3 className="font-display text-[34px] leading-none tracking-tight">{p.name}</h3>
                  <p className="mt-5 flex items-end gap-2">
                    <span className="sr-only">Starting price</span>
                    <span className="num font-display text-[56px] leading-[0.9] tracking-tight text-forest">
                      <span className="mr-1 text-[18px] text-muted">from</span>{formatFrom(p.from)}
                    </span>
                    <span className="pb-1 text-[14px] text-muted">AUD, {p.hours}</span>
                  </p>
                  <p className="mt-4 text-[15px] text-ink/70">{p.bestFor}</p>
                  <ul className="mt-6 space-y-3 text-[15px] text-ink/80">
                    {p.includes.map((i) => (
                      <li key={i} className="flex gap-3">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-accent" />
                        {i}
                      </li>
                    ))}
                  </ul>
                  <PackageCta id={p.id} className="btn btn-solid mt-8 w-full">Request this package</PackageCta>
                </article>
              ))}
            </div>
            <p className="mt-6 max-w-[78ch] text-[13.5px] leading-relaxed text-muted">
              {DJ.pricingNote} {DJ.extraHours}
            </p>
          </div>
        </section>

        <section id="how-it-works" className="bg-forest py-24 text-paper md:py-32">
          <div className="wrap">
            <p className="eyebrow mb-6 !text-paper/60">How it works</p>
            <h2 className="h-display h-section max-w-[16ch] !text-paper">Booking is easy. Three steps.</h2>
            <ol className="mt-14 grid border-t border-paper/25 md:grid-cols-3">
              {DJ_STEPS.map((st, i) => {
                const Icon = STEP_ICONS[i];
                return (
                  <li key={st.t} className="border-b border-paper/20 py-8 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
                    <div className="flex items-center gap-4">
                      <span className="num font-display text-[56px] leading-none text-accent-light">{String(i + 1).padStart(2, "0")}</span>
                      <Icon className="h-7 w-7 text-paper/70" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-[28px] leading-tight tracking-tight">{st.t}</h3>
                    <p className="mt-2 text-[15.5px] text-paper/75">{st.d}</p>
                  </li>
                );
              })}
            </ol>
            <a href="#quote" className="btn btn-accent mt-12 h-[56px] px-8 text-[16px]">Get a free quote</a>
          </div>
        </section>

        <section className="bg-white py-24 md:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-6">Events we play</p>
              <h2 className="h-display h-section">Events we play across Sydney.</h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <ul className="grid gap-3 sm:grid-cols-2">
                {DJ.eventTypes.map((e) => (
                  <li key={e} className="flex gap-3 border-b border-line pb-3 text-[16px] text-ink/80">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-accent" />
                    {e}
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[15px] text-ink/70">Looking for a specific style or occasion?</p>
              <ul className="mt-2 space-y-1.5">
                {DJ_SUBPAGES.map((s) => (
                  <li key={s.slug}>
                    <Link href={DJ_SUBPAGE_PATH(s.slug)} className="text-[16px] underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                      {s.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="areas" className="bg-white py-24 md:py-32">
          <div className="wrap">
            <p className="eyebrow mb-6">Where we play</p>
            <h2 className="h-display h-section max-w-[18ch]">Across Sydney, from the CBD to the beaches.</h2>
            <div className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2">
              {DJ_AREAS_DETAIL.map((a) => (
                <div key={a.t} className="bg-paper p-7">
                  <h3 className="font-display text-[26px] leading-tight tracking-tight">{a.t}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-ink/70">{a.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[14px] text-muted">CBD and inner-city dates are our home base. Pricing for other areas depends on distance and access, and is confirmed in your written quote.</p>
          </div>
        </section>

        <section className="py-24 md:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-6">Music</p>
              <h2 className="h-display h-section">Latin energy, open-format range.</h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="eyebrow mb-3">Our specialty</p>
              <ul className="flex flex-wrap gap-2">
                {DJ.musicHeadline.map((m) => (
                  <li key={m} className="rounded-full bg-forest px-4 py-2 text-[14.5px] text-paper">{m}</li>
                ))}
              </ul>
              <p className="eyebrow mb-3 mt-8">Also</p>
              <ul className="flex flex-wrap gap-2">
                {DJ.musicAlso.map((m) => (
                  <li key={m} className="rounded-full border border-ink/25 px-4 py-2 text-[14.5px] text-ink/80">{m}</li>
                ))}
              </ul>
              {DJ.mixLinks.length > 0 && (
                <div className="mt-8">
                  <p className="eyebrow mb-3">Listen</p>
                  <ul className="space-y-1.5">
                    {DJ.mixLinks.map((l) => (
                      <li key={l.url}>
                        <a href={l.url} target="_blank" rel="noopener noreferrer" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-8 text-[15px] text-ink/70">
                Instagram:{" "}
                <a href={DJ.instagram} target="_blank" rel="noopener noreferrer" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  @djdiegopascal
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="py-24 md:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-6">About</p>
              <h2 className="h-display h-section">Who you are booking.</h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="max-w-[58ch] text-[17px] leading-relaxed text-ink/75">
                On Call Network delivers DJ and event sound for Sydney businesses and private clients, led by resident DJ {DJ.residentDj}, who has more than ten
                years of experience DJing in clubs and at corporate and private events. These entertainment services are supplied directly by
                On Call Network under a written quote.
              </p>
              {DJ.livePhoto && (
                <Image
                  src={DJ.livePhoto.src}
                  alt={DJ.livePhoto.alt}
                  width={DJ.livePhoto.width}
                  height={DJ.livePhoto.height}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="mt-10 h-auto w-full rounded-md object-cover"
                />
              )}
            </div>
          </div>
        </section>

        <section id="faq" className="bg-white py-24 md:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-6">Questions</p>
              <h2 className="h-display h-section">Before you enquire.</h2>
            </div>
            <dl className="border-t border-ink lg:col-span-7 lg:col-start-6">
              {DJ_FAQS.map((f) => (
                <div key={f.q} className="border-b border-line py-6">
                  <dt className="font-display text-[26px] leading-snug tracking-tight">{f.q}</dt>
                  <dd className="mt-2 max-w-[56ch] text-[16px] leading-relaxed text-ink/70">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="quote" className="scroll-mt-20 py-24 md:py-32">
          <div className="wrap grid gap-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow mb-6">Get a quote</p>
              <h2 className="h-display h-section">Tell us about your event.</h2>
              <p className="mt-5 max-w-[44ch] text-[17px] text-ink/70">
                Send the date, venue and hours. We aim to reply with a written quote within one business day.
              </p>
              <p className="mt-6 text-[15px] text-ink/70">
                Prefer email?{" "}
                <a href="mailto:hello@oncallnetwork.com.au" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  hello@oncallnetwork.com.au
                </a>
              </p>
            </div>
            <DjEnquiryForm sourcePage={DJ_BASE_PATH} />
          </div>
        </section>
      </main>
      <DjStickyCta />
      <Footer />
    </>
  );
}
