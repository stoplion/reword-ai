"use client"

import React from "react"
import { useState, useRef, useCallback } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Wand2, RotateCcw, Copy, Plus } from "lucide-react"
import { ParameterSlider } from "@/components/parameter-slider"
import { ProfileManager } from "@/components/profile-manager"
import { ProfileBrowser } from "@/components/profile-browser"

interface RewordingParameters {
  friendliness: number
  pithiness: number
  technicality: number
  creativity: number
  formality: number
  confidence: number
  clarity: number
}

interface RewordResponse {
  rewordedText: string
  originalText: string
  parameters: RewordingParameters
}

export default function RewordingApp() {
  const [inputText, setInputText] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [rewordResult, setRewordResult] = useState<RewordResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [splitWidth, setSplitWidth] = useState(50) // Percentage
  const [copySuccess, setCopySuccess] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const dragStartX = useRef(0)
  const dragStartWidth = useRef(0)
  const [currentConfigName, setCurrentConfigName] = useState<string>("Default")
  const [activeTab, setActiveTab] = useState<"profiles" | "saved">("profiles")
  const [credits, setCredits] = useState(1250) // Mock credits value

  const [isDirty, setIsDirty] = useState(false)
  const [lastProcessedState, setLastProcessedState] = useState<{
    text: string
    parameters: RewordingParameters
  } | null>(null)

  const [parameters, setParameters] = useState<RewordingParameters>({
    friendliness: 5,
    pithiness: 5,
    technicality: 5,
    creativity: 5,
    formality: 5,
    confidence: 5,
    clarity: 5,
  })

  const handleDragStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      setIsDragging(true)
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
      dragStartX.current = clientX
      dragStartWidth.current = splitWidth

      // Prevent text selection during drag
      document.body.style.userSelect = "none"
    },
    [splitWidth],
  )

  const handleDragMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
      const containerWidth = window.innerWidth - 320 // Subtract sidebar width
      const deltaX = clientX - dragStartX.current
      const deltaPercent = (deltaX / containerWidth) * 100
      const newWidth = Math.max(20, Math.min(80, dragStartWidth.current + deltaPercent))
      setSplitWidth(newWidth)
    },
    [isDragging],
  )

  const handleDragEnd = useCallback(() => {
    setIsDragging(false)
    document.body.style.userSelect = ""
  }, [])

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleDragMove)
      document.addEventListener("mouseup", handleDragEnd)
      document.addEventListener("touchmove", handleDragMove)
      document.addEventListener("touchend", handleDragEnd)

      return () => {
        document.removeEventListener("mousemove", handleDragMove)
        document.removeEventListener("mouseup", handleDragEnd)
        document.removeEventListener("touchmove", handleDragMove)
        document.removeEventListener("touchend", handleDragEnd)
      }
    }
  }, [isDragging, handleDragMove, handleDragEnd])

  React.useEffect(() => {
    if (!lastProcessedState) {
      setIsDirty(!!inputText.trim())
      return
    }

    const hasTextChanged = inputText !== lastProcessedState.text
    const hasParametersChanged =
      parameters.friendliness !== lastProcessedState.parameters.friendliness ||
      parameters.pithiness !== lastProcessedState.parameters.pithiness ||
      parameters.technicality !== lastProcessedState.parameters.technicality ||
      parameters.creativity !== lastProcessedState.parameters.creativity ||
      parameters.formality !== lastProcessedState.parameters.formality ||
      parameters.confidence !== lastProcessedState.parameters.confidence ||
      parameters.clarity !== lastProcessedState.parameters.clarity

    setIsDirty(hasTextChanged || hasParametersChanged)
  }, [inputText, lastProcessedState])

  const handleParameterChange = (key: keyof RewordingParameters, value: number) => {
    setParameters((prev) => ({ ...prev, [key]: value }))
  }

  const resetParameters = () => {
    setParameters({
      friendliness: 5,
      pithiness: 5,
      technicality: 5,
      creativity: 5,
      formality: 5,
      confidence: 5,
      clarity: 5,
    })
    setCurrentConfigName("Default")
  }

  const handleNewProfile = () => {
    setParameters({
      friendliness: 5,
      pithiness: 5,
      technicality: 5,
      creativity: 5,
      formality: 5,
      confidence: 5,
      clarity: 5,
    })
    setCurrentConfigName("Default")
  }

  const handleLoadProfile = (loadedParameters: RewordingParameters) => {
    setParameters(loadedParameters)
  }

  const handleLoadProfileWithName = (loadedParameters: RewordingParameters, profileName: string) => {
    setParameters(loadedParameters)
    setCurrentConfigName(profileName)
  }

  const handleReword = async () => {
    if (!inputText.trim()) {
      return // Do nothing if no text, but don't show error
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Mock response for testing - remove this when real API is ready
      await new Promise((resolve) => setTimeout(resolve, 1500)) // Simulate API delay

      const mockResult: RewordResponse = {
        rewordedText: `Here's a reworded version of your text: "${inputText}" - This has been transformed based on your parameter settings. The tone is ${parameters.friendliness > 5 ? "friendly" : "direct"}, the style is ${parameters.technicality > 5 ? "technical" : "casual"}, and the creativity level is ${parameters.creativity > 5 ? "extensive" : "conservative"}.`,
        originalText: inputText,
        parameters: parameters,
      }

      setRewordResult(mockResult)

      setLastProcessedState({
        text: inputText,
        parameters: { ...parameters },
      })

      /* Real API call - uncomment when ready
      const response = await fetch("/api/reword", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputText,
          parameters: {
            tone: parameters.friendliness,
            length: parameters.pithiness,
            formality: parameters.technicality,
            creativity: parameters.creativity,
            formality: parameters.formality,
            confidence: parameters.confidence,
            clarity: parameters.clarity,
          },
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to reword text")
      }

      const result = await response.json()
      setRewordResult(result)
      */
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCopyToClipboard = async () => {
    if (!rewordResult) return

    try {
      await navigator.clipboard.writeText(rewordResult.rewordedText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (err) {
      console.error("Failed to copy text:", err)
    }
  }

  const handleReplaceOriginal = () => {
    if (!rewordResult) return
    setInputText(rewordResult.rewordedText)
    setRewordResult(null)
  }

  const handleClear = () => {
    setRewordResult(null)
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          {/* Split Pane Container */}
          <div className="flex-1 flex gap-0 overflow-hidden">
            {/* Left Pane - Input */}
            <div className="flex flex-col overflow-hidden" style={{ width: `${splitWidth}%` }}>
              <fieldset className="flex-1 border border-border rounded-lg shadow-lg bg-card overflow-hidden">
                <legend className="mx-auto px-4 py-1 text-sm font-medium text-foreground bg-background border border-border rounded-md">
                  Enter your text to reword
                </legend>
                <div className="p-6 h-full flex flex-col overflow-hidden">
                  <Textarea
                    id="input-text"
                    placeholder="Type or paste your text here..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="flex-1 resize-none text-base leading-relaxed border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
                  />
                  {error && (
                    <div className="mt-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                      <p className="text-sm text-destructive">{error}</p>
                    </div>
                  )}
                </div>
              </fieldset>
            </div>

            {/* Draggable Divider */}
            <div
              className={`relative w-1 flex-shrink-0 cursor-col-resize group ${isDragging ? "bg-primary/20" : ""}`}
              onMouseDown={handleDragStart}
              onTouchStart={handleDragStart}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className={`w-px h-full transition-all duration-200 ${
                    isDragging
                      ? "bg-primary shadow-sm"
                      : "bg-transparent group-hover:bg-primary/60 group-hover:shadow-sm"
                  }`}
                />
              </div>
              {/* Invisible wider hover zone for easier grabbing */}
              <div className="absolute inset-y-0 -inset-x-2" />
            </div>

            {/* Right Pane - Results */}
            <div className="flex flex-col overflow-hidden" style={{ width: `${100 - splitWidth}%` }}>
              <fieldset className="flex-1 border border-border rounded-lg shadow-lg bg-card overflow-hidden">
                <legend className="mx-auto px-4 py-1 text-sm font-medium text-foreground bg-background border border-border rounded-md">
                  {rewordResult ? "Reworded Text" : "Results will appear here"}
                </legend>
                <div className="p-6 h-full flex flex-col overflow-hidden">
                  {rewordResult && (
                    <div className="flex items-center justify-end gap-2 mb-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyToClipboard}
                        className="text-xs bg-white hover:bg-gray-100 hover:text-foreground text-foreground"
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        {copySuccess ? "Copied!" : "Copy"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleReplaceOriginal}
                        className="text-xs bg-white hover:bg-gray-100 hover:text-foreground text-foreground"
                      >
                        Replace Original
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClear}
                        className="text-xs bg-white hover:bg-gray-100 hover:text-foreground text-foreground"
                      >
                        Clear
                      </Button>
                    </div>
                  )}

                  <div className="flex-1 rounded-md bg-muted/20 overflow-hidden">
                    {rewordResult ? (
                      <div className="h-full p-4 overflow-auto">
                        <p className="text-foreground leading-relaxed">{rewordResult.rewordedText}</p>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center shadow-none">
                        <p className="text-muted-foreground text-center">
                          Enter text and click "Reword Text" to see results
                        </p>
                      </div>
                    )}
                  </div>

                  {rewordResult && (
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
                      <span className="text-sm text-muted-foreground">
                        {rewordResult.rewordedText.length} characters
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {rewordResult.rewordedText.length > rewordResult.originalText.length
                          ? `+${rewordResult.rewordedText.length - rewordResult.originalText.length}`
                          : `${rewordResult.rewordedText.length - rewordResult.originalText.length}`}{" "}
                        chars
                      </span>
                    </div>
                  )}
                </div>
              </fieldset>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Parameter Controls */}
        <div className="w-80 bg-sidebar border-l border-sidebar-border flex flex-col h-screen">
          {/* Tab Navigation */}
          <div className="flex bg-muted/10 border-b border-border flex-shrink-0">
            <button
              onClick={() => setActiveTab("profiles")}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === "profiles"
                  ? "bg-background text-foreground shadow-md border-primary font-semibold"
                  : "text-muted-foreground/70 hover:text-foreground hover:bg-muted/20 border-transparent"
              }`}
            >
              Profiles
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === "saved"
                  ? "bg-background text-foreground shadow-md border-primary font-semibold"
                  : "text-muted-foreground/70 hover:text-foreground hover:bg-muted/20 border-transparent"
              }`}
            >
              Saved
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="p-6 px-[18px] pt-[5px]">
              {activeTab === "profiles" ? (
                <>
                  <div className="bg-muted/30 rounded-lg p-3 mb-4 px-0">
                    <div className="mb-3">
                      <p className="text-sm text-sidebar-foreground/70">
                        Current: <span className="font-medium text-primary">{currentConfigName}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <ProfileManager
                          currentParameters={parameters}
                          onLoadProfile={handleLoadProfileWithName}
                          currentConfigName={currentConfigName}
                          onConfigNameChange={setCurrentConfigName}
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNewProfile}
                        className="flex-1 text-xs border-border bg-white hover:bg-gray-100 text-foreground"
                      >
                        <Plus className="w-3 h-3 mr-0.5" />
                        New
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetParameters}
                        className="flex-1 text-xs border-border bg-white hover:bg-gray-100 text-foreground"
                      >
                        <RotateCcw className="w-3 h-3 mr-0.5" />
                        Reset
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <ParameterSlider
                      label="Tone"
                      leftLabel="Direct"
                      rightLabel="Friendly"
                      value={parameters.friendliness}
                      onChange={(value) => handleParameterChange("friendliness", value)}
                      description="Adjust the warmth and approachability of the text"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Length"
                      leftLabel="Concise"
                      rightLabel="Detailed"
                      value={parameters.pithiness}
                      onChange={(value) => handleParameterChange("pithiness", value)}
                      description="Control how abbreviated or expanded the output should be"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Style"
                      leftLabel="Casual"
                      rightLabel="Technical"
                      value={parameters.technicality}
                      onChange={(value) => handleParameterChange("technicality", value)}
                      description="Set the formality and technical complexity level"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Creativity"
                      leftLabel="Conservative"
                      rightLabel="Extensive"
                      value={parameters.creativity}
                      onChange={(value) => handleParameterChange("creativity", value)}
                      description="How much to transform from the original text"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Formality"
                      leftLabel="Informal"
                      rightLabel="Formal"
                      value={parameters.formality}
                      onChange={(value) => handleParameterChange("formality", value)}
                      description="Adjust politeness level and proper grammar usage"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Confidence"
                      leftLabel="Tentative"
                      rightLabel="Assertive"
                      value={parameters.confidence}
                      onChange={(value) => handleParameterChange("confidence", value)}
                      description="Control how decisive and confident the tone sounds"
                    />

                    <Separator className="bg-sidebar-border" />

                    <ParameterSlider
                      label="Clarity"
                      leftLabel="Complex"
                      rightLabel="Simple"
                      value={parameters.clarity}
                      onChange={(value) => handleParameterChange("clarity", value)}
                      description="Make text more accessible or more sophisticated"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-sidebar-foreground">Saved Profiles</h2>
                    <p className="text-xs text-sidebar-foreground/70 mt-1">Browse and load your saved profiles</p>
                  </div>

                  <ProfileBrowser onLoadProfile={handleLoadProfileWithName} currentConfigName={currentConfigName} />
                </>
              )}
            </div>
          </div>

          <div className="p-6 border-t border-sidebar-border bg-sidebar flex-shrink-0">
            <Button
              onClick={handleReword}
              disabled={isProcessing}
              className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-lg relative"
            >
              <Wand2 className="w-5 h-5 mr-2" />
              {isProcessing ? "Processing..." : "Reword Text"}
              {isDirty && !isProcessing && <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />}
            </Button>
            {error && (
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
