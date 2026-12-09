import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getNavGroups } from "@/components/site/Header";
import { getSiteSettings } from "@/lib/queries";
import { SOCIALS } from "@/lib/socials";

export async function Footer() {
  const [t, tA11y, groups, settings] = await Promise.all([
    getTranslations("footer"),
    getTranslations("a11y"),
    getNavGroups(),
    getSiteSettings(),
  ]);

  // Contact lines only show once they are filled in under Admin > Settings,
  // so the footer never shows placeholder text.
  const orgLines = [settings.mailing_address, settings.contact_email, settings.contact_phone].filter(Boolean);

  return (
    <footer className="bg-royal-deep text-white/80 [&_a]:text-white/80 [&_a:hover]:text-white">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-9 px-5 pb-10 pt-12 sm:px-8 md:grid-cols-6 md:pt-14">
        <div className="col-span-2">
          <div className="font-serif text-[22px] font-semibold text-white">Hope for the Nations</div>
          <p className="mt-2.5 text-[14px] leading-relaxed">
            {t("nonprofit")}
            {settings.ein ? <> · {t("ein", { ein: settings.ein })}</> : null}
          </p>
          {orgLines.length > 0 ? (
            <address className="mt-1 text-[14px] not-italic leading-relaxed">
              {settings.mailing_address ? <div>{settings.mailing_address}</div> : null}
              {settings.contact_email || settings.contact_phone ? (
                <div>
                  {settings.contact_email ? <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a> : null}
                  {settings.contact_email && settings.contact_phone ? " · " : null}
                  {settings.contact_phone ? <a href={`tel:${settings.contact_phone.replace(/[^\d+]/g, "")}`}>{settings.contact_phone}</a> : null}
                </div>
              ) : null}
            </address>
          ) : null}
        </div>

        {groups.map((g) => (
          <nav key={g.label} aria-label={g.label}>
            <div className="mb-3 text-[14px] font-bold text-white">{g.label}</div>
            <ul className="flex flex-col gap-1.5 text-[14px] max-sm:[&_a]:inline-flex max-sm:[&_a]:min-h-10 max-sm:[&_a]:items-center">
              {g.items.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-5 text-[13px] sm:px-8">
          <span>{t("copyrightShort", { year: new Date().getFullYear() })}</span>
          <ul className="flex flex-wrap items-center gap-x-5">
            {SOCIALS.map((s) => (
              <li key={s.id}>
                <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {s.label}
                  <span className="sr-only"> {tA11y("opensInNewTab")}</span>
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="inline-flex min-h-11 items-center underline underline-offset-4">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/admin/login" className="inline-flex min-h-11 items-center underline underline-offset-4">
                {t("adminLogin")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
