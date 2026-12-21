import type { APIRoute, GetStaticPaths } from "astro"
import { renderOgImage } from "../../../../lib/og/render"
import { getVisiblePosts, type Post } from "../../../lib/posts"

export const getStaticPaths = (async () => {
  const posts = await getVisiblePosts()
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }))
}) satisfies GetStaticPaths

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Post }
  const png = await renderOgImage({ title: post.data.title, eyebrow: "Blog" })
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } })
}
