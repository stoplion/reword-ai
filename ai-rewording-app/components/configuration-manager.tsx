"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Download, Trash2 } from "lucide-react"

interface RewordingParameters {
  friendliness: number
  pithiness: number
  technicality: number
  creativity: number
}

interface SavedConfiguration {
  id: string
  name: string
  parameters: RewordingParameters
  createdAt: string
}

interface ConfigurationManagerProps {
  currentParameters: RewordingParameters
  onLoadConfiguration: (parameters: RewordingParameters, configName: string) => void
  currentConfigName: string
  onConfigNameChange: (name: string) => void
}

export function ConfigurationManager({
  currentParameters,
  onLoadConfiguration,
  currentConfigName,
  onConfigNameChange,
}: ConfigurationManagerProps) {
  const [savedConfigs, setSavedConfigs] = useState<SavedConfiguration[]>([])
  const [configName, setConfigName] = useState("")
  const [selectedConfigId, setSelectedConfigId] = useState<string>("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Load saved configurations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("rewording-configurations")
    if (saved) {
      try {
        setSavedConfigs(JSON.parse(saved))
      } catch (error) {
        console.error("Failed to load configurations:", error)
      }
    }
  }, [])

  // Save configurations to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("rewording-configurations", JSON.stringify(savedConfigs))
  }, [savedConfigs])

  const handleSaveConfiguration = () => {
    if (!configName.trim()) return

    const newConfig: SavedConfiguration = {
      id: Date.now().toString(),
      name: configName.trim(),
      parameters: { ...currentParameters },
      createdAt: new Date().toISOString(),
    }

    setSavedConfigs((prev) => [...prev, newConfig])
    setConfigName("")
    setIsDialogOpen(false)
    onConfigNameChange(newConfig.name)
  }

  const handleLoadConfiguration = (configId: string) => {
    const config = savedConfigs.find((c) => c.id === configId)
    if (config) {
      onLoadConfiguration(config.parameters, config.name)
      setSelectedConfigId("")
    }
  }

  const handleDeleteConfiguration = (configId: string) => {
    const configToDelete = savedConfigs.find((c) => c.id === configId)
    setSavedConfigs((prev) => prev.filter((c) => c.id !== configId))
    if (selectedConfigId === configId) {
      setSelectedConfigId("")
    }
    if (configToDelete && currentConfigName === configToDelete.name) {
      onConfigNameChange("Default")
    }
  }

  return (
    <div className="space-y-3">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs border-border hover:bg-accent hover:text-accent-foreground bg-transparent"
          >
            <Save className="w-3 h-3 mr-1" />
            Save Profile
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Profile</DialogTitle>
            <DialogDescription>
              Give your current parameter settings a name to save them as a profile for later use.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="config-name" className="text-sm font-medium">
                Profile Name
              </Label>
              <Input
                id="config-name"
                placeholder="e.g., Formal Business, Casual Blog, Technical Doc"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="text-xs text-foreground/80 space-y-1">
              <div className="font-medium">Current settings:</div>
              <div>• Tone: {currentParameters.friendliness}/10</div>
              <div>• Length: {currentParameters.pithiness}/10</div>
              <div>• Style: {currentParameters.technicality}/10</div>
              <div>• Creativity: {currentParameters.creativity}/10</div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveConfiguration} disabled={!configName.trim()} className="w-full">
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {savedConfigs.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-sidebar-foreground">Load Saved Profile</Label>
          <Select value={selectedConfigId} onValueChange={handleLoadConfiguration}>
            <SelectTrigger className="w-full text-xs">
              <SelectValue placeholder="Choose a profile..." />
            </SelectTrigger>
            <SelectContent>
              {savedConfigs.map((config) => (
                <SelectItem key={config.id} value={config.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{config.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {savedConfigs.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-sidebar-foreground">Manage Profiles</Label>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {savedConfigs.map((config) => (
              <div
                key={config.id}
                className="flex items-center justify-between p-2 rounded border border-sidebar-border bg-sidebar-accent/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-sidebar-foreground truncate">{config.name}</div>
                  <div className="text-xs text-sidebar-foreground/70">
                    {new Date(config.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLoadConfiguration(config.id)}
                    className="h-6 w-6 p-0 hover:bg-accent hover:text-accent-foreground"
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteConfiguration(config.id)}
                    className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
