import { posts } from "#site/content"
import { ogImageSize, renderOgImage } from "@/lib/og-image"

export const size = ogImageSize
export const contentType = "image/png"
export const alt = "Blog post by Willem Sleegers"

export const generateStaticParams = async () => {
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = posts.find((post) => post.slug == slug)

  return renderOgImage({
    title: post?.title ?? "WillemSleegers.com",
    eyebrow: "Blog",
  })
}
