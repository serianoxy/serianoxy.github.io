"use client"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  RotateCcw,
  Palette,
  Sun,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Sparkles,
  History,
  Undo2,
  Redo2,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"

export interface EditingValues {
  brightness: number
  contrast: number
  saturation: number
  hue: number
  exposure: number
  shadows: number
  highlights: number
  vibrance: number
  warmth: number
  tint: number
  rotation: number
  flipHorizontal: boolean
  flipVertical: boolean
  vignette: number
  grain: number
  sharpen: number
}

export interface FilterPreset {
  name: string
  values: Partial<EditingValues>
  description: string
}

const filterPresets: FilterPreset[] = [
  {
    name: "Vintage",
    description: "Warm, nostalgic look",
    values: { warmth: 25, contrast: -15, saturation: -20, vignette: 30, grain: 15 },
  },
  {
    name: "B&W Classic",
    description: "Timeless black and white",
    values: { saturation: -100, contrast: 20, brightness: 5 },
  },
  {
    name: "Vibrant",
    description: "Bold and colorful",
    values: { saturation: 40, vibrance: 30, contrast: 15, brightness: 10 },
  },
  {
    name: "Moody",
    description: "Dark and dramatic",
    values: { brightness: -20, contrast: 30, shadows: -40, highlights: -20, warmth: -15 },
  },
  {
    name: "Soft",
    description: "Gentle and dreamy",
    values: { brightness: 15, contrast: -10, highlights: 20, warmth: 10, sharpen: -20 },
  },
  {
    name: "Cinematic",
    description: "Film-like quality",
    values: { contrast: 25, shadows: 15, highlights: -10, warmth: 5, vignette: 20 },
  },
]

interface EditingControlsProps {
  values: EditingValues
  onChange: (values: EditingValues) => void
  onReset: () => void
  onApplyPreset: (preset: FilterPreset) => void
  history: EditingValues[]
  historyIndex: number
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
}

export function EditingControls({
  values,
  onChange,
  onReset,
  onApplyPreset,
  history,
  historyIndex,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: EditingControlsProps) {
  const handleSliderChange = (key: keyof EditingValues, value: number[]) => {
    onChange({ ...values, [key]: value[0] })
  }

  const handleToggle = (key: keyof EditingValues) => {
    onChange({ ...values, [key]: !values[key] })
  }

  const handleRotate = (degrees: number) => {
    onChange({ ...values, rotation: (values.rotation + degrees) % 360 })
  }

  const resetAll = () => {
    onReset()
  }

  return (
    <Card className="w-80 h-full overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Tools</h3>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={onUndo} disabled={!canUndo}>
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={onRedo} disabled={!canRedo}>
              <Redo2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={resetAll}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs defaultValue="adjust" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="adjust">Adjust</TabsTrigger>
            <TabsTrigger value="transform">Transform</TabsTrigger>
            <TabsTrigger value="effects">Effects</TabsTrigger>
            <TabsTrigger value="presets">Presets</TabsTrigger>
          </TabsList>

          <TabsContent value="adjust" className="space-y-6 mt-6">
            {/* Basic Adjustments */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sun className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-medium">Basic</h4>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Brightness</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.brightness]}
                      onValueChange={(value) => handleSliderChange("brightness", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.brightness > 0 ? "+" : ""}
                      {values.brightness}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Contrast</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.contrast]}
                      onValueChange={(value) => handleSliderChange("contrast", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.contrast > 0 ? "+" : ""}
                      {values.contrast}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Exposure</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.exposure]}
                      onValueChange={(value) => handleSliderChange("exposure", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.exposure > 0 ? "+" : ""}
                      {values.exposure}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Shadows</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.shadows]}
                      onValueChange={(value) => handleSliderChange("shadows", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.shadows > 0 ? "+" : ""}
                      {values.shadows}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Highlights</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.highlights]}
                      onValueChange={(value) => handleSliderChange("highlights", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.highlights > 0 ? "+" : ""}
                      {values.highlights}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Color Adjustments */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-medium">Color</h4>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Saturation</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.saturation]}
                      onValueChange={(value) => handleSliderChange("saturation", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.saturation > 0 ? "+" : ""}
                      {values.saturation}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Vibrance</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.vibrance]}
                      onValueChange={(value) => handleSliderChange("vibrance", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.vibrance > 0 ? "+" : ""}
                      {values.vibrance}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Hue</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.hue]}
                      onValueChange={(value) => handleSliderChange("hue", value)}
                      min={-180}
                      max={180}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.hue > 0 ? "+" : ""}
                      {values.hue}°
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Warmth</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.warmth]}
                      onValueChange={(value) => handleSliderChange("warmth", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.warmth > 0 ? "+" : ""}
                      {values.warmth}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Tint</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.tint]}
                      onValueChange={(value) => handleSliderChange("tint", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.tint > 0 ? "+" : ""}
                      {values.tint}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="transform" className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <RotateCw className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-medium">Transform</h4>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm mb-3 block">Rotate</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleRotate(-90)} className="flex-1">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      90° Left
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleRotate(90)} className="flex-1">
                      <RotateCw className="h-4 w-4 mr-2" />
                      90° Right
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm mb-3 block">Flip</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={values.flipHorizontal ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggle("flipHorizontal")}
                      className="flex-1"
                    >
                      <FlipHorizontal className="h-4 w-4 mr-2" />
                      Horizontal
                    </Button>
                    <Button
                      variant={values.flipVertical ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggle("flipVertical")}
                      className="flex-1"
                    >
                      <FlipVertical className="h-4 w-4 mr-2" />
                      Vertical
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Custom Rotation</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.rotation]}
                      onValueChange={(value) => handleSliderChange("rotation", value)}
                      min={-180}
                      max={180}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-12 text-right">{values.rotation}°</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="effects" className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-medium">Effects</h4>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Vignette</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.vignette]}
                      onValueChange={(value) => handleSliderChange("vignette", value)}
                      min={0}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">{values.vignette}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Film Grain</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.grain]}
                      onValueChange={(value) => handleSliderChange("grain", value)}
                      min={0}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">{values.grain}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Sharpen</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Slider
                      value={[values.sharpen]}
                      onValueChange={(value) => handleSliderChange("sharpen", value)}
                      min={-100}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {values.sharpen > 0 ? "+" : ""}
                      {values.sharpen}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="presets" className="space-y-4 mt-6">
            <div className="flex items-center gap-2 mb-4">
              <History className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium">Filter Presets</h4>
            </div>

            <div className="grid gap-3">
              {filterPresets.map((preset) => (
                <Card
                  key={preset.name}
                  className="p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onApplyPreset(preset)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-sm">{preset.name}</h5>
                      <p className="text-xs text-muted-foreground">{preset.description}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Apply
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  )
}
