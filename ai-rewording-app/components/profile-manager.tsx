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

interface SavedProfile {
  id: string
  name: string
  parameters: RewordingParameters
  createdAt: string
}

interface ProfileManagerProps {
  currentParameters: RewordingParameters
  onLoadProfile: (parameters: RewordingParameters, profileName: string) => void
  currentConfigName: string
  onConfigNameChange: (name: string) => void
}

export function ProfileManager({
  currentParameters,
  onLoadProfile,
  currentConfigName,
  onConfigNameChange,
}: ProfileManagerProps) {
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>([])
  const [profileName, setProfileName] = useState("")
  const [selectedProfileId, setSelectedProfileId] = useState<string>("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("rewording-profiles")
    if (saved) {
      try {
        setSavedProfiles(JSON.parse(saved))
      } catch (error) {
        console.error("Failed to load profiles:", error)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("rewording-profiles", JSON.stringify(savedProfiles))
  }, [savedProfiles])

  const handleSaveProfile = () => {
    if (!profileName.trim()) return

    const newProfile: SavedProfile = {
      id: Date.now().toString(),
      name: profileName.trim(),
      parameters: { ...currentParameters },
      createdAt: new Date().toISOString(),
    }

    setSavedProfiles((prev) => [...prev, newProfile])
    setProfileName("")
    setIsDialogOpen(false)
    onConfigNameChange(newProfile.name)
  }

  const handleLoadProfile = (profileId: string) => {
    const profile = savedProfiles.find((p) => p.id === profileId)
    if (profile) {
      onLoadProfile(profile.parameters, profile.name)
      setSelectedProfileId("")
    }
  }

  const handleDeleteProfile = (profileId: string) => {
    const profileToDelete = savedProfiles.find((p) => p.id === profileId)
    setSavedProfiles((prev) => prev.filter((p) => p.id !== profileId))
    if (selectedProfileId === profileId) {
      setSelectedProfileId("")
    }
    if (profileToDelete && currentConfigName === profileToDelete.name) {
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
            className="w-full text-xs border-border bg-white hover:bg-gray-100 hover:text-foreground text-foreground"
          >
            <Save className="w-3 h-3 mr-1" />
            Save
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
              <Label htmlFor="profile-name" className="text-sm font-medium">
                Profile Name
              </Label>
              <Input
                id="profile-name"
                placeholder="e.g., Formal Business, Casual Blog, Technical Doc"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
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
            <Button onClick={handleSaveProfile} disabled={!profileName.trim()} className="w-full">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {savedProfiles.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-sidebar-foreground">Load Saved Profile</Label>
          <Select value={selectedProfileId} onValueChange={handleLoadProfile}>
            <SelectTrigger className="w-full text-xs">
              <SelectValue placeholder="Choose a profile..." />
            </SelectTrigger>
            <SelectContent>
              {savedProfiles.map((profile) => (
                <SelectItem key={profile.id} value={profile.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{profile.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {savedProfiles.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-sidebar-foreground">Manage Profiles</Label>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {savedProfiles.map((profile) => (
              <div
                key={profile.id}
                className="flex items-center justify-between p-2 rounded border border-sidebar-border bg-sidebar-accent/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-sidebar-foreground truncate">{profile.name}</div>
                  <div className="text-xs text-sidebar-foreground/70">
                    {new Date(profile.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLoadProfile(profile.id)}
                    className="h-6 w-6 p-0 hover:bg-accent hover:text-accent-foreground"
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteProfile(profile.id)}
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
