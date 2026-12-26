import { Helmet } from "react-helmet";
import { HeadingWheels } from "@/components/depth/WheelStage";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, User } from "lucide-react";
import { BLOG_INDEX_PATH } from "@/lib/siteInternalLinks";
import { getAllBlogPosts } from "@/data/blogPosts";
import { BlogFeaturedImage } from "@/components/BlogFeaturedImage";
import { hasBlogFeaturedImage } from "@/lib/blogFeaturedImages";

const SITE_ORIGIN = "https://onlinespinwheel.fun";

const BlogIndex = () => {
  const posts = getAllBlogPosts();
  const canonical = `${SITE_ORIGIN}${BLOG_INDEX_PATH}`;

  return (
    <>
      <Helmet>
        <title>Blog | Online Spin Wheel</title>
        <meta
          name="description"
          content="Tips and guides for random name pickers, classroom spin wheels, office icebreakers, couples' dinner decisions, and virtual Secret Santa, fair decisions made fun."
        />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content="Blog | Online Spin Wheel" />
        <meta
          property="og:description"
          content="Fair picks, classroom ideas, team icebreakers, date-night spins, and holiday gifting, all with spin wheels."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
      </Helmet>

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        <header className="relative text-center mb-10 md:mb-14 pt-6 pb-4 md:pt-16 md:pb-20">
          <HeadingWheels faces={["zodiac-sign-wheel", "dinner-picker-wheel"]} />
          <p className="text-base font-semibold text-primary mb-2">Blog</p>
          <h1 className="relative z-[3] dz-display text-5xl sm:text-6xl md:text-7xl mb-5 text-foreground">
            Guides & ideas
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-[1.6] m-0">
            Practical articles on fair random selection, classrooms, teams, couples, and
            celebrations, powered by Online Spin Wheel.
          </p>
        </header>

        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 list-none p-0 m-0">
          {posts.map((post, i) => {
            const shortTitle = post.title.split("|")[0].trim();
            return (
              <li key={post.slug} className={i === 0 ? "md:col-span-2 md:mb-4" : undefined}>
                <Link
                  to={`${BLOG_INDEX_PATH}/${post.slug}`}
                  className={`group rounded-3xl ${i === 0 ? "grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 md:items-center" : "block"}`}
                >
                  {hasBlogFeaturedImage(post.slug) ? (
                    <BlogFeaturedImage
                      slug={post.slug}
                      alt={shortTitle}
                      className="rounded-3xl"
                      imageClassName="transition-[scale] duration-500 group-hover:[scale:1.03]"
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      sizes={i === 0 ? "(min-width: 1120px) 620px, (min-width: 768px) 58vw, 100vw" : "(min-width: 1120px) 528px, (min-width: 768px) 50vw, 100vw"}
                    />
                  ) : null}
                  <div className={i === 0 ? "" : "pt-5"}>
                    <div className="flex flex-col gap-4">
                    <div className="min-w-0">
                      <h2 className={`dz-display text-foreground mb-3 group-hover:text-primary transition-colors ${i === 0 ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"}`}>
                        {shortTitle}
                      </h2>
                      <p className="text-muted-foreground m-0 mb-4 text-base md:text-lg leading-[1.6] last:mb-0">
                        {post.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground leading-[1.6]">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-4 w-4 shrink-0 text-primary/80" />
                          {post.author}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 shrink-0 text-primary/80" />
                          Last updated{" "}
                          {new Date(post.updated + "T12:00:00").toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2 text-primary font-semibold shrink-0">
                      Read article
                      <ArrowRight className="h-4 w-4" />
                    </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </article>
    </>
  );
};

export default BlogIndex;
