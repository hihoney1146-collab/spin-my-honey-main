import { Card } from "@/components/ui/card";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Code2, Ruler, ShieldCheck, GraduationCap, Tv, PenLine } from "lucide-react";
import {
  SITE_ORIGIN,
  breadcrumbListJsonLd,
  faqPageJsonLd,
} from "@/lib/schema";
import { WHEEL_HUB_PATH } from "@/lib/siteInternalLinks";

const CANONICAL = `${SITE_ORIGIN}/spin-wheel-widget`;

const BASIC_CODE = `<iframe
  src="${SITE_ORIGIN}/embed/random-name-picker-wheel"
  width="500"
  height="520"
  frameborder="0"
  title="Random Name Picker Wheel, Online Spin Wheel"
  style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"
></iframe>
<p style="text-align:center;margin-top:10px;font-size:14px;">
  <a href="${SITE_ORIGIN}/"
     target="_blank" rel="nofollow noopener">Online Spin Wheel</a>
</p>`;

const RESPONSIVE_CODE = `<div style="position:relative;width:100%;max-width:500px;aspect-ratio:500/520;">
  <iframe
    src="${SITE_ORIGIN}/embed/yes-or-no-wheel"
    style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px;"
    title="Yes or No Wheel, Online Spin Wheel"
  ></iframe>
</div>`;

const FAQS = [
  {
    question: "Is the embed free?",
    answer:
      "Yes. There is no fee, no account, and no key to request. Copy the iframe and paste it into your page.",
  },
  {
    question: "Which wheels can I embed?",
    answer:
      "Any wheel on the site. Swap the slug at the end of the embed URL. For example /embed/yes-or-no-wheel, /embed/random-number-wheel, or /embed/classroom-spinner. The full list is on the All Spin Wheels page.",
  },
  {
    question: "Do my visitors' entries get sent anywhere?",
    answer:
      "No. Entries are processed in the visitor's own browser and stay on their device, the same as on the full site. Nothing typed into an embedded wheel reaches our servers.",
  },
  {
    question: "Does the embed carry ads?",
    answer:
      "No. Embed pages are deliberately kept free of ad units, so a wheel dropped into a lesson page or a stream overlay stays clean.",
  },
  {
    question: "Can I change the size?",
    answer:
      "Yes. Edit the width and height attributes, or use the responsive wrapper shown above, which keeps the wheel square on phones. Below roughly 320 pixels wide the slice labels become hard to read.",
  },
  {
    question: "Why is the credit link marked nofollow?",
    answer:
      "Google's own guidance asks that links inside distributed widgets use rel=\"nofollow\", because the person embedding the widget did not place that link editorially. We follow that guidance. The link is there to tell your readers where the wheel came from, not to pass ranking signals.",
  },
  {
    question: "Do I have to keep the credit link?",
    answer:
      "We ask that you keep it so readers can find the tool, but the wheel will work if you remove it. Nothing is disabled either way.",
  },
];

