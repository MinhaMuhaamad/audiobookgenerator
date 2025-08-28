"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Upload, FileText, Settings, Play, Download, ChevronDown, Volume2 } from "lucide-react"
import { useDropzone } from "react-dropzone"

interface ConversionProgress {
  stage: string
  progress: number
  currentChunk?: number
  totalChunks?: number
}

export default function AudiobookGenerator() {
  const [file, setFile] = useState<File | null>(null)
  const [apiKey, setApiKey] = useState("")
  const [voiceModel, setVoiceModel] = useState("alloy")
  const [speed, setSpeed] = useState([1.0])
  const [isConverting, setIsConverting] = useState(false)
  const [progress, setProgress] = useState<ConversionProgress | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdfFile = acceptedFiles.find((file) => file.type === "application/pdf")
    if (pdfFile) {
      setFile(pdfFile)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    multiple: false,
  })

  const handleConvert = async () => {
    if (!file || !apiKey) return

    setIsConverting(true)
    setProgress({ stage: "Initializing...", progress: 0 })

    // Simulate conversion process
    const stages = [
      "Extracting text from PDF...",
      "Processing and chunking text...",
      "Converting to speech...",
      "Merging audio files...",
      "Finalizing audiobook...",
    ]

    for (let i = 0; i < stages.length; i++) {
      setProgress({
        stage: stages[i],
        progress: ((i + 1) / stages.length) * 100,
        currentChunk: i === 2 ? Math.floor(Math.random() * 50) + 1 : undefined,
        totalChunks: i === 2 ? 120 : undefined,
      })
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }

    // Simulate successful completion
    setAudioUrl("/placeholder-audiobook.mp3")
    setIsConverting(false)
    setProgress(null)
  }

  const resetConverter = () => {
    setFile(null)
    setProgress(null)
    setAudioUrl(null)
    setIsConverting(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-accent rounded-lg">
              <Volume2 className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-foreground">AudioBook Generator</h1>
              <p className="text-sm text-muted-foreground">Convert PDF books to high-quality audiobooks</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Upload Section */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif">
                <Upload className="w-5 h-5" />
                Upload Your PDF Book
              </CardTitle>
              <CardDescription>
                Select a PDF book to convert into an audiobook. Supported formats: PDF (up to 50MB)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? "border-accent bg-accent/5"
                    : file
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-accent/50"
                }`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="space-y-2">
                    <FileText className="w-12 h-12 mx-auto text-accent" />
                    <p className="font-medium text-foreground">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <Button variant="outline" size="sm" onClick={resetConverter}>
                      Choose Different File
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                    <p className="text-lg font-medium text-foreground">
                      {isDragActive ? "Drop your PDF here" : "Drag & drop your PDF book here"}
                    </p>
                    <p className="text-sm text-muted-foreground">or click to browse files</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* TTS Configuration */}
          <Card className="shadow-sm">
            <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                  <CardTitle className="flex items-center justify-between font-serif">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      Text-to-Speech Settings
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${settingsOpen ? "rotate-180" : ""}`} />
                  </CardTitle>
                  <CardDescription>Configure voice, speed, and other audio settings</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="api-key">OpenAI API Key</Label>
                      <Input
                        id="api-key"
                        type="password"
                        placeholder="sk-..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Your API key is stored locally and never sent to our servers
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="voice-model">Voice Model</Label>
                      <Select value={voiceModel} onValueChange={setVoiceModel}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="alloy">Alloy (Neutral)</SelectItem>
                          <SelectItem value="echo">Echo (Male)</SelectItem>
                          <SelectItem value="fable">Fable (British Male)</SelectItem>
                          <SelectItem value="onyx">Onyx (Deep Male)</SelectItem>
                          <SelectItem value="nova">Nova (Female)</SelectItem>
                          <SelectItem value="shimmer">Shimmer (Soft Female)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Speech Speed: {speed[0]}x</Label>
                    <Slider
                      value={speed}
                      onValueChange={setSpeed}
                      min={0.25}
                      max={4.0}
                      step={0.25}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0.25x (Slow)</span>
                      <span>4.0x (Fast)</span>
                    </div>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Conversion Progress */}
          {(isConverting || progress) && (
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-serif">
                  <Play className="w-5 h-5" />
                  Converting to Audiobook
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground">{progress?.stage}</span>
                    <span className="text-muted-foreground">{Math.round(progress?.progress || 0)}%</span>
                  </div>
                  <Progress value={progress?.progress || 0} className="h-2" />
                  {progress?.currentChunk && progress?.totalChunks && (
                    <p className="text-xs text-muted-foreground">
                      Processing chunk {progress.currentChunk} of {progress.totalChunks}
                    </p>
                  )}
                </div>
                <Button variant="destructive" onClick={resetConverter} disabled={!isConverting}>
                  Cancel Conversion
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Convert Button */}
          {!isConverting && !audioUrl && (
            <Card className="shadow-sm">
              <CardContent className="pt-6">
                <Button onClick={handleConvert} disabled={!file || !apiKey} size="lg" className="w-full">
                  <Play className="w-4 h-4 mr-2" />
                  Convert to Audiobook
                </Button>
                {(!file || !apiKey) && (
                  <p className="text-sm text-muted-foreground text-center mt-2">
                    {!file && !apiKey
                      ? "Please upload a PDF and enter your API key"
                      : !file
                        ? "Please upload a PDF file"
                        : "Please enter your API key"}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Download Section */}
          {audioUrl && (
            <Card className="shadow-sm border-accent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-accent font-serif">
                  <Download className="w-5 h-5" />
                  Your Audiobook is Ready!
                </CardTitle>
                <CardDescription>Your PDF has been successfully converted to an audiobook</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <Button asChild>
                    <a href={audioUrl} download="audiobook.mp3">
                      <Download className="w-4 h-4 mr-2" />
                      Download Audiobook
                    </a>
                  </Button>
                  <Button variant="outline" onClick={resetConverter}>
                    Convert Another Book
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Built with advanced text-to-speech technology for high-quality audiobook generation
            </p>
            <div className="flex justify-center gap-6 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Terms of Service
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
