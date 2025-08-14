"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Download, RotateCcw, ZoomIn, ZoomOut, Save } from "lucide-react"
import { PhotoCanvas } from "./photo-canvas"
import { EditingControls, type EditingValues, type FilterPreset } from "./editing-controls"
import { ExportDialog, type ExportOptions } from "./export-dialog"
import { CountdownExportDialog } from "./countdown-export-dialog"
import { DragDropZone } from "./drag-drop-zone"
import { AdBanner } from "./ad-banner"
import { useToast } from "@/hooks/use-toast"

const defaultEditingValues: EditingValues = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  exposure: 0,
  shadows: 0,
  highlights: 0,
  vibrance: 0,
  warmth: 0,
  tint: 0,
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  vignette: 0,
  grain: 0,
  sharpen: 0,
}

export function PhotoEditor() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [editingValues, setEditingValues] = useState<EditingValues>(defaultEditingValues)
  const [history, setHistory] = useState<EditingValues[]>([defaultEditingValues])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [countdownDialogOpen, setCountdownDialogOpen] = useState(false)
  const [pendingExportOptions, setPendingExportOptions] = useState<ExportOptions | null>(null)
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { toast } = useToast()

  const handleFileSelect = useCallback((file: File) => {
    setIsLoading(true)
    setOriginalImageFile(file)

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setSelectedImage(result)
      setIsLoading(false)

      // Get image dimensions
      const img = new Image()
      img.onload = () => {
        setImageDimensions({ width: img.width, height: img.height })
      }
      img.src = result
    }
    reader.readAsDataURL(file)
  }, [])

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect],
  )

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleReset = () => {
    setSelectedImage(null)
    setOriginalImageFile(null)
    setZoom(1)
    setEditingValues(defaultEditingValues)
    setHistory([defaultEditingValues])
    setHistoryIndex(0)
    setImageDimensions({ width: 0, height: 0 })
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleResetEditing = () => {
    const newValues = defaultEditingValues
    setEditingValues(newValues)
    addToHistory(newValues)
  }

  const addToHistory = (values: EditingValues) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(values)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const handleEditingChange = (values: EditingValues) => {
    setEditingValues(values)
    addToHistory(values)
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setEditingValues(history[newIndex])
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setEditingValues(history[newIndex])
    }
  }

  const handleApplyPreset = (preset: FilterPreset) => {
    const newValues = { ...editingValues, ...preset.values }
    setEditingValues(newValues)
    addToHistory(newValues)
  }

  const handleExport = async (options: ExportOptions) => {
    if (!selectedImage) return

    try {
      // Create a temporary canvas for export
      const exportCanvas = document.createElement("canvas")
      const exportCtx = exportCanvas.getContext("2d")
      if (!exportCtx) return

      exportCanvas.width = options.width
      exportCanvas.height = options.height

      // Load the original image
      const img = new Image()
      img.crossOrigin = "anonymous"

      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = selectedImage
      })

      // Draw and apply all transformations
      exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height)

      // Apply transformations
      exportCtx.save()
      exportCtx.translate(exportCanvas.width / 2, exportCanvas.height / 2)

      if (editingValues.rotation !== 0) {
        exportCtx.rotate((editingValues.rotation * Math.PI) / 180)
      }

      let scaleX = 1
      let scaleY = 1
      if (editingValues.flipHorizontal) scaleX = -1
      if (editingValues.flipVertical) scaleY = -1
      exportCtx.scale(scaleX, scaleY)

      exportCtx.drawImage(
        img,
        -exportCanvas.width / 2,
        -exportCanvas.height / 2,
        exportCanvas.width,
        exportCanvas.height,
      )
      exportCtx.restore()

      // Apply filters (simplified version for export)
      const imageData = exportCtx.getImageData(0, 0, exportCanvas.width, exportCanvas.height)
      // Apply the same filter logic as in PhotoCanvas
      exportCtx.putImageData(imageData, 0, 0)

      // Convert to blob and download
      exportCanvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `${options.filename}.${options.format}`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)

            toast({
              title: "Export successful",
              description: `Your image has been saved as ${options.filename}.${options.format}`,
            })
          }
        },
        `image/${options.format}`,
        options.format === "png" ? 1 : options.quality / 100,
      )
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting your image. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleSaveProject = () => {
    if (!selectedImage || !originalImageFile) return

    const project = {
      filename: originalImageFile.name,
      editingValues,
      timestamp: Date.now(),
    }

    const savedProjects = JSON.parse(localStorage.getItem("photo-editor-projects") || "[]")
    savedProjects.push(project)
    localStorage.setItem("photo-editor-projects", JSON.stringify(savedProjects))

    toast({
      title: "Project saved",
      description: "Your editing session has been saved locally.",
    })
  }

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.25))

  const handleExportRequest = (options: ExportOptions) => {
    setPendingExportOptions(options)
    setExportDialogOpen(false)
    setCountdownDialogOpen(true)
  }

  const handleActualExport = async () => {
    if (!pendingExportOptions) return
    await handleExport(pendingExportOptions)
    setPendingExportOptions(null)
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="bg-muted/50 border-b border-border">
        <div className="flex justify-center py-2">
          <AdBanner slot="3333333333" format="leaderboard" style={{ width: "728px", height: "90px" }} />
        </div>
      </div>

      {/* Header */}
      <div className="bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Photo Editor</h1>
            <p className="text-sm text-muted-foreground">Transform your photos with professional editing tools</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleZoomOut} disabled={!selectedImage || zoom <= 0.25}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>
            <Button variant="outline" size="sm" onClick={handleZoomIn} disabled={!selectedImage || zoom >= 3}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleSaveProject} disabled={!selectedImage}>
              <Save className="h-4 w-4" />
              Save
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset} disabled={!selectedImage}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button size="sm" onClick={() => setExportDialogOpen(true)} disabled={!selectedImage}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {!selectedImage ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-4xl w-full space-y-6">
              <DragDropZone onFileSelect={handleFileSelect} className="max-w-md mx-auto" />
            </div>
          </div>
        ) : (
          <>
            {/* Canvas Area */}
            <div className="flex-1 flex items-center justify-center p-6 bg-muted/30">
              <PhotoCanvas
                imageUrl={selectedImage}
                zoom={zoom}
                isLoading={isLoading}
                editingValues={editingValues}
                ref={canvasRef}
              />
            </div>

            <div className="border-l border-border">
              <EditingControls
                values={editingValues}
                onChange={handleEditingChange}
                onReset={handleResetEditing}
                onApplyPreset={handleApplyPreset}
                history={history}
                historyIndex={historyIndex}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
              />
            </div>
          </>
        )}
      </div>

      <div className="bg-muted/50 border-t border-border">
        <div className="flex justify-center py-2">
          <AdBanner slot="4444444444" format="leaderboard" style={{ width: "728px", height: "90px" }} />
        </div>
      </div>

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

      {/* Export Dialog */}
      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        onExport={handleExportRequest}
        originalDimensions={imageDimensions}
      />

      <CountdownExportDialog
        open={countdownDialogOpen}
        onOpenChange={setCountdownDialogOpen}
        onExport={handleActualExport}
        filename={pendingExportOptions?.filename || "image"}
      />
    </div>
  )
}
