"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Trash2, Calendar } from "lucide-react"

interface RewordingParameters {
  friendliness: number
  pithiness: number
  technicality: number
  creativity: number
}

interface SavedProfile {
  name: string
  parameters: RewordingParameters
  timestamp: number
}

interface ProfileBrowserProps {
  onLoadProfile: (parameters: RewordingParameters, name: string) => void
  currentConfigName: string
}

export function ProfileBrowser({ onLoadProfile, currentConfigName }: ProfileBrowserProps) {
  const [savedProfiles, setSavedProfiles] = React.useState<SavedProfile[]>([])

  React.useEffect(() => {
    loadSavedProfiles()
  }, [])

  const loadSavedProfiles = () => {
    try {
      const saved = localStorage.getItem("rewordingProfiles")
      if (saved) {
        setSavedProfiles(JSON.parse(saved))
      }
    } catch (error) {
      console.error("Failed to load profiles:", error)
    }
  }

  const deleteProfile = (profileName: string) => {
    try {
      const saved = localStorage.getItem("rewordingProfiles")
      if (saved) {
        const profiles: SavedProfile[] = JSON.parse(saved)
        const updatedProfiles = profiles.filter((profile) => profile.name !== profileName)
        localStorage.setItem("rewordingProfiles", JSON.stringify(updatedProfiles))
        setSavedProfiles(updatedProfiles)
      }
    } catch (error) {
      console.error("Failed to delete profile:", error)
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getParameterSummary = (params: RewordingParameters) => {
    const labels = {
      friendliness: params.friendliness > 5 ? "Friendly" : "Direct",
      pithiness: params.pithiness > 5 ? "Detailed" : "Concise",
      technicality: params.technicality > 5 ? "Technical" : "Casual",
      creativity: params.creativity > 5 ? "Extensive" : "Conservative",
    }
    return `${labels.friendliness} • ${labels.pithiness} • ${labels.technicality} • ${labels.creativity}`
  }

  if (savedProfiles.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground text-sm mb-2">No saved profiles yet</p>
        <p className="text-xs text-muted-foreground">Save your first profile from the Profiles tab to see it here</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {savedProfiles.map((profile) => (
        <Card
          key={profile.name}
          className={`p-4 transition-all hover:shadow-md ${
            currentConfigName === profile.name ? "ring-2 ring-primary bg-primary/5" : ""
          }`}
        >
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-medium text-sm text-card-foreground truncate">{profile.name}</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteProfile(profile.name)}
              className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mb-3">{getParameterSummary(profile.parameters)}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              {formatDate(profile.timestamp)}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onLoadProfile(profile.parameters, profile.name)}
              disabled={currentConfigName === profile.name}
              className="text-xs h-7"
            >
              {currentConfigName === profile.name ? "Active" : "Load"}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
