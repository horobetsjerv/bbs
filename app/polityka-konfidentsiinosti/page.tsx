import Page from "@/app/_components/bbs/Page";
import { Breadcrumbs, H1_SB, Heading } from "@/app/_components/bbs/ui";
import { PROSE } from "@/app/_components/blog/prose";
import MobilePolicy from "@/app/_components/mobile/Policy";
import PolicyText from "@/app/_components/policy/PolicyText";
import JsonLd, { breadcrumbLd } from "@/app/_components/seo/JsonLd";

export const metadata = {
  title: "Політика конфіденційності | BBS",
  description:
    "Як ТОВ «БІБІЕС» збирає, використовує та захищає персональні дані клієнтів і відвідувачів сайту, cookies, строки зберігання та ваші права.",
  alternates: { canonical: "/polityka-konfidentsiinosti/" },
};

/** Макета нет — колонка текста как у «Доставка та оплата». */
export default function PolicyPage() {
  return (
    <Page footerGap={120} mobile={<MobilePolicy />}>
      <JsonLd data={breadcrumbLd(["Головна", "Політика конфіденційності"], "/polityka-konfidentsiinosti/")} />
      <div className="mt-[12px] flex w-[1120px] flex-col items-start">
        <Breadcrumbs items={["Головна", "Політика конфіденційності"]} tone="dark" />

        <article className="mt-[40px] flex w-[834px] flex-col gap-[32px]" data-reveal>
          <Heading level={1} className={`text-trim ${H1_SB} text-ink`}>Політика конфіденційності</Heading>
          <div className={`${PROSE} [&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]`}>
            <PolicyText desktop />
          </div>
        </article>
      </div>
    </Page>
  );
}
