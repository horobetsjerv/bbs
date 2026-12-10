import { searchCatalog } from "@/app/_lib/catalog";

// Подсказки строки поиска под шапкой: /api/search/?q=білий
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.slice(0, 80) ?? "";
  return Response.json(await searchCatalog(q));
}
