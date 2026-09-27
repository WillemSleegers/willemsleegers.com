import Link from "next/link"

import { BlueskyIcon } from "@/assets/images/bluesky"
import { LinkedInIcon } from "@/assets/images/linkedin"
import { MailIcon } from "lucide-react"

export const ContactIcons = () => {
  return (
    <div className="flex gap-3 mx-auto justify-center">
      <Link href="mailto:w.sleegers@me.com" aria-label="Email">
        <MailIcon className="hover:text-primary" />
      </Link>
      <Link
        href="https://www.linkedin.com/in/willem-sleegers-262a0350/"
        aria-label="LinkedIn"
        target="_blank"
        rel="noopener noreferrer"
      >
        <LinkedInIcon className="w-6 h-6 hover:text-primary" />
      </Link>
      <Link
        href="https://bsky.app/profile/willemsleegers.bsky.social"
        aria-label="Bluesky"
        target="_blank"
        rel="noopener noreferrer"
      >
        <BlueskyIcon className="w-6 h-6 hover:text-primary" />
      </Link>
    </div>
  )
}
