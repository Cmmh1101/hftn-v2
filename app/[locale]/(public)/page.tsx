import Image from "next/image";
import { ArrowRight, FileText } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { Photo } from "@/components/ui/Photo";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { SponsorsStrip } from "@/components/site/SponsorsStrip";
import { VerseBanner } from "@/components/site/VerseBanner";
import { getGalleryGroups, getPrograms, getVerses, getProgramPhotosByProgram, getPublishedPosts, getSiteSettings } from "@/lib/queries";
import { getPublicUrl } from "@/lib/storage";
import { getVideoPoster } from "@/lib/video";
import { excerptFromHtml } from "@/lib/excerpt";
import { cn } from "@/lib/cn";

// Programs the home page links to by name.
const OUTREACH_SLUG = "outreach-programs-for-children-and-youth";
const RELIEF_SLUG = "disaster-relief";

// "Puerto Píritu, Anzoátegui, Venezuela" -> "Puerto Píritu"
function placeName(location: string) {
  return location.split(",")[0].trim();
}

// A mix of real photos from every place we have worked: take one from each
// location in turn, so the wall never shows the same jornada eight times.
function mosaicPhotos<T extends { photos: { storage_path: string | null }[] }>(groups: T[], max: number) {
  const picked: { group: T; path: string }[] = [];
  for (let round = 0; picked.length < max; round++) {
    let added = false;
    for (const group of groups) {
      const path = group.photos[round]?.storage_path;
      if (path && picked.length < max) {
        picked.push({ group, path });
        added = true;
      }
    }
    if (!added) break;
  }
  return picked;
}

// Tile shapes for the "faces" wall (5 columns on desktop): one large portrait
// block, then a rhythm of singles and one wide tile, as in the approved design.
const FACE_TILES = [
  "col-span-2 row-span-2",
  "",
  "",
  "",
  "",
  "",
  "",
  "md:col-span-2",
  "",
  "",
  "",
  "",
];

const SECTION = "mx-auto max-w-[1240px] px-5 sm:px-8";

