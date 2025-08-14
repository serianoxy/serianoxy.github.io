"use client"

import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from "react"
import { Card } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import type { EditingValues } from "./editing-controls"

interface PhotoCanvasProps {
  imageUrl: string
  zoom: number
  isLoading?: boolean
  editingValues: EditingValues
}

export const PhotoCanvas = forwardRef<HTMLCanvasElement, PhotoCanvasProps>(
  ({ imageUrl, zoom, isLoading, editingValues }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const originalImageRef = useRef<HTMLImageElement | null>(null)
    const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 })
    const [canvasDimensions, setCanvasDimensions] = useState({ width: 800, height: 600 })

    useImperativeHandle(ref, () => canvasRef.current!, [])

    const applyFilters = (ctx: CanvasRenderingContext2D, imageData: ImageData) => {
      const data = imageData.data
      const width = imageData.width
      const height = imageData.height

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i]
        let g = data[i + 1]
        let b = data[i + 2]

        // Apply brightness
        const brightness = editingValues.brightness * 2.55
        r += brightness
        g += brightness
        b += brightness

        // Apply contrast
        const contrast = (editingValues.contrast + 100) / 100
        r = ((r / 255 - 0.5) * contrast + 0.5) * 255
        g = ((g / 255 - 0.5) * contrast + 0.5) * 255
        b = ((b / 255 - 0.5) * contrast + 0.5) * 255

        // Apply exposure
        const exposure = Math.pow(2, editingValues.exposure / 100)
        r *= exposure
        g *= exposure
        b *= exposure

        // Convert to HSL for color adjustments
        const hsl = rgbToHsl(r, g, b)

        // Apply hue shift
        hsl[0] = (hsl[0] + editingValues.hue / 360) % 1
        if (hsl[0] < 0) hsl[0] += 1

        // Apply saturation
        hsl[1] = Math.max(0, Math.min(1, hsl[1] * (1 + editingValues.saturation / 100)))

        // Apply vibrance (more subtle saturation that protects skin tones)
        const vibranceAmount = editingValues.vibrance / 100
        const maxSat = Math.max(hsl[1], 0.3)
        hsl[1] = hsl[1] + (maxSat - hsl[1]) * vibranceAmount * 0.5

        // Convert back to RGB
        const rgb = hslToRgb(hsl[0], hsl[1], hsl[2])
        r = rgb[0]
        g = rgb[1]
        b = rgb[2]

        // Apply warmth (temperature)
        if (editingValues.warmth !== 0) {
          const warmth = editingValues.warmth / 100
          if (warmth > 0) {
            r += warmth * 30
            g += warmth * 10
            b -= warmth * 20
          } else {
            r += warmth * 20
            g += warmth * 10
            b -= warmth * 30
          }
        }

        // Apply tint
        if (editingValues.tint !== 0) {
          const tint = editingValues.tint / 100
          if (tint > 0) {
            r += tint * 20
            g -= tint * 10
            b += tint * 20
          } else {
            r -= tint * 20
            g += tint * 10
            b -= tint * 20
          }
        }

        // Apply shadows and highlights
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b
        if (luminance < 128 && editingValues.shadows !== 0) {
          const shadowAdjust = ((editingValues.shadows / 100) * (128 - luminance)) / 128
          r += shadowAdjust * 50
          g += shadowAdjust * 50
          b += shadowAdjust * 50
        }
        if (luminance > 128 && editingValues.highlights !== 0) {
          const highlightAdjust = ((editingValues.highlights / 100) * (luminance - 128)) / 127
          r -= highlightAdjust * 50
          g -= highlightAdjust * 50
          b -= highlightAdjust * 50
        }

        if (editingValues.sharpen !== 0) {
          const sharpenAmount = editingValues.sharpen / 100
          // Simple unsharp mask approximation
          const pixelIndex = i / 4
          const x = pixelIndex % width
          const y = Math.floor(pixelIndex / width)

          if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
            const centerWeight = 1 + sharpenAmount * 4
            const edgeWeight = -sharpenAmount

            // Apply convolution kernel for sharpening
            r = r * centerWeight + (data[i - 4] + data[i + 4] + data[i - width * 4] + data[i + width * 4]) * edgeWeight
            g =
              g * centerWeight +
              (data[i - 3] + data[i + 5] + data[i - width * 4 + 1] + data[i + width * 4 + 1]) * edgeWeight
            b =
              b * centerWeight +
              (data[i - 2] + data[i + 6] + data[i - width * 4 + 2] + data[i + width * 4 + 2]) * edgeWeight
          }
        }

        // Clamp values
        data[i] = Math.max(0, Math.min(255, r))
        data[i + 1] = Math.max(0, Math.min(255, g))
        data[i + 2] = Math.max(0, Math.min(255, b))
      }

      if (editingValues.vignette > 0) {
        const centerX = width / 2
        const centerY = height / 2
        const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY)
        const vignetteStrength = editingValues.vignette / 100

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
            const vignetteFactor = 1 - (distance / maxDistance) * vignetteStrength
            const index = (y * width + x) * 4

            data[index] *= Math.max(0.2, vignetteFactor)
            data[index + 1] *= Math.max(0.2, vignetteFactor)
            data[index + 2] *= Math.max(0.2, vignetteFactor)
          }
        }
      }

      if (editingValues.grain > 0) {
        const grainStrength = (editingValues.grain / 100) * 50
        for (let i = 0; i < data.length; i += 4) {
          const grain = (Math.random() - 0.5) * grainStrength
          data[i] += grain
          data[i + 1] += grain
          data[i + 2] += grain
        }
      }

      return imageData
    }

    // Helper functions for color space conversion
    const rgbToHsl = (r: number, g: number, b: number): [number, number, number] => {
      r /= 255
      g /= 255
      b /= 255

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      let h = 0
      let s = 0
      const l = (max + min) / 2

      if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

        switch (max) {
          case r:
            h = (g - b) / d + (g < b ? 6 : 0)
            break
          case g:
            h = (b - r) / d + 2
            break
          case b:
            h = (r - g) / d + 4
            break
        }
        h /= 6
      }

      return [h, s, l]
    }

    const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
      let r, g, b

      if (s === 0) {
        r = g = b = l
      } else {
        const hue2rgb = (p: number, q: number, t: number) => {
          if (t < 0) t += 1
          if (t > 1) t -= 1
          if (t < 1 / 6) return p + (q - p) * 6 * t
          if (t < 1 / 2) return q
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
          return p
        }

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s
        const p = 2 * l - q
        r = hue2rgb(p, q, h + 1 / 3)
        g = hue2rgb(p, q, h)
        b = hue2rgb(p, q, h - 1 / 3)
      }

      return [r * 255, g * 255, b * 255]
    }

    useEffect(() => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container || !imageUrl) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      if (!originalImageRef.current) {
        const img = new Image()
        img.crossOrigin = "anonymous"

        img.onload = () => {
          originalImageRef.current = img

          // Calculate container dimensions
          const containerRect = container.getBoundingClientRect()
          const maxWidth = Math.min(containerRect.width - 40, 1200)
          const maxHeight = Math.min(containerRect.height - 40, 800)

          // Calculate image aspect ratio
          const aspectRatio = img.width / img.height
          let displayWidth = maxWidth
          let displayHeight = maxWidth / aspectRatio

          if (displayHeight > maxHeight) {
            displayHeight = maxHeight
            displayWidth = maxHeight * aspectRatio
          }

          // Set canvas dimensions
          canvas.width = img.width
          canvas.height = img.height

          // Set display dimensions
          canvas.style.width = `${displayWidth * zoom}px`
          canvas.style.height = `${displayHeight * zoom}px`

          setImageDimensions({ width: img.width, height: img.height })
          setCanvasDimensions({ width: displayWidth, height: displayHeight })

          // Draw and process image
          ctx.clearRect(0, 0, canvas.width, canvas.height)

          ctx.save()
          ctx.translate(canvas.width / 2, canvas.height / 2)

          if (editingValues.rotation !== 0) {
            ctx.rotate((editingValues.rotation * Math.PI) / 180)
          }

          let scaleX = 1
          let scaleY = 1
          if (editingValues.flipHorizontal) scaleX = -1
          if (editingValues.flipVertical) scaleY = -1
          ctx.scale(scaleX, scaleY)

          ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2)
          ctx.restore()

          // Apply filters
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const filteredData = applyFilters(ctx, imageData)
          ctx.putImageData(filteredData, 0, 0)
        }

        img.src = imageUrl
      } else {
        // Redraw with current filters
        const img = originalImageRef.current
        canvas.style.width = `${canvasDimensions.width * zoom}px`
        canvas.style.height = `${canvasDimensions.height * zoom}px`

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        ctx.save()
        ctx.translate(canvas.width / 2, canvas.height / 2)

        if (editingValues.rotation !== 0) {
          ctx.rotate((editingValues.rotation * Math.PI) / 180)
        }

        let scaleX = 1
        let scaleY = 1
        if (editingValues.flipHorizontal) scaleX = -1
        if (editingValues.flipVertical) scaleY = -1
        ctx.scale(scaleX, scaleY)

        ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2)
        ctx.restore()

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const filteredData = applyFilters(ctx, imageData)
        ctx.putImageData(filteredData, 0, 0)
      }
    }, [imageUrl, zoom, editingValues])

    if (isLoading) {
      return (
        <Card className="flex items-center justify-center w-96 h-64">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading image...</p>
          </div>
        </Card>
      )
    }

    return (
      <div ref={containerRef} className="flex items-center justify-center w-full h-full overflow-auto">
        <Card className="p-4 bg-card shadow-lg">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-full border border-border rounded-md"
            style={{
              imageRendering: zoom > 1 ? "pixelated" : "auto",
            }}
          />
          {imageDimensions.width > 0 && (
            <div className="mt-2 text-xs text-muted-foreground text-center">
              {imageDimensions.width} × {imageDimensions.height} pixels
            </div>
          )}
        </Card>
      </div>
    )
  },
)

PhotoCanvas.displayName = "PhotoCanvas"
