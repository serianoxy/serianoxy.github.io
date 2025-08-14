"use client"

import { AdBanner } from "./ad-banner"

export function HeaderAd() {
  return (
    <div className="w-full py-2">
      <AdBanner
        slot="0987654321"
        format="horizontal"
        style={{ width: "728px", height: "90px" }}
        className="mx-auto max-w-4xl"
      />
    </div>
  )
}
