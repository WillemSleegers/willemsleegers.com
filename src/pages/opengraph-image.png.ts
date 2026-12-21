import type { APIRoute } from "astro"
import { renderOgImage } from "../../lib/og/render"

export const GET: APIRoute = async () => {
  const png = await renderOgImage({
    title: "Methodologist at Statistics Netherlands and Affiliated Researcher at Tilburg University",
  })
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } })
}
