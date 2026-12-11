import Page from "@/app/_components/bbs/Page";
import { Breadcrumbs, H1_SB, Heading } from "@/app/_components/bbs/ui";
import { PROSE } from "@/app/_components/blog/prose";
import MobileWarranty from "@/app/_components/mobile/Warranty";
import WarrantyText from "@/app/_components/warranty/WarrantyText";
import JsonLd, { breadcrumbLd } from "@/app/_components/seo/JsonLd";

export const metadata = {
  title: "Гарантія та догляд за Laminam і Vicostone | BBS",
  description:
    "Гарантія до 25 років на керамограніт Laminam і кварцовий камінь Vicostone. Як доглядати за поверхнею, чим чистити і що не варто робити.",
  alternates: { canonical: "/harantiia-ta-dohliad/" },
};

/** Макета нет — колонка текста как у «Доставка та оплата». */
export default function WarrantyPage() {
  return (
    <Page footerGap={120} mobile={<MobileWarranty />}>
      <JsonLd data={breadcrumbLd(["Головна", "Гарантія та догляд"], "/harantiia-ta-dohliad/")} />
      <div className="mt-[12px] flex w-[1120px] flex-col items-start">
        <Breadcrumbs items={["Головна", "Гарантія та догляд"]} tone="dark" />

        <article className="mt-[40px] flex w-[834px] flex-col gap-[32px]" data-reveal>
          <Heading level={1} className={`text-trim ${H1_SB} text-ink`}>Гарантія та догляд</Heading>
          <div className={`${PROSE} [&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]`}>
            <WarrantyText desktop />
          </div>
        </article>
      </div>
    </Page>
  );
}