const SpinWheelWidget = () => {
  return (
    <>
      <Helmet>
        <title>Embed a Free Spin Wheel on Your Site | Online Spin Wheel</title>
        <meta
          name="description"
          content="Put a free spin wheel on your own page with one iframe. No account, no fee, no ads in the embed, and entries stay in your visitor's browser."
        />
        <link rel="canonical" href={CANONICAL} />
        <meta property="og:title" content="Embed a Free Spin Wheel on Your Site" />
        <meta
          property="og:description"
          content="Copy one iframe and a spin wheel runs on your page. Free, no account, no ads in the embed."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:image" content={`${SITE_ORIGIN}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify([
            breadcrumbListJsonLd([
              { name: "Home", url: `${SITE_ORIGIN}/` },
              { name: "Embed a Spin Wheel" },
            ]),
          ])}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(
            faqPageJsonLd(
              FAQS.map((f) => ({ q: f.question, a: f.answer })),
              { pageUrl: CANONICAL },
            ),
          )}
        </script>
      </Helmet>

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="px-1">/</li>
            <li className="text-foreground font-medium">Embed a Spin Wheel</li>
          </ol>
        </nav>

        <h1 className="dz-display text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
          Embed a free spin wheel on your site
        </h1>
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-2xl">
          Paste one iframe and a working spin wheel runs on your page. There is no
          account to create, no fee, and no ad units inside the embed. Your readers
          spin it exactly as they would here, and whatever they type stays in their
          own browser.
        </p>

        <div className="space-y-6 md:space-y-8">
          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Code2 className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="dz-display text-xl md:text-2xl font-bold">The basic embed code</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground mb-4">
              This drops a fixed 500 by 520 pixel name picker onto your page. Change
              the slug after <code className="text-foreground">/embed/</code> to use a
              different wheel.
            </p>
            <pre
              tabIndex={0}
              role="region"
              aria-label="Basic spin wheel embed code"
              className="bg-background border border-border rounded-lg p-3 text-xs overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <code>{BASIC_CODE}</code>
            </pre>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Ruler className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="dz-display text-xl md:text-2xl font-bold">Making it responsive</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground mb-4">
              A fixed width can overflow a narrow phone screen. This wrapper keeps the
              wheel square and lets it shrink to the space available.
            </p>
            <pre
              tabIndex={0}
              role="region"
              aria-label="Responsive spin wheel embed code"
              className="bg-background border border-border rounded-lg p-3 text-xs overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <code>{RESPONSIVE_CODE}</code>
            </pre>
            <p className="text-sm text-muted-foreground mt-4">
              Below roughly 320 pixels of width the slice labels get hard to read, so
              give the wheel at least that much room.
            </p>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="dz-display text-xl md:text-2xl font-bold">
                What the embed does and does not do
              </h2>
            </div>
            <ul className="space-y-3 text-sm md:text-base text-muted-foreground">
              <li>
                <strong className="text-foreground">Entries stay on the device.</strong>{" "}
                Names typed into an embedded wheel are processed in your visitor's
                browser and are never sent to our servers. This is why the wheel suits
                classrooms, where the names are students.
              </li>
              <li>
                <strong className="text-foreground">No ads inside the embed.</strong>{" "}
                Embed pages carry no ad units, so the wheel does not bring advertising
                onto your page.
              </li>
              <li>
                <strong className="text-foreground">The spin is the same one.</strong>{" "}
                An embedded wheel uses the same secure browser randomness as the full
                site. Read{" "}
                <Link to="/how-randomness-works" className="text-primary underline underline-offset-2 font-medium">
                  how randomness works
                </Link>{" "}
                or the{" "}
                <Link to="/spin-wheel-fairness-study" className="text-primary underline underline-offset-2 font-medium">
                  100,000 spin fairness study
                </Link>
                .
              </li>
              <li>
                <strong className="text-foreground">The credit link is nofollow.</strong>{" "}
                Google asks that links inside distributed widgets use rel="nofollow",
                so ours does. It points readers back here and passes no ranking signal.
              </li>
            </ul>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <h2 className="dz-display text-xl md:text-2xl font-bold mb-5">Who tends to embed it</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <GraduationCap className="h-5 w-5 text-primary mb-2" aria-hidden="true" />
                <h3 className="font-semibold mb-1">Teachers</h3>
                <p className="text-sm text-muted-foreground">
                  A name picker on a class page or lesson site, so nobody argues about
                  whose turn it is. The{" "}
                  <Link to="/classroom-spinner" className="text-primary underline underline-offset-2">
                    classroom spinner
                  </Link>{" "}
                  embeds the same way.
                </p>
              </div>
              <div>
                <Tv className="h-5 w-5 text-primary mb-2" aria-hidden="true" />
                <h3 className="font-semibold mb-1">Streamers</h3>
                <p className="text-sm text-muted-foreground">
                  Add the embed URL as a browser source in OBS or Streamlabs. Streamer
                  mode gives a solid chroma key background you can key out.
                </p>
              </div>
              <div>
                <PenLine className="h-5 w-5 text-primary mb-2" aria-hidden="true" />
                <h3 className="font-semibold mb-1">Writers and bloggers</h3>
                <p className="text-sm text-muted-foreground">
                  A working wheel inside an article beats a screenshot, because the
                  reader can try the thing you are describing.
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-5">
              Browse every wheel you can embed on the{" "}
              <Link to={WHEEL_HUB_PATH} className="text-primary underline underline-offset-2 font-medium">
                all spin wheels
              </Link>{" "}
              page.
            </p>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8" id="faq">
            <h2 className="dz-display text-xl md:text-2xl font-bold mb-5">
              Embed questions, answered
            </h2>
            <div className="space-y-5">
              {FAQS.map((f) => (
                <div key={f.question}>
                  <h3 className="font-semibold mb-1">{f.question}</h3>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </article>
    </>
  );
};

export default SpinWheelWidget;
