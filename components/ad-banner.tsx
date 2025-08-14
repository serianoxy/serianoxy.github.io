"use client"

import type React from "react"

import { useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"

interface AdBannerProps {
  slot: string
  format?: "auto" | "rectangle" | "vertical" | "horizontal"
  responsive?: boolean
  className?: string
  style?: React.CSSProperties
}

export function AdBanner({ slot, format = "auto", responsive = true, className = "", style = {} }: AdBannerProps) {
  const adRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window !== "undefined" && window.adsbygoogle && adRef.current) {
      try {
        // Push the ad to AdSense
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch (error) {
        console.error("AdSense error:", error)
      }
    }
  }, [])

  return (
    <Card className={`p-4 bg-muted/30 border-dashed ${className}`}>
      <div className="text-center">
        <div className="text-xs text-muted-foreground mb-2">Advertisement</div>
        <div ref={adRef} style={style}>
          <ins
            className="adsbygoogle"
            style={{ display: "block", ...style }}
            data-ad-client="ca-pub-XXXXXXXXXX"
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive={responsive.toString()}
          />
        </div>
      </div>
    </Card>
  )
}

// Declare global adsbygoogle for TypeScript
declare global {
  interface Window {
    adsbygoogle: any[]
  }
}
