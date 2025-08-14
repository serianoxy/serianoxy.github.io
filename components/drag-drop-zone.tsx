"use client"

import type React from "react"

import { useCallback, useState } from "react"
import { Card } from "@/components/ui/card"
import { Upload, FileImage, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface DragDropZoneProps {
  onFileSelect: (file: File) => void
  className?: string
}

export function DragDropZone({ onFileSelect, className }: DragDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateFile = (file: File): string | null => {
    if (!file.type.startsWith("image/")) {
      return "Please select an image file"
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return "File size must be less than 10MB"
    }

    const supportedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]
    if (!supportedTypes.includes(file.type)) {
      return "Supported formats: JPG, PNG, WebP, GIF"
    }

    return null
  }

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }

      setError(null)
      onFileSelect(file)
    },
    [onFileSelect],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        handleFile(files[0])
      }
    },
    [handleFile],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        handleFile(files[0])
      }
    },
    [handleFile],
  )

  return (
    <Card
      className={cn(
        "p-12 text-center transition-all duration-200 cursor-pointer hover:bg-muted/50",
        isDragOver && "border-primary bg-primary/5 border-2 border-dashed",
        error && "border-destructive",
        className,
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <div className="mb-6">
        <div
          className={cn(
            "w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-colors",
            isDragOver ? "bg-primary/20" : "bg-primary/10",
            error && "bg-destructive/10",
          )}
        >
          {error ? (
            <AlertCircle className="h-8 w-8 text-destructive" />
          ) : isDragOver ? (
            <FileImage className="h-8 w-8 text-primary" />
          ) : (
            <Upload className="h-8 w-8 text-primary" />
          )}
        </div>

        <h2 className="text-xl font-semibold mb-2">{isDragOver ? "Drop your photo here" : "Upload Your Photo"}</h2>

        <p className={cn("text-muted-foreground mb-6", error && "text-destructive")}>
          {error || (isDragOver ? "Release to upload your image" : "Drag & drop an image here, or click to browse")}
        </p>
      </div>

      {!error && (
        <div className="space-y-4">
          <div className="text-xs text-muted-foreground">
            <div>Supported formats: JPG, PNG, WebP, GIF</div>
            <div>Maximum file size: 10MB</div>
          </div>
        </div>
      )}

      <input id="file-input" type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
    </Card>
  )
}
