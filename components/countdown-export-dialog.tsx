"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Download } from "lucide-react"
import { AdBanner } from "./ad-banner"

interface CountdownExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onExport: () => void
  filename: string
}

export function CountdownExportDialog({ open, onOpenChange, onExport, filename }: CountdownExportDialogProps) {
  const [countdown, setCountdown] = useState(5)
  const [isCountingDown, setIsCountingDown] = useState(false)

  useEffect(() => {
    if (open) {
      setCountdown(5)
      setIsCountingDown(true)
    } else {
      // Reset state when dialog closes
      setCountdown(5)
      setIsCountingDown(false)
    }
  }, [open])

  useEffect(() => {
    if (!isCountingDown || countdown <= 0) return

    const timer = setTimeout(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setIsCountingDown(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown, isCountingDown])

  const handleDownload = () => {
    onExport()
    onOpenChange(false)
  }

  const handleClose = () => {
    onOpenChange(false)
  }

  const progress = ((5 - countdown) / 5) * 100
  const canDownload = !isCountingDown && countdown === 0

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Preparing Your Download</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Ad Display */}
          <div className="flex justify-center">
            <AdBanner slot="2222222222" format="rectangle" style={{ width: "300px", height: "250px" }} />
          </div>

          {/* Countdown Display */}
          <div className="text-center space-y-4">
            {isCountingDown ? (
              <>
                <div className="text-2xl font-bold text-primary">{countdown}</div>
                <p className="text-sm text-muted-foreground">
                  Your download will be ready in {countdown} second{countdown !== 1 ? "s" : ""}...
                </p>
                <Progress value={progress} className="w-full" />
              </>
            ) : (
              <>
                <div className="text-lg font-semibold text-green-600">Ready to Download!</div>
                <p className="text-sm text-muted-foreground">Your edited image "{filename}" is ready for download.</p>
              </>
            )}
          </div>

          {/* Download Button */}
          <div className="flex justify-center">
            <Button onClick={handleDownload} disabled={!canDownload} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              {isCountingDown ? `Please wait ${countdown}s...` : "Download Now"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
