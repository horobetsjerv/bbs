// Мобильная «Політика конфіденційності» — как мобильная «Доставка та оплата».

import { PROSE_MOBILE } from "../blog/prose";
import { Breadcrumbs, H2_SB } from "../bbs/ui";
import PolicyText from "../policy/PolicyText";

export default function MobilePolicy() {
  return (
    <>
      <div className="w-full p-[16px]">
        <Breadcrumbs items={["Головна", "Політика конфіденційності"]} tone="dark" wrap />
      </div>

      <article className="flex w-full flex-col items-start gap-[24px] px-[16px] pt-[8px] pb-[40px]">
        <h1 className={`text-trim w-full ${H2_SB} text-ink`}>Політика конфіденційності</h1>
        <div className={`w-full ${PROSE_MOBILE} [&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]`}>
          <PolicyText />
        </div>
      </article>
    </>
  );
}
