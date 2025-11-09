'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { RotateCw, Crop, Download, Undo, ZoomIn, ZoomOut, Palette, Sparkles, Wand2, X, Heart } from 'lucide-react'
import type { PhotoEditData } from '@/types'

interface ImageEditorProps {
  imageFile: File | null
  onImageProcessed: (imageUrl: string, editData?: PhotoEditData) => void
  onClose: () => void
}

export default function ImageEditor({ imageFile, onImageProcessed, onClose }: ImageEditorProps) {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [editedImage, setEditedImage] = useState<string | null>(null)
  const [cropData, setCropData] = useState({ x: 0, y: 0, width: 100, height: 100 })
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    sepia: 0,
    grayscale: 0
  })
  const [rotation, setRotation] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const loadImage = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string
      setOriginalImage(imageUrl)
      setEditedImage(imageUrl)
    }
    reader.readAsDataURL(file)
  }, [])

  // Touch and mouse handlers for mobile/desktop interaction
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - imagePosition.x, y: e.clientY - imagePosition.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setImagePosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    setIsDragging(true)
    setDragStart({ x: touch.clientX - imagePosition.x, y: touch.clientY - imagePosition.y })
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return
    const touch = e.touches[0]
    setImagePosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    })
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
  }

  // Zoom handlers
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5))

  useEffect(() => {
    if (imageFile && !originalImage) {
      loadImage(imageFile)
    }
  }, [imageFile, originalImage, loadImage])

  const applyFilters = useCallback(() => {
    if (!imageRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = imageRef.current
    canvas.width = img.width
    canvas.height = img.height

    // Apply transformations
    ctx.save()
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.translate(-canvas.width / 2, -canvas.height / 2)

    // Apply filters
    ctx.filter = `
      brightness(${filters.brightness}%)
      contrast(${filters.contrast}%)
      saturate(${filters.saturation}%)
      blur(${filters.blur}px)
      sepia(${filters.sepia}%)
      grayscale(${filters.grayscale}%)
    `

    // Draw image
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    ctx.restore()

    // Convert to base64
    const editedImageUrl = canvas.toDataURL('image/jpeg', 0.9)
    setEditedImage(editedImageUrl)
  }, [filters, rotation])

  const handleSave = async () => {
    if (!editedImage) return

    setIsProcessing(true)
    
    const photoEditData: PhotoEditData = {
      cropData,
      brightness: filters.brightness,
      contrast: filters.contrast,
      saturation: filters.saturation,
      filters: {
        blur: filters.blur,
        sepia: filters.sepia,
        grayscale: filters.grayscale
      }
    }

    onImageProcessed(editedImage, photoEditData)
    setIsProcessing(false)
    onClose()
  }

  const resetFilters = () => {
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
      sepia: 0,
      grayscale: 0
    })
    setRotation(0)
  }

  const commonFilters = [
    { name: 'Original', brightness: 100, contrast: 100, saturation: 100 },
    { name: 'Vivid', brightness: 110, contrast: 120, saturation: 130 },
    { name: 'Soft', brightness: 110, contrast: 90, saturation: 95 },
    { name: 'Vintage', brightness: 90, contrast: 110, saturation: 80, sepia: 20 },
    { name: 'B&W', brightness: 100, contrast: 120, saturation: 0, grayscale: 100 },
  ]

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="image-editor-title">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl border-2 border-primary/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-primary/10 bg-gradient-to-r from-primary/5 to-secondary/5">
          <h3 id="image-editor-title" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
            <Wand2 className="h-6 w-6 mr-2 text-primary animate-pulse" />
            ✨ Magical Photo Editor
          </h3>
          <button
            onClick={onClose}
            className="btn-touch p-2 rounded-full hover:bg-error/10 text-foreground/70 hover:text-error transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-2"
            aria-label="Close photo editor"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row h-[calc(95vh-100px)] md:h-[calc(95vh-120px)]">
          {/* Image Preview Area */}
          <div
            ref={containerRef}
            className="flex-1 bg-gradient-to-br from-blue-50 to-pink-50 flex items-center justify-center p-4 md:p-6 overflow-hidden relative"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          >
            {originalImage && (
              <div className="relative max-w-full max-h-full select-none">
                <img
                  ref={imageRef}
                  src={editedImage || originalImage}
                  alt="Photo preview for editing"
                  className="max-w-full max-h-full object-contain rounded-xl shadow-lg transition-all duration-300"
                  style={{
                    filter: `
                      brightness(${filters.brightness}%)
                      contrast(${filters.contrast}%)
                      saturate(${filters.saturation}%)
                      blur(${filters.blur}px)
                      sepia(${filters.sepia}%)
                      grayscale(${filters.grayscale}%)
                    `,
                    transform: `rotate(${rotation}deg) scale(${zoom}) translate(${imagePosition.x}px, ${imagePosition.y}px)`,
                    transformOrigin: 'center center'
                  }}
                  draggable={false}
                />
                {/* Zoom indicator */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-primary shadow-lg">
                  🔍 {Math.round(zoom * 100)}%
                </div>
                {/* Drag hint for mobile */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 lg:hidden">
                  <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm text-foreground/70 shadow-lg animate-pulse">
                    👆 Drag to move • 📏 Pinch to zoom
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls Panel */}
          <div className="w-full lg:w-96 p-4 md:p-6 overflow-y-auto border-l-2 border-primary/10 bg-gradient-to-b from-white to-blue-50/30">
            {/* Zoom Controls */}
            <div className="mb-6">
              <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
                <Sparkles className="h-5 w-5 mr-2 text-primary" />
                Zoom & Move
              </h4>
              <div className="flex items-center space-x-3 mb-4">
                <button
                  onClick={handleZoomOut}
                  className="btn-touch p-3 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
                <div className="flex-1 text-center">
                  <span className="text-sm font-semibold text-foreground">{Math.round(zoom * 100)}%</span>
                </div>
                <button
                  onClick={handleZoomIn}
                  className="btn-touch p-3 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-foreground/60 text-center">💡 Drag image to reposition • Use buttons to zoom</p>
            </div>

            {/* Quick Filters */}
            <div className="mb-6">
              <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
                <Palette className="h-5 w-5 mr-2 text-primary" />
                Magical Filters
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {commonFilters.map((filter) => (
                  <button
                    key={filter.name}
                    onClick={() => setFilters({
                      brightness: filter.brightness,
                      contrast: filter.contrast,
                      saturation: filter.saturation,
                      blur: 0,
                      sepia: filter.sepia || 0,
                      grayscale: filter.grayscale || 0
                    })}
                    className="btn-touch px-4 py-3 text-sm font-semibold border-2 border-primary/20 rounded-xl hover:border-primary hover:bg-primary/10 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  >
                    {filter.name === 'Original' && '✨'}
                    {filter.name === 'Vivid' && '🌈'}
                    {filter.name === 'Soft' && '☁️'}
                    {filter.name === 'Vintage' && '📜'}
                    {filter.name === 'B&W' && '⚫'}
                    {filter.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Adjustments */}
            <div className="mb-6">
              <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
                <Wand2 className="h-5 w-5 mr-2 text-primary" />
                Fine Adjustments
              </h4>

              <div className="space-y-5">
                <div>
                  <label htmlFor="brightness-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    ☀️ Brightness: <span className="ml-2 font-bold text-primary">{filters.brightness}%</span>
                  </label>
                  <input
                    id="brightness-slider"
                    type="range"
                    min="50"
                    max="150"
                    value={filters.brightness}
                    onChange={(e) => setFilters(prev => ({ ...prev, brightness: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="brightness-help"
                  />
                  <p id="brightness-help" className="text-xs text-foreground/60 mt-1">Make your photo brighter or darker</p>
                </div>

                <div>
                  <label htmlFor="contrast-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    🎭 Contrast: <span className="ml-2 font-bold text-primary">{filters.contrast}%</span>
                  </label>
                  <input
                    id="contrast-slider"
                    type="range"
                    min="50"
                    max="150"
                    value={filters.contrast}
                    onChange={(e) => setFilters(prev => ({ ...prev, contrast: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="contrast-help"
                  />
                  <p id="contrast-help" className="text-xs text-foreground/60 mt-1">Adjust the difference between light and dark areas</p>
                </div>

                <div>
                  <label htmlFor="saturation-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    🌈 Saturation: <span className="ml-2 font-bold text-primary">{filters.saturation}%</span>
                  </label>
                  <input
                    id="saturation-slider"
                    type="range"
                    min="0"
                    max="200"
                    value={filters.saturation}
                    onChange={(e) => setFilters(prev => ({ ...prev, saturation: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="saturation-help"
                  />
                  <p id="saturation-help" className="text-xs text-foreground/60 mt-1">Make colors more or less vibrant</p>
                </div>
              </div>
            </div>

            {/* Special Effects */}
            <div className="mb-6">
              <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
                <Sparkles className="h-5 w-5 mr-2 text-primary" />
                Special Effects
              </h4>

              <div className="space-y-5">
                <div>
                  <label htmlFor="blur-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    💨 Blur: <span className="ml-2 font-bold text-primary">{filters.blur}px</span>
                  </label>
                  <input
                    id="blur-slider"
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={filters.blur}
                    onChange={(e) => setFilters(prev => ({ ...prev, blur: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="blur-help"
                  />
                  <p id="blur-help" className="text-xs text-foreground/60 mt-1">Add a dreamy, soft focus effect</p>
                </div>

                <div>
                  <label htmlFor="sepia-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    📜 Sepia: <span className="ml-2 font-bold text-primary">{filters.sepia}%</span>
                  </label>
                  <input
                    id="sepia-slider"
                    type="range"
                    min="0"
                    max="100"
                    value={filters.sepia}
                    onChange={(e) => setFilters(prev => ({ ...prev, sepia: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="sepia-help"
                  />
                  <p id="sepia-help" className="text-xs text-foreground/60 mt-1">Give your photo a vintage, old-timey look</p>
                </div>

                <div>
                  <label htmlFor="grayscale-slider" className="block text-sm font-semibold mb-2 text-foreground flex items-center">
                    ⚫ B&W: <span className="ml-2 font-bold text-primary">{filters.grayscale}%</span>
                  </label>
                  <input
                    id="grayscale-slider"
                    type="range"
                    min="0"
                    max="100"
                    value={filters.grayscale}
                    onChange={(e) => setFilters(prev => ({ ...prev, grayscale: Number(e.target.value) }))}
                    className="btn-touch w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                    aria-describedby="grayscale-help"
                  />
                  <p id="grayscale-help" className="text-xs text-foreground/60 mt-1">Convert to classic black and white</p>
                </div>
              </div>
            </div>

            {/* Magical Actions */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRotation(prev => (prev + 90) % 360)}
                  className="btn-touch flex items-center justify-center space-x-2 px-4 py-3 border-2 border-primary/20 rounded-xl hover:border-primary hover:bg-primary/10 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Rotate photo 90 degrees clockwise"
                >
                  <RotateCw className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-sm">🔄 Rotate</span>
                </button>

                <button
                  onClick={resetFilters}
                  className="btn-touch flex items-center justify-center space-x-2 px-4 py-3 border-2 border-warning/20 rounded-xl hover:border-warning hover:bg-warning/10 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-warning focus:ring-offset-2"
                  aria-label="Reset all photo edits"
                >
                  <Undo className="w-5 h-5 text-warning" />
                  <span className="font-semibold text-sm">↺ Reset</span>
                </button>
              </div>

              <button
                onClick={handleSave}
                disabled={isProcessing}
                className="btn-touch w-full bg-gradient-to-r from-success to-success/90 hover:from-success/90 hover:to-success text-white py-4 px-6 rounded-xl font-bold text-lg hover:shadow-lg transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-success focus:ring-offset-2 shadow-lg flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                aria-label="Save edited photo"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full" />
                    <span>✨ Processing Magic...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-6 h-6" />
                    <span>🎉 Save Magical Photo!</span>
                  </>
                )}
              </button>

              <div className="text-center">
                <p className="text-xs text-foreground/60 animate-pulse">
                  💫 Your photo will look amazing in the final product! 💫
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}