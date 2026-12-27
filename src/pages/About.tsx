import { Card } from "@/components/ui/card";
import { Helmet } from "react-helmet";
import { Mail, ArrowRight, Shield, Zap, FlaskConical, Bug, Database, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { staggerVars } from "@/components/depth/depthVars";
import { HeadingWheels } from "@/components/depth/WheelStage";
import { CONTACT_EMAIL, siteIdentityJsonLd } from "@/lib/schema";
import { TEAM_AUTHOR_LINKS } from "@/lib/teamLinks";
import { OptimizedImage } from "@/components/OptimizedImage";
import armghanaZeeshan from "@/assets/armghana-zeeshan.jpg";
import zohaZeeshan from "@/assets/zoha-zeeshan.jpg";
import logo from "@/assets/logo.svg";
import oldLogo from "@/assets/logo-2026-pinwheel.png";
import jahangirSeo from "@/assets/Jahangir-SEO.jpeg";
import faisalZahir from "@/assets/faisal-zahir.jpg";

/** Same order as TEAM_AUTHOR_LINKS: Armghana, Zoha, Raja, Faisal. */
const TEAM_AVATARS = [armghanaZeeshan, zohaZeeshan, jahangirSeo, faisalZahir];

const About = () => {
  return (
    <>
      <Helmet>
        <title>About Us - Online Spin Wheel</title>
        <meta
          name="description"
          content="Online Spin Wheel is built by a small dedicated team: Armghana Zeeshan (CEO), Zoha Zeeshan (Co-Founder), Raja Jahangir (SEO Specialist), and Faisal Zahir (Digital Marketing). Learn how every spin is randomized and what our fairness study found."
        />
        <link rel="canonical" href="https://onlinespinwheel.fun/about-us" />
        <meta property="og:title" content="About Us - Online Spin Wheel" />
        <meta
          property="og:description"
          content="Online Spin Wheel is built by a small dedicated team: Armghana Zeeshan (CEO), Zoha Zeeshan (Co-Founder), Raja Jahangir (SEO Specialist), and Faisal Zahir (Digital Marketing)."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://onlinespinwheel.fun/about-us" />
        <meta property="og:image" content="https://onlinespinwheel.fun/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="About Us - Online Spin Wheel" />
        {/* The team is described on this page, so the full Organization and Person
            entities live here and on the home page only (Google's Organization guidance). */}
        <script type="application/ld+json">{JSON.stringify(siteIdentityJsonLd())}</script>
      </Helmet>

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        <div className="relative text-center mb-10 md:mb-16 pt-6 pb-6 md:pt-16 md:pb-20">
          <HeadingWheels faces={["raffle-wheel", "home"]} />
          <h1 className="relative z-[3] dz-display text-4xl sm:text-5xl md:text-6xl mb-6 text-foreground">
            About Online Spin Wheel
          </h1>
          <p className="relative z-[3] text-lg md:text-xl text-muted-foreground">
            A small team making fair random choices accessible to everyone
          </p>
        </div>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10 border-primary/15 bg-primary/5">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Our team</h2>
          </div>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
            Online Spin Wheel is built and maintained by a small independent team dedicated solely to
            this product, not a multi-property agency. We focus on one job: free, fast, trustworthy
            spin wheels for classrooms, giveaways, streamers, and everyday decisions.
          </p>
          <ul className="dz-stagger grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TEAM_AUTHOR_LINKS.map((member, i) => (
              <li key={member.to} style={staggerVars(i)}>
                <Link
                  to={member.to}
                  className="dz-plate dz-lift flex flex-col items-center text-center gap-3 rounded-2xl p-5 hover:border-primary/40"
                >
                  <div className="h-20 w-20 rounded-full overflow-hidden border border-border/60 shrink-0">
                    <OptimizedImage
                      src={TEAM_AVATARS[i]}
                      alt={member.label}
                      className="h-full w-full object-cover"
                      width={160}
                      height={160}
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{member.label}</p>
                    <p className="text-sm text-muted-foreground">{member.role}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <h2 className="dz-display text-2xl md:text-4xl font-bold mb-4 md:mb-6">Why we built it</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p className="text-base md:text-lg">
              The site started because too many online spinners were slow, buried in ads, or vague
              about whether their results were genuinely random. In early 2026 we launched a
              straightforward, cleanly designed way to make random choices, pick contest winners, and
              gamify classrooms without logins or bloated interfaces.
            </p>
            <p className="text-base md:text-lg">
              A simple decision should not turn into a long argument, and an online giveaway should
              not lose trust because the picker looked fake. That is why the wheel works on any device
              and makes every decision both transparent and fun.
            </p>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <h2 className="dz-display text-2xl md:text-4xl font-bold mb-4 md:mb-6">What each of us does</h2>
          <div className="space-y-6 text-muted-foreground leading-relaxed">
            <div className="flex items-start gap-4">
              <Link to="/author/armghana-zeeshan" className="shrink-0">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-border/60">
                  <OptimizedImage
                    src={armghanaZeeshan}
                    alt="Armghana Zeeshan"
                    className="h-full w-full object-cover"
                    width={112}
                    height={112}
                    loading="lazy"
                  />
                </div>
              </Link>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  <Link to="/author/armghana-zeeshan" className="text-primary underline underline-offset-2">
                    Armghana Zeeshan
                  </Link>
                  , CEO
                </h3>
                <p className="text-base md:text-lg">
                  Sets product direction and business priorities: which wheels ship, how we keep the core
                  tool free, and how we communicate about fairness and privacy with users and partners.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Link to="/author/zoha-zeeshan" className="shrink-0">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-border/60">
                  <OptimizedImage
                    src={zohaZeeshan}
                    alt="Zoha Zeeshan"
                    className="h-full w-full object-cover"
                    width={112}
                    height={112}
                    loading="lazy"
                  />
                </div>
              </Link>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  <Link to="/author/zoha-zeeshan" className="text-primary underline underline-offset-2">
                    Zoha Zeeshan
                  </Link>
                  , Co-Founder
                </h3>
                <p className="text-base md:text-lg">
                  Co-Founder responsibilities include company direction with the CEO, user experience
                  across phones and projectors, specialty-wheel roadmap priorities, honest trust signals,
                  and releasing new pages with accurate content and testing.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Link to="/author/raja-jahangir" className="shrink-0">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-border/60">
                  <OptimizedImage
                    src={jahangirSeo}
                    alt="Raja Jahangir"
                    className="h-full w-full object-cover"
                    width={112}
                    height={112}
                    loading="lazy"
                  />
                </div>
              </Link>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  <Link to="/author/raja-jahangir" className="text-primary underline underline-offset-2">
                    Raja Jahangir
                  </Link>
                  , SEO Specialist
                </h3>
                <p className="text-base md:text-lg">
                  Owns search and discovery strategy across SEO, AEO, AIO, GEO, and SXO: wheel copy,
                  guides, blog posts, structured data, and the pre-launch testing checklist every page
                  must pass.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Link to="/author/faisal-zahir" className="shrink-0">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-border/60">
                  <OptimizedImage
                    src={faisalZahir}
                    alt="Faisal Zahir"
                    className="h-full w-full object-cover"
                    width={112}
                    height={112}
                    loading="lazy"
                  />
                </div>
              </Link>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  <Link to="/author/faisal-zahir" className="text-primary underline underline-offset-2">
                    Faisal Zahir
                  </Link>
                  , Digital Marketing
                </h3>
                <p className="text-base md:text-lg">
                  Handles digital and performance marketing, including Meta Ads, so teachers, giveaway
                  hosts, and streamers discover free spin wheels that match what each page actually
                  offers.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <FlaskConical className="h-6 w-6 text-primary" />
            <h2 className="dz-display text-2xl md:text-4xl font-bold">How fairness is checked</h2>
          </div>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p className="text-base md:text-lg">
              Fairness is a team practice, not a marketing line. Every spin picks its result using
              your browser&apos;s built-in secure random generator, the same kind of randomness used
              for encryption keys, never a simple predictable formula.
            </p>
            <p className="text-base md:text-lg">
              We also ran an automated fairness check: 100,000 simulated spins across ten common
              wheel sizes, from 2 to 36 segments, tested with a chi-square test for uniform
              distribution. The results are published openly, including the one size that fell
              outside the test&apos;s cutoff. Read the full explanation on our{" "}
              <Link to="/how-randomness-works" className="text-primary underline underline-offset-2 font-medium">
                how randomness works
              </Link>{" "}
              page and the real numbers in our{" "}
              <Link to="/spin-wheel-fairness-study" className="text-primary underline underline-offset-2 font-medium">
                100,000-spin fairness study
              </Link>
              . Writing about the tool or building a lesson around it? Our{" "}
              <Link to="/press-kit" className="text-primary underline underline-offset-2 font-medium">
                press kit and resources
              </Link>{" "}
              page has the embed widget, printable, and logo in one place.
            </p>
          </div>
        </Card>

        <Card id="logo" className="dz-rise scroll-mt-28 rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10 md:items-center">
            <img
              src={logo}
              alt="The Online Spin Wheel logo: a yellow prize wheel with a winking face"
              width={208}
              height={208}
              loading="lazy"
              className="w-36 h-36 md:w-52 md:h-52"
            />
            <div>
              <h2 className="dz-display text-2xl md:text-4xl font-bold mb-4">Our new logo</h2>
              <div className="space-y-4 text-base md:text-lg text-muted-foreground leading-relaxed">
                <p>
                  In December 2026 we redrew our logo. Look at the closed eye: it is the pointer,
                  the small triangle that picks the winner on every wheel here. The open eye is the
                  white hub in the middle, the mouth is a slice, and the dots are the pegs around
                  the edge.
                </p>
                <p>
                  Our old mark, the rainbow pinwheel{" "}
                  <img src={oldLogo} alt="" width={28} height={28} loading="lazy" className="inline-block h-7 w-7 align-middle" />
                  , looked much like other spinner sites. We wanted one you can recognize in a
                  crowded row of browser tabs. The wheels, and how they pick, did not change.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <h2 className="dz-display text-2xl md:text-4xl font-bold mb-4 md:mb-6">The science of fairness</h2>
          <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
            <Card className="p-4 bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="h-5 w-5 text-primary" />
                <h3 className="text-lg md:text-xl font-semibold">Cryptographic security</h3>
              </div>
              <p className="text-sm md:text-base text-muted-foreground">
                We use the browser&apos;s secure random generator for hardware-level
                random seeds. Every spin is unpredictable and mathematically fair.
              </p>
            </Card>
            <Card className="p-4 bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="h-5 w-5 text-primary" />
                <h3 className="text-lg md:text-xl font-semibold">Real-world physics</h3>
              </div>
              <p className="text-sm md:text-base text-muted-foreground">
                The wheel simulates momentum and friction, so it spins and decelerates naturally
                instead of abruptly snapping to a winner.
              </p>
            </Card>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Database className="h-6 w-6 text-primary" />
            <h2 className="dz-display text-2xl md:text-4xl font-bold">
              What data we do &amp; don&apos;t collect
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">We never collect</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>
                    The names, numbers, or options you type into the wheel, they stay on your device.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Accounts, sign-ups, or passwords, none are required.</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">We do process</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>
                    Standard analytics, and ad measurement if advertising is enabled, to keep the tool free (see our{" "}
                    <Link to="/privacy-policy" className="text-primary underline underline-offset-2">
                      Privacy Policy
                    </Link>
                    ).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Your email and message if you contact us, used only to reply.</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Bug className="h-6 w-6 text-primary" />
            <h2 className="dz-display text-2xl md:text-4xl font-bold">Updates &amp; reporting a bug</h2>
          </div>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p className="text-base md:text-lg">
              Content is reviewed regularly and refreshed whenever tools, best practices, or your
              feedback call for it. Every tool page and blog post shows a visible &quot;Last updated&quot;
              date wired to real content changes.
            </p>
            <p className="text-base md:text-lg">
              Found a bug or spotted an error? Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline underline-offset-2 font-medium">
                {CONTACT_EMAIL}
              </a>{" "}
              with the page URL, your device and browser, and what happened versus what you expected.
              Reports are reviewed within 24 to 48 hours, and where valid, fixed and re-dated as soon
              as we can verify and ship the fix.
            </p>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 lg:p-10 mb-6 md:mb-10 bg-primary/5 border border-primary/20">
          <div className="flex flex-col items-center text-center">
            <Mail className="h-12 w-12 md:h-16 md:w-16 text-primary mb-4" />
            <h2 className="dz-display text-2xl md:text-4xl font-bold mb-4 md:mb-6">Get in touch</h2>
            <p className="text-base md:text-lg text-muted-foreground mb-4 max-w-2xl leading-relaxed">
              Questions, feedback, or ideas for a new wheel are always welcome.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-lg md:text-xl font-semibold text-primary hover:underline inline-flex items-center gap-2 transition-colors"
            >
              <Mail className="h-5 w-5" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </Card>

        <Card className="dz-rise rounded-3xl p-6 md:p-8 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-2 border-primary/20">
          <div className="text-center mb-4">
            <h3 className="text-xl md:text-2xl font-bold mb-2">Ready to get started?</h3>
            <p className="text-muted-foreground">Have questions or need help? We&apos;re here for you.</p>
          </div>
          <Link
            to="/contact-us"
            className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl mx-auto max-w-sm"
          >
            <Mail className="h-5 w-5" />
            <span>Contact Us</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </Card>
      </article>
    </>
  );
};

export default About;
