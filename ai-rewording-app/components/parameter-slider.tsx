"use client"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"

interface ParameterSliderProps {
  label: string
  leftLabel: string
  rightLabel: string
  value: number
  onChange: (value: number) => void
  description?: string
}

export function ParameterSlider({ label, leftLabel, rightLabel, value, onChange, description }: ParameterSliderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-sidebar-foreground">{label}</Label>
        <span className="text-xs text-primary-foreground bg-primary px-2 py-1 rounded font-medium">{value}</span>
      </div>

      {description && <p className="text-xs text-sidebar-foreground/80">{description}</p>}

      <div className="space-y-2">
        <Slider
          value={[value]}
          onValueChange={(values) => onChange(values[0])}
          max={10}
          min={0}
          step={1}
          className="w-full [&>span:first-child]:bg-muted [&>span:first-child]:h-2"
        />
        <div className="flex justify-between text-xs text-sidebar-foreground/70 font-medium">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      </div>
    </div>
  )
}
