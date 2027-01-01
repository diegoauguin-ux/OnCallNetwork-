import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/phone";

const BASE = "https://www.oncallnetwork.com.au";
const PATH = "/hospitality-staff-sydney";

export const metadata: Metadata = {
  title: { absolute: "Hospitality Staff Agency Sydney: Casual $99, Permanent 18%" },
  description:
    "Need waitstaff, baristas, bartenders, kitchen hands or a manager in Sydney? $99 flat per casual introduction, 18% for permanent hires. No hourly markup.",
  alternates: { canonical: PATH },
};

const ROLES = ["Waitstaff", "Baristas", "Bartenders", "Kitchen hands", "Cooks and chefs", "Supervisors", "Venue managers", "Head chefs"];

const STEPS = [
  { t: "Tell us the role", d: "Shifts, pay, suburb and what the person really needs to be good at. By phone or through the form." },
  { t: "We search and check", d: "Diego interviews the candidate, calls two past venue managers and checks RSA and work rights." },
  { t: "You trial and hire", d: "You meet the person, agree the rate and employ them directly. We stay out of their pay." },
];

const FAQ = [
  { q: "How much does it cost to hire casual hospitality staff?", a: "$99 per person, invoiced after their first confirmed shift. You pay the worker directly at the rate you agree, at or above the award. There is no hourly markup." },
  { q: "What do you charge for a permanent placement?", a: "18% of the first-year salary, payable when the person starts, with a 60-day replacement guarantee. The first three venues each month pay 15%." },
  { q: "How quickly can you find someone?", a: "It depends on the role, the pay and the shifts. We don't promise a time we can't keep. Call us and Diego will tell you honestly whether he can help." },
  { q: "What if the person doesn't turn up?", a: "If a casual misses the confirmed shift without at least 4 hours' notice, you don't pay the $99." },
  { q: "Are you a labour hire company?", a: "No. We introduce people and you employ them. Wages, super and rosters stay with your venue." },
  { q: "Which areas do you cover?", a: "The Sydney CBD, Inner West, Eastern Suburbs and North Shore. If you are somewhere else in Sydney, ask." },
];

export default function HospitalityStaffSydneyPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      serviceType: "Hospitality staff recruitment",
      name: "Hospitality staff agency in Sydney",
      url: `${BASE}${PATH}`,
      areaServed: { "@type": "City", name: "Sydney" },
      provider: { "@type": "EmploymentAgency", name: "On Call Network", url: BASE, telephone: "+61493906632" },
      offers: { "@type": "Offer", price: "99", priceCurrency: "AUD", description: "Casual introduction, per person" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <Header />
      <main className="pt-32 md:pt-40">
        {jsonLd.map((j, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
        ))}
        <div className="wrap">
          <p className="eyebrow mb-7">For Sydney venues</p>
          <h1 className="h-display h-hero max-w-[15ch]">Hospitality staff in Sydney, without the hourly markup.</h1>
          <p className="mt-7 max-w-[54ch] text-[19px] leading-[1.5] text-ink/75">
            On Call Network is a small hospitality staff agency run by one recruiter who also works in the industry. You hire the
            person directly and pay one fee.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/?service=casual#contact" className="btn btn-accent h-[52px] px-7">Tell us who you need</Link>
            <a href={PHONE_HREF} className="btn btn-outline h-[52px] px-7">Call {PHONE_DISPLAY}</a>
          </div>

          <section className="mt-24 grid gap-5 md:grid-cols-2">
            <div className="border border-ink bg-white p-8 md:p-10">
              <h2 className="font-display text-[34px] leading-tight tracking-tight">Casual staff</h2>
              <p className="num mt-5 font-display text-[72px] leading-[0.85] tracking-tight text-forest">$99</p>
              <p className="mt-5 text-[16.5px] text-ink/75">Per person, once. Invoiced after their first confirmed shift. If they don&apos;t show, you don&apos;t pay.</p>
            </div>
            <div className="bg-forest p-8 text-paper md:p-10">
              <h2 className="font-display text-[34px] leading-tight tracking-tight">Permanent staff</h2>
              <p className="num mt-5 font-display text-[72px] leading-[0.85] tracking-tight">18%</p>
              <p className="mt-5 text-[16.5px] text-paper/80">Of first-year salary, payable when they start. 60-day replacement guarantee. 15% for the first three venues each month.</p>
            </div>
          </section>

          <section className="mt-24">
            <h2 className="h-display h-section">Roles we recruit for</h2>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {ROLES.map((r) => (
                <li key={r} className="rounded-full border border-ink/25 px-5 py-2.5 text-[16px]">{r}</li>
              ))}
            </ul>
          </section>

          <section className="mt-24">
            <h2 className="h-display h-section">How it works</h2>
            <ol className="mt-8 grid border-t border-ink md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t} className="border-b border-line py-7 md:border-b-0 md:pr-8">
                  <span className="num font-display text-[28px] leading-none text-accent">{i + 1}</span>
                  <h3 className="mt-3 font-display text-[26px] leading-tight tracking-tight">{s.t}</h3>
                  <p className="mt-2 text-[16.5px] text-ink/75">{s.d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-24 max-w-[75ch]">
            <h2 className="h-display h-section">Questions venues ask</h2>
            <dl className="mt-6">
              {FAQ.map((f) => (
                <div key={f.q} className="border-b border-line py-6">
                  <dt className="font-display text-[25px] leading-snug tracking-tight">{f.q}</dt>
                  <dd className="mt-2 text-[17px] leading-relaxed text-ink/75">{f.a}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-[16px] text-ink/75">
              Prefer to hire on your own? Read{" "}
              <Link href="/guides/how-to-hire-hospitality-staff-sydney" className="underline decoration-accent decoration-2 underline-offset-4">how to hire hospitality staff in Sydney</Link>{" "}
              or use our{" "}
              <Link href="/guides/hospitality-job-description-template-australia" className="underline decoration-accent decoration-2 underline-offset-4">job description template</Link>.
            </p>
          </section>
        </div>
        <div className="h-24 md:h-32" />
      </main>
      <Footer />
    </>
  );
}
