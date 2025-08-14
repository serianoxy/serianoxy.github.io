"use client"

import { AdBanner } from "./ad-banner"

export function SidebarAd() {
  return (
    <div className="w-full mb-6">
      <AdBanner slot="1234567890" format="vertical" style={{ width: "300px", height: "250px" }} className="w-full" />
    </div>
  )
}
