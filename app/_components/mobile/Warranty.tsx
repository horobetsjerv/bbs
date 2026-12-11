// Мобильная «Гарантія та догляд» — как мобильная «Доставка та оплата».

import { PROSE_MOBILE } from "../blog/prose";
import { Breadcrumbs, H2_SB } from "../bbs/ui";
import WarrantyText from "../warranty/WarrantyText";

export default function MobileWarranty() {
  return (
    <>
      <div className="w-full p-[16px]">
        <Breadcrumbs items={["Головна", "Гарантія та догляд"]} tone="dark" wrap />
      </div>

      <article className="flex w-full flex-col items-start gap-[24px] px-[16px] pt-[8px] pb-[40px]">
        <h1 className={`text-trim w-full ${H2_SB} text-ink`}>Гарантія та догляд</h1>
        <div className={`w-full ${PROSE_MOBILE} [&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]`}>
          <WarrantyText />
        </div>
      </article>
    </>
  );
}
