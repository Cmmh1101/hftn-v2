import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { NavDropdown } from "@/components/ui/NavDropdown";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { MobileNav } from "@/components/site/MobileNav";
import { NavLink } from "@/components/ui/NavLink";
import { getPrograms } from "@/lib/queries";

export type NavGroup = {
  label: string;
  items: { href: string; label: string; description?: string }[];
};

/**
 * The site menu: four plain-language questions a visitor asks (Who are you?
 * What do you do? Does it work? How can I help?) plus an always-visible
 * Donate. Every page keeps a place under one of the four. Shared with the
 * footer so the two never drift apart.
 */
export async function getNavGroups(): Promise<NavGroup[]> {
  const [t, locale] = await Promise.all([getTranslations("nav"), getLocale()]);
  const programs = await getPrograms(locale);
  const flagship = programs.find((p) => p.category === "flagship");
  const schoolHref = flagship?.slug ? `/programs/${flagship.slug}` : "/programs";

  return [
    {
      label: t("aboutUs"),
      items: [
        { href: "/about", label: t("aboutOurStory"), description: t("aboutOurStoryDesc") },
        { href: "/about/team", label: t("leadershipBoard"), description: t("teamDesc") },
        { href: "/impact#reports", label: t("financials"), description: t("financialsDesc") },
        { href: "/contact", label: t("contact"), description: t("contactDesc") },
      ],
    },
    {
      label: t("ourWork"),
      items: [
        { href: schoolHref, label: t("schoolOfHope"), description: t("schoolOfHopeDesc") },
        { href: "/jornadas", label: t("jornadas"), description: t("jornadasDesc") },
        { href: "/programs", label: t("allPrograms"), description: t("allProgramsDesc") },
      ],
    },
    {
      label: t("impactGroup"),
      items: [
        { href: "/impact", label: t("numbersReports"), description: t("numbersReportsDesc") },
        { href: "/stories", label: t("storiesBlog"), description: t("storiesBlogDesc") },
        { href: "/gallery", label: t("gallery"), description: t("galleryDesc") },
      ],
    },
    {
      label: t("getInvolved"),
      items: [
        { href: "/events", label: t("events"), description: t("eventsDesc") },
        { href: "/volunteer", label: t("volunteer"), description: t("volunteerDesc") },
        { href: "/partner", label: t("partner"), description: t("partnerDesc") },
        { href: "/newsletter", label: t("newsletter"), description: t("newsletterDesc") },
      ],
    },
  ];
}

export async function Header() {
  const [t, groups] = await Promise.all([getTranslations("nav"), getNavGroups()]);

  return (
    <header className="sticky top-0 z-50 border-b border-border-softer bg-white/95 backdrop-blur-sm">
      <div className="relative mx-auto flex w-full max-w-[1440px] items-center justify-between gap-5 px-5 py-3.5 sm:px-8 min-[1440px]:px-12">
        <Link href="/" className="flex shrink-0 items-center gap-3 leading-none">
          <Image src="/brand/logo.png" alt="" width={212} height={180} priority className="h-11 w-auto" />
          {/* Between 900 and 1099px the full menu needs the room, so the badge (which
              already reads "Hope For The Nations") stands alone; the text stays in the
              DOM, visually hidden, so the link keeps its accessible name. */}
          <span className="flex flex-col whitespace-nowrap max-[400px]:sr-only min-[900px]:max-[1099px]:sr-only">
            <span className="font-serif text-[20px] font-semibold text-royal">Hope for the Nations</span>
            <span className="mt-1 text-[11px] font-semibold uppercase tracking-[2px] text-royal-soft/80">{t("tagline")}</span>
          </span>
        </Link>

        {/* Full menu stays visible down to 900px (most laptops and tablets in
            landscape); below that it moves into the menu button. */}
        <nav aria-label={t("mainNavLabel")} className="hidden items-center gap-6 min-[900px]:flex lg:gap-8">
          {/* A plain Home link first, so visitors can always find their way back. */}
          <NavLink href="/" tone="header">
            {t("home")}
          </NavLink>
          {groups.map((g) => (
            <NavDropdown key={g.label} label={g.label} items={g.items} />
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden min-[900px]:block">
            <LocaleSwitcher />
          </div>
          <Button href="/donate" variant="gold" shape="pill" size="sm" className="whitespace-nowrap px-5">
            {t("donate")}
          </Button>
          <MobileNav menuLabel={t("menu")} sections={[
              { items: [{ href: "/", label: t("home") }] },
              ...groups.map((g) => ({ title: g.label, items: g.items })),
            ]} />
        </div>
      </div>
    </header>
  );
}
