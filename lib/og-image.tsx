import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

// Shared renderer for Open Graph images (link previews in Slack, Bluesky, etc.)

export const ogImageSize = { width: 1200, height: 630 }

// Site dark theme colors (see app/globals.css)
const colors = {
  background: "#0c0a09",
  foreground: "#f2f2f2",
  muted: "#a1a1aa",
  primary: "#22c55e",
}

export async function renderOgImage({
  title,
  eyebrow,
}: {
  title: string
  eyebrow?: string
}) {
  const avatar = await readFile(join(process.cwd(), "assets/images/avatar.png"))
  const avatarSrc = `data:image/png;base64,${avatar.toString("base64")}`

  const titleSize = title.length > 60 ? 60 : 72

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: colors.background,
          color: colors.foreground,
          borderTop: `12px solid ${colors.primary}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {eyebrow && (
            <div style={{ fontSize: 30, color: colors.primary }}>
              {eyebrow}
            </div>
          )}
          <div
            style={{
              fontSize: titleSize,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarSrc}
            width={104}
            height={104}
            alt=""
            style={{ borderRadius: 9999 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 34 }}>Willem Sleegers</div>
            <div style={{ fontSize: 28, color: colors.muted }}>
              willemsleegers.com
            </div>
          </div>
        </div>
      </div>
    ),
    ogImageSize
  )
}
