"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Download, FileImage } from "lucide-react"

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onExport: (options: ExportOptions) => void
  originalDimensions: { width: number; height: number }
}

export interface ExportOptions {
  format: "png" | "jpeg" | "webp"
  quality: number
  width: number
  height: number
  filename: string
}

export function ExportDialog({ open, onOpenChange, onExport, originalDimensions }: ExportDialogProps) {
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("jpeg")
  const [quality, setQuality] = useState([90])
  const [width, setWidth] = useState(originalDimensions.width)
  const [height, setHeight] = useState(originalDimensions.height)
  const [filename, setFilename] = useState("edited-photo")
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true)

  useEffect(() => {
    setWidth(originalDimensions.width)
    setHeight(originalDimensions.height)
  }, [originalDimensions.width, originalDimensions.height])

  const aspectRatio = originalDimensions.width / originalDimensions.height

  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth)
    if (maintainAspectRatio) {
      setHeight(Math.round(newWidth / aspectRatio))
    }
  }

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight)
    if (maintainAspectRatio) {
      setWidth(Math.round(newHeight * aspectRatio))
    }
  }

  const handleExport = () => {
    onExport({
      format,
      quality: quality[0],
      width,
      height,
      filename,
    })
    onOpenChange(false)
  }

  const getEstimatedFileSize = () => {
    const pixels = width * height
    let sizeKB = 0

    switch (format) {
      case "png":
        sizeKB = (pixels * 3) / 1024 // Rough estimate for PNG
        break
      case "jpeg":
        sizeKB = (pixels * 3 * quality[0]) / (100 * 1024) // JPEG compression estimate
        break
      case "webp":
        sizeKB = (pixels * 2 * quality[0]) / (100 * 1024) // WebP is more efficient
        break
    }

    if (sizeKB > 1024) {
      return `~${(sizeKB / 1024).toFixed(1)} MB`
    }
    return `~${Math.round(sizeKB)} KB`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileImage className="h-5 w-5" />
            Export Image
          </DialogTitle>
          <DialogDescription>Choose your export settings and download your edited photo.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Format Selection */}
          <div className="space-y-2">
            <Label>Format</Label>
            <Select value={format} onValueChange={(value: "png" | "jpeg" | "webp") => setFormat(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jpeg">JPEG - Best for photos</SelectItem>
                <SelectItem value="png">PNG - Lossless quality</SelectItem>
                <SelectItem value="webp">WebP - Modern format</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quality Slider (not for PNG) */}
          {format !== "png" && (
            <div className="space-y-2">
              <Label>Quality: {quality[0]}%</Label>
              <Slider value={quality} onValueChange={setQuality} min={10} max={100} step={5} className="w-full" />
            </div>
          )}

          {/* Dimensions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Dimensions</Label>
              <Button variant="outline" size="sm" onClick={() => setMaintainAspectRatio(!maintainAspectRatio)}>
                {maintainAspectRatio ? "🔗" : "🔓"} Aspect Ratio
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Width</Label>
                <Input
                  type="number"
                  value={width}
                  onChange={(e) => handleWidthChange(Number.parseInt(e.target.value) || 0)}
                  min={1}
                  max={8000}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Height</Label>
                <Input
                  type="number"
                  value={height}
                  onChange={(e) => handleHeightChange(Number.parseInt(e.target.value) || 0)}
                  min={1}
                  max={8000}
                />
              </div>
            </div>
          </div>

          {/* Filename */}
          <div className="space-y-2">
            <Label>Filename</Label>
            <Input value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="Enter filename" />
          </div>

          {/* File Info */}
          <div className="text-sm text-muted-foreground space-y-1">
            <div>
              Dimensions: {width} × {height} pixels
            </div>
            <div>Estimated size: {getEstimatedFileSize()}</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
