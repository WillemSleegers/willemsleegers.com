import { ogImageSize, renderOgImage } from "@/lib/og-image"

export const size = ogImageSize
export const contentType = "image/png"
export const alt = "Willem Sleegers"

export default async function Image() {
  return renderOgImage({
    title: "Methodologist at Statistics Netherlands and Affiliated Researcher at Tilburg University",
  })
}