export default async function HomePage() {
  const contentLocale = await getLocale();
  const [t, tA11y, stories, galleryGroups, settings, programs, programPhotos, verses] = await Promise.all([
    getTranslations("home"),
    getTranslations("a11y"),
    getPublishedPosts("story", contentLocale),
    getGalleryGroups(contentLocale),
    getSiteSettings(),
    getPrograms(contentLocale),
    getProgramPhotosByProgram(contentLocale),
    getVerses(contentLocale),
  ]);

  const coverOf = (p: (typeof programs)[number] | undefined) =>
    p ? (p.photo_path ?? programPhotos.get(p.id)?.[0]?.storage_path ?? null) : null;

  const flagship = programs.find((p) => p.category === "flagship");
  const outreach = programs.find((p) => p.slug === OUTREACH_SLUG);
  const relief = programs.find((p) => p.slug === RELIEF_SLUG);
  const reliefActive = relief?.status === "Active";

  const faces = mosaicPhotos(galleryGroups, FACE_TILES.length);
  // The hero collage: the large photo and the two small ones chosen in Admin >
  // Settings. An empty small slot shows the next newest gallery photo instead.
  const galleryFill = faces.filter(
    ({ path }) => path !== settings.hero_side_1_path && path !== settings.hero_side_2_path,
  );
  const heroSide = [settings.hero_side_1_path, settings.hero_side_2_path]
    .map((path) => (path ? { path, alt: t("heroPhotoAlt") } : null))
    .map((chosen) => {
      if (chosen) return chosen;
      const next = galleryFill.shift();
      return next ? { path: next.path, alt: next.group.caption || next.group.location } : null;
    })
    .filter((p): p is { path: string; alt: string } => p !== null);
  const inHero = new Set(heroSide.map(({ path }) => path));
  const wall = faces.length > 6 ? faces.filter(({ path }) => !inHero.has(path)) : faces;

  const featuredStory = stories[0];
  const homeVideoPoster = settings.home_video_url ? await getVideoPoster(settings.home_video_url) : null;

  const STATS = [
    { value: settings.families_reached, label: t("statFamiliesLong") },
    { value: settings.jornadas_completed, label: t("statJornadasLong") },
    { value: settings.scholarships_stat, label: t("statStudentsLong") },
    { value: settings.countries_served, label: t("statCountriesLong") },
  ];

  const SERVE = [
    {
      title: t("serveSchoolTitle"),
      body: t("serveSchoolBody"),
      href: flagship?.slug ? `/programs/${flagship.slug}` : "/programs",
      photo: coverOf(flagship),
      flagship: true,
    },
    { title: t("serveJornadasTitle"), body: t("serveJornadasBody"), href: "/jornadas", photo: coverOf(outreach), flagship: false },
    { title: t("serveCareTitle"), body: t("serveCareBody"), href: "/programs", photo: coverOf(relief), flagship: false },
  ];

  const docUrl = (path: string | null) => getPublicUrl(path) ?? "/impact#reports";
  const TRUST = [
    {
      title: t("trust501c3"),
      body: settings.ein ? t("trust501c3BodyEin", { ein: settings.ein }) : t("trust501c3Body"),
      href: docUrl(settings.letter_501c3_path),
      external: Boolean(settings.letter_501c3_path),
    },
    { title: t("trust990"), body: t("trust990Body"), href: docUrl(settings.form_990_path), external: Boolean(settings.form_990_path) },
    {
      title: t("trustDoe"),
      body: t("trustDoeBody"),
      href: flagship?.website_url ?? (flagship?.slug ? `/programs/${flagship.slug}` : "/programs"),
      external: Boolean(flagship?.website_url),
    },
    { title: t("trustAnnual"), body: t("trustAnnualBody"), href: docUrl(settings.annual_report_path), external: Boolean(settings.annual_report_path) },
  ];

  const HELP = [
    { title: t("helpMonthlyTitle"), body: t("helpMonthlyBody"), cta: t("helpMonthlyCta"), href: "/donate", variant: "gold" as const },
    { title: t("helpVolunteerTitle"), body: t("helpVolunteerBody"), cta: t("helpVolunteerCta"), href: "/volunteer", variant: "royal" as const },
    { title: t("helpPartnerTitle"), body: t("helpPartnerBody"), cta: t("helpPartnerCta"), href: "/partner", variant: "royal" as const },
  ];

  return (
    <main>
      {/* HERO: the bold royal blue of the original site, with real faces */}
      <section className="relative overflow-hidden bg-royal text-white">
        <div className={cn(SECTION, "grid grid-cols-1 items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14")}>
          <div>
            <span className="rise block text-[12px] font-bold uppercase tracking-[2.5px] text-sky">{t("heroEyebrow")}</span>
            <h1
              className="rise mt-4 font-serif text-[42px] font-semibold leading-[1.05] sm:text-[56px] lg:text-[64px] [&_em]:font-medium [&_em]:text-sky"
              style={{ animationDelay: "90ms" }}
            >
              {t.rich("heroTitle", { em: (chunks) => <em>{chunks}</em> })}
            </h1>
            <p className="rise mt-6 max-w-[540px] text-[17px] leading-relaxed text-white/90 lg:text-lg" style={{ animationDelay: "200ms" }}>
              {t("heroLead")}
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3.5" style={{ animationDelay: "310ms" }}>
              <Button href="/donate" variant="gold" shape="pill" size="lg">
                {t("giveToday")}
              </Button>
              <Button href="/programs" variant="outlineOnDark" shape="pill" size="lg">
                {t("seeOurWork")}
              </Button>
            </div>
          </div>

          <div className="rise grid grid-cols-2 gap-3 sm:gap-4" style={{ animationDelay: "250ms" }}>
            <Photo
              path={settings.hero_photo_path}
              alt={t("heroPhotoAlt")}
              tone="dark"
              aspect="3/4"
              rounded="18px"
              priority
              sizes="(max-width: 1024px) 50vw, 300px"
              className={cn("h-full", heroSide.length < 2 && "col-span-2 aspect-[4/3]!")}
            />
            {heroSide.length === 2 ? (
              <div className="grid grid-rows-2 gap-3 sm:gap-4">
                {heroSide.map(({ path, alt }) => (
                  <Photo
                    key={path}
                    path={path}
                    alt={alt}
                    tone="dark"
                    aspect="auto"
                    rounded="18px"
                    priority
                    sizes="(max-width: 1024px) 50vw, 300px"
                    className="h-full min-h-[120px]"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* URGENT APPEAL: right after the hero while relief is active */}
      {relief && reliefActive ? (
        <section aria-label={t("urgentBadge")} className="bg-sky-soft">
          <div className={cn(SECTION, "flex flex-col items-start gap-4 py-5 sm:flex-row sm:items-center sm:justify-between")}>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-royal-deep sm:text-base">
              <span className="rounded-full bg-royal px-3 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-white">
                {t("urgentBadge")}
              </span>
              <span>
                <strong className="font-bold">{t("urgentTitle")}</strong> {t("urgentBody")}
              </span>
            </p>
            <Button href="/donate" variant="royal" shape="pill" size="sm" className="shrink-0">
              {t("reliefCta")}
            </Button>
          </div>
        </section>
      ) : null}

      {/* NUMBERS: one source (Admin > Settings), always dated */}
      <section aria-label={t("statsLabel")} className={cn(SECTION, "py-12 md:py-16")}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-[15px] leading-snug text-muted">{s.label}</dt>
              <dd className="font-serif text-[44px] font-semibold leading-none text-royal sm:text-[52px]">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[13px] text-muted-2">
          {settings.stats_as_of ? <>{t("statsAsOf", { date: settings.stats_as_of })} </> : null}
          <Link href="/impact" className="font-semibold text-royal underline underline-offset-4">
            {t("seeImpactReport")}
          </Link>
        </p>
      </section>

      {/* THREE WAYS WE SERVE */}
      <section aria-labelledby="serve-heading" className={cn(SECTION, "pb-16 md:pb-24")}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[620px]">
            <h2 id="serve-heading" className="font-serif text-[32px] font-semibold leading-tight text-royal sm:text-[38px]">
              {t("serveTitle")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted lg:text-[17px]">{t("serveIntro")}</p>
          </div>
          <Link href="/programs" className="text-[15px] font-bold text-royal underline underline-offset-4">
            {t("allPrograms")}
          </Link>
        </div>
        <ul role="list" className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {SERVE.map((s) => (
            <li key={s.title}>
              <Link
                href={s.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-white transition-shadow hover:shadow-[0_18px_40px_rgba(11,58,140,0.14)]"
              >
                <div className="relative">
                  <Photo path={s.photo} alt="" tone="warm" aspect="16/10" rounded="0" sizes="(max-width: 768px) 100vw, 400px" />
                  {s.flagship ? (
                    <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-royal-deep">
                      {t("flagshipBadge")}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-[22px] font-semibold text-royal">{s.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{s.body}</p>
                  <span className="mt-4 text-[15px] font-bold text-royal group-hover:underline group-hover:underline-offset-4">
                    {t("learnMoreShort")}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* THE FACES BEHIND THE NUMBERS: photo-first, like the original site */}
      {wall.length > 0 ? (
        <section aria-labelledby="faces-heading" className="bg-sky-soft">
          <div className={cn(SECTION, "py-16 md:py-24")}>
            <div className="mx-auto max-w-[640px] text-center">
              <h2 id="faces-heading" className="font-serif text-[32px] font-semibold leading-tight text-royal sm:text-[38px]">
                {t("facesTitle")}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted lg:text-[17px]">{t("facesIntro")}</p>
            </div>
            <ul role="list" className="mt-10 grid auto-rows-[130px] grid-cols-2 gap-3 sm:auto-rows-[150px] md:grid-cols-5">
              {wall.map(({ group, path }, i) => {
                const url = getPublicUrl(path);
                if (!url) return null;
                const big = i === 0;
                return (
                  <li key={path} className={cn(FACE_TILES[i])}>
                    <Link href="/gallery" className="group relative block h-full w-full overflow-hidden rounded-xl bg-white/60">
                      {/* Loaded eagerly: lazy tiles showed as blank boxes while scrolling. */}
                      <Image
                        src={url}
                        alt={group.caption || group.location}
                        fill
                        loading="eager"
                        sizes={big ? "(max-width: 768px) 100vw, 500px" : "(max-width: 768px) 50vw, 250px"}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-royal-deep/80 to-transparent px-3 pb-2 pt-8 text-[12px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        {placeName(group.location)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-10 text-center">
              <Button href="/gallery" variant="royal" shape="pill">
                {t("viewGallery")}
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {/* ONE STORY, TOLD WELL */}
      {featuredStory ? (
        <section aria-labelledby="story-heading" className={cn(SECTION, "grid grid-cols-1 items-center gap-10 py-16 md:grid-cols-2 md:gap-14 md:py-24")}>
          <Photo
            path={featuredStory.photo_path}
            alt={featuredStory.title}
            tone="warm"
            aspect="4/3"
            rounded="20px"
            sizes="(max-width: 768px) 100vw, 600px"
          />
          <div>
            <span className="text-[12px] font-bold uppercase tracking-[2.5px] text-royal-soft">{t("storyEyebrow")}</span>
            <h2 id="story-heading" className="mt-3 font-serif text-[30px] font-semibold leading-tight text-royal sm:text-[38px]">
              {featuredStory.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted lg:text-[17px]">{excerptFromHtml(featuredStory.body, 260)}</p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Button href={`/stories/${featuredStory.slug}`} variant="royal" shape="pill">
                {t("readStory")}
              </Button>
              <Link href="/stories" className="text-[15px] font-bold text-royal underline underline-offset-4">
                {t("moreStories")}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* VIDEO: only when one is set in Admin > Settings */}
      {settings.home_video_url ? (
        <section aria-labelledby="home-video-heading" className={cn(SECTION, "pb-16 md:pb-24")}>
          <h2 id="home-video-heading" className="sr-only">
            {t("videoTitle")}
          </h2>
          <VideoEmbed url={settings.home_video_url} title={t("videoTitle")} poster={homeVideoPoster} className="rounded-2xl shadow-[0_18px_50px_rgba(7,39,102,0.2)]" />
        </section>
      ) : null}

      {/* TRUSTED AND ACCOUNTABLE: what grant reviewers look for first */}
      <section aria-labelledby="trust-heading" className="bg-cream">
        <div className={cn(SECTION, "py-14 md:py-20")}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="trust-heading" className="font-serif text-[30px] font-semibold leading-tight text-royal sm:text-[34px]">
                {t("trustTitle")}
              </h2>
              <p className="mt-2 text-base text-muted">{t("trustIntro")}</p>
            </div>
            <Link href="/impact#reports" className="text-[15px] font-bold text-royal underline underline-offset-4">
              {t("trustLink")}
            </Link>
          </div>
          <ul role="list" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map((d) => {
              const content = (
                <>
                  <span className="flex items-center gap-2 text-[16px] font-bold text-royal-deep">
                    <FileText aria-hidden className="h-4 w-4 shrink-0 text-royal-soft" />
                    {d.title}
                  </span>
                  <span className="mt-1.5 block text-[14px] leading-snug text-muted">{d.body}</span>
                </>
              );
              const cls = "block h-full rounded-xl border border-border-soft bg-white p-5 transition-shadow hover:shadow-[0_10px_26px_rgba(11,58,140,0.12)]";
              return (
                <li key={d.title}>
                  {d.external ? (
                    <a href={d.href} target="_blank" rel="noreferrer" className={cls}>
                      {content}
                      <span className="sr-only">{tA11y("opensInNewTab")}</span>
                    </a>
                  ) : (
                    <Link href={d.href} className={cls}>
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <SponsorsStrip variant="compact" label={t("partnersLabel")} className="mt-8" />
        </div>
      </section>

      {/* SCRIPTURE */}
      {verses.length > 0 ? (
        <VerseBanner tone="light" verses={verses.map((v) => ({ id: v.id, reference: v.reference, text: v.text }))} />
      ) : null}

      {/* WAYS TO HELP + NEWSLETTER */}
      <section id="newsletter" aria-labelledby="help-heading" className="scroll-mt-20 bg-royal text-white">
        <div className={cn(SECTION, "py-16 md:py-24")}>
          <div className="text-center">
            <h2 id="help-heading" className="font-serif text-[32px] font-semibold leading-tight sm:text-[42px]">
              {t("helpTitle")}
            </h2>
            <p className="mt-3 text-base text-white/85 lg:text-[17px]">{t("helpIntro")}</p>
          </div>
          <ul role="list" className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HELP.map((h) => (
              <li key={h.title} className="flex flex-col rounded-2xl bg-white p-7 text-royal-deep">
                <h3 className="font-serif text-[24px] font-semibold text-royal">{h.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{h.body}</p>
                <div className="mt-5">
                  <Button href={h.href} variant={h.variant} shape="pill" size="sm">
                    {h.cta}
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-12 max-w-[520px] text-center">
            <p id="newsletter-label" className="mb-3 text-[14px] font-semibold text-white">
              {t("newsletterLabel")}
            </p>
            <NewsletterForm variant="inline" labelledBy="newsletter-label" />
          </div>
        </div>
      </section>
    </main>
  );
}
