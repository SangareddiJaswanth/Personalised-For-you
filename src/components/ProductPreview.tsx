'use client'

import { useMemo } from 'react'
import Image from 'next/image'
import { Product, CustomizationData } from '@/types'
import { Sparkles, Heart, Star, BookOpen, Sticker } from 'lucide-react'

interface ProductPreviewProps {
  product: Product
  customization: CustomizationData
}

export default function ProductPreview({ product, customization }: ProductPreviewProps) {
  const previewData = useMemo(() => {
    const baseProductImage = product.image || '/placeholder-product.jpg'

    // Determine preview style based on product type and selected style
    const getPreviewStyle = () => {
      if (product.builder_type === 'face_sticker') {
        switch (customization.selectedStyle) {
          case 'cartoon':
            return 'bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20'
          case 'caricature':
            return 'bg-gradient-to-br from-blue-400/20 via-purple-400/20 to-pink-400/20'
          case 'realistic':
            return 'bg-gradient-to-br from-green-400/20 via-blue-400/20 to-teal-400/20'
          default:
            return 'bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20'
        }
      }

      if (product.builder_type === 'story_book') {
        switch (customization.selectedStyle) {
          case 'adventure':
            return 'bg-gradient-to-br from-orange-400/20 via-red-400/20 to-yellow-400/20'
          case 'friendship':
            return 'bg-gradient-to-br from-pink-400/20 via-rose-400/20 to-purple-400/20'
          case 'family':
            return 'bg-gradient-to-br from-green-400/20 via-teal-400/20 to-blue-400/20'
          case 'animals':
            return 'bg-gradient-to-br from-yellow-400/20 via-green-400/20 to-blue-400/20'
          case 'space':
            return 'bg-gradient-to-br from-indigo-400/20 via-purple-400/20 to-blue-400/20'
          case 'ocean':
            return 'bg-gradient-to-br from-cyan-400/20 via-blue-400/20 to-teal-400/20'
          default:
            return 'bg-gradient-to-br from-blue-400/20 via-purple-400/20 to-pink-400/20'
        }
      }

      return 'bg-gradient-to-br from-gray-200/20 to-gray-300/20'
    }

    const previewStyle = getPreviewStyle()

    // Generate name display
    const displayName = customization.childName || "Magical Child's Name ✨"

    // Generate theme colors
    const themeColors = customization.colors || {
      primary: '#ff6b6b',
      secondary: '#4ecdc4'
    }

    return {
      backgroundStyle: previewStyle,
      displayName,
      hasPhoto: !!customization.childPhoto,
      themeColors
    }
  }, [product, customization])

  // Render different preview layouts based on product type
  const renderPreviewContent = () => {
    if (product.builder_type === 'face_sticker') {
      return (
        <div className={`relative w-full h-full ${previewData.backgroundStyle} rounded-2xl flex flex-col items-center justify-center p-6 md:p-8 text-foreground border-2 border-primary/10 animate-bounce-in`}>
          {/* Magical Sparkles */}
          <div className="absolute inset-0 pointer-events-none">
            <Sparkles className="absolute top-4 left-4 h-6 w-6 text-primary/30 animate-pulse" />
            <Sparkles className="absolute top-4 right-4 h-4 w-4 text-secondary/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
            <Sparkles className="absolute bottom-4 left-4 h-5 w-5 text-accent/30 animate-pulse" style={{ animationDelay: '1s' }} />
            <Heart className="absolute bottom-4 right-4 h-4 w-4 text-primary/30 animate-pulse" style={{ animationDelay: '1.5s' }} />
          </div>

          {/* Product Mockup */}
          <div className="relative mb-6 group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
            <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-2xl border-2 border-primary/20">
              <Sticker className="absolute -top-3 -right-3 h-8 w-8 text-primary animate-bounce" />
              {previewData.hasPhoto && customization.childPhoto ? (
                <img
                  src={customization.childPhoto}
                  alt={`Magical photo of ${previewData.displayName} for their custom sticker`}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover shadow-lg border-2 border-primary/10"
                />
              ) : (
                <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl flex items-center justify-center border-2 border-primary/20">
                  <div className="text-center">
                    <span className="text-3xl md:text-4xl mb-2 block">👤</span>
                    <span className="text-xs text-foreground/60">Photo Here</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Name Display */}
          <div className="text-center mb-4">
            <h3 className="text-xl md:text-2xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {previewData.displayName}
            </h3>
            <div className="flex items-center justify-center space-x-2">
              <Sticker className="h-4 w-4 text-primary" />
              <p className="text-sm md:text-base font-semibold text-foreground/80">Magical Face Sticker ✨</p>
            </div>
          </div>

          {/* Style Badge */}
          {customization.selectedStyle && (
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold shadow-lg border border-primary/20 flex items-center space-x-1">
              <Star className="h-3 w-3 text-primary fill-current" />
              <span className="capitalize text-primary">{customization.selectedStyle}</span>
            </div>
          )}
        </div>
      )
    }

    if (product.builder_type === 'story_book') {
      return (
        <div className={`relative w-full h-full ${previewData.backgroundStyle} rounded-2xl p-6 md:p-8 text-foreground border-2 border-primary/10 animate-bounce-in`}>
          {/* Magical Sparkles */}
          <div className="absolute inset-0 pointer-events-none">
            <Sparkles className="absolute top-4 left-4 h-6 w-6 text-primary/30 animate-pulse" />
            <Sparkles className="absolute top-4 right-4 h-4 w-4 text-secondary/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
            <Sparkles className="absolute bottom-4 left-4 h-5 w-5 text-accent/30 animate-pulse" style={{ animationDelay: '1s' }} />
            <Heart className="absolute bottom-4 right-4 h-4 w-4 text-primary/30 animate-pulse" style={{ animationDelay: '1.5s' }} />
          </div>

          {/* Book Mockup */}
          <div className="relative h-full flex flex-col">
            {/* Book Cover */}
            <div className="flex-1 bg-white/95 backdrop-blur-sm rounded-2xl p-4 md:p-6 shadow-2xl border-2 border-primary/20 relative overflow-hidden">
              <BookOpen className="absolute -top-3 -right-3 h-8 w-8 text-primary animate-bounce" />

              {/* Decorative elements */}
              <div className="absolute top-2 left-2 w-2 h-2 bg-primary/30 rounded-full animate-pulse"></div>
              <div className="absolute top-4 left-2 w-1 h-1 bg-secondary/30 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
              <div className="absolute top-6 left-2 w-1.5 h-1.5 bg-accent/30 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>

              {previewData.hasPhoto && customization.childPhoto ? (
                <img
                  src={customization.childPhoto}
                  alt={`Hero photo of ${previewData.displayName} for their magical storybook`}
                  className="w-full h-32 md:h-40 object-cover rounded-xl mb-4 shadow-lg border-2 border-primary/10"
                />
              ) : (
                <div className="w-full h-32 md:h-40 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl mb-4 flex items-center justify-center border-2 border-primary/20">
                  <div className="text-center">
                    <span className="text-3xl md:text-4xl mb-2 block">📖</span>
                    <span className="text-xs text-foreground/60">Hero's Photo</span>
                  </div>
                </div>
              )}

              <div className="text-center">
                <h3 className="text-xl md:text-2xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {previewData.displayName}
                </h3>
                <div className="flex items-center justify-center space-x-2 mb-3">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <p className="text-sm md:text-base font-semibold text-foreground/80">Magical Storybook ✨</p>
                </div>
                {customization.selectedStyle && (
                  <div className="inline-flex items-center space-x-1 bg-primary/10 px-3 py-1 rounded-full text-sm font-bold text-primary border border-primary/20">
                    <Star className="h-3 w-3 fill-current" />
                    <span className="capitalize">{customization.selectedStyle} Adventure</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )
    }

    // Default product preview
    return (
      <div className={`relative w-full h-full ${previewData.backgroundStyle} rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center text-foreground border-2 border-primary/10 animate-bounce-in`}>
        {/* Magical Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          <Sparkles className="absolute top-4 left-4 h-6 w-6 text-primary/30 animate-pulse" />
          <Sparkles className="absolute top-4 right-4 h-4 w-4 text-secondary/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
          <Sparkles className="absolute bottom-4 left-4 h-5 w-5 text-accent/30 animate-pulse" style={{ animationDelay: '1s' }} />
          <Heart className="absolute bottom-4 right-4 h-4 w-4 text-primary/30 animate-pulse" style={{ animationDelay: '1.5s' }} />
        </div>

        <div className="relative mb-6 group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
          <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-2xl border-2 border-primary/20">
            <Sparkles className="absolute -top-3 -right-3 h-8 w-8 text-primary animate-bounce" />
            <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl flex items-center justify-center border-2 border-primary/20">
              {previewData.hasPhoto && customization.childPhoto ? (
                <img
                  src={customization.childPhoto}
                  alt={`Custom photo for ${previewData.displayName}'s magical ${product.display_name}`}
                  className="w-20 h-20 md:w-28 md:h-28 rounded-lg object-cover"
                />
              ) : (
                <div className="text-center">
                  <span className="text-3xl md:text-4xl mb-2 block">🎨</span>
                  <span className="text-xs text-foreground/60">Your Design</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <h3 className="text-xl md:text-2xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent text-center">
          {previewData.displayName}
        </h3>
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <p className="text-sm md:text-base font-semibold text-foreground/80 text-center">{product.display_name} ✨</p>
        </div>
      </div>
    )
  }

  return (
    <section className="space-y-6" aria-labelledby="preview-heading">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-primary/10 animate-bounce-in">
        <div className="p-4 md:p-6 bg-gradient-to-r from-primary/5 to-secondary/5 border-b-2 border-primary/10">
          <h3 id="preview-heading" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
            <Sparkles className="h-6 w-6 mr-2 text-primary animate-pulse" />
            ✨ Magical Preview
          </h3>
          <p className="text-sm md:text-base text-foreground/70 mt-1">See your child's magical creation come to life! 🎨✨</p>
        </div>

        <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-blue-50 to-pink-50">
          {renderPreviewContent()}
        </div>
      </div>

      {/* Customization Summary */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-xl border-2 border-primary/10 animate-bounce-in" style={{ animationDelay: '0.1s' }}>
        <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
          <Heart className="h-5 w-5 mr-2 text-primary" />
          Your Magical Customizations
        </h4>
        <div className="space-y-3 text-sm md:text-base">
          <div className="flex justify-between items-center py-2 border-b border-primary/10">
            <span className="text-foreground/70 font-medium">🧙‍♂️ Hero's Name:</span>
            <span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
              {customization.childName || 'Not specified yet'}
            </span>
          </div>

          {customization.selectedStyle && (
            <div className="flex justify-between items-center py-2 border-b border-primary/10">
              <span className="text-foreground/70 font-medium">🎨 Art Style:</span>
              <span className="font-bold text-secondary bg-secondary/10 px-3 py-1 rounded-full capitalize">
                {customization.selectedStyle}
              </span>
            </div>
          )}

          {customization.theme && (
            <div className="flex justify-between items-center py-2 border-b border-primary/10">
              <span className="text-foreground/70 font-medium">🌟 Story Theme:</span>
              <span className="font-bold text-accent bg-accent/10 px-3 py-1 rounded-full capitalize">
                {customization.theme}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center py-2 border-b border-primary/10">
            <span className="text-foreground/70 font-medium">📸 Hero's Photo:</span>
            <span className={`font-bold px-3 py-1 rounded-full ${
              previewData.hasPhoto
                ? 'text-success bg-success/10'
                : 'text-warning bg-warning/10'
            }`}>
              {previewData.hasPhoto ? '✨ Uploaded & Ready!' : '📷 Waiting for magic'}
            </span>
          </div>

          {customization.additionalNotes && (
            <div className="mt-4 pt-4 border-t-2 border-primary/20 bg-gradient-to-r from-blue-50/50 to-pink-50/50 rounded-xl p-4">
              <span className="text-foreground/70 text-sm font-semibold flex items-center mb-2">
                <Sparkles className="h-4 w-4 mr-1" />
                Special Wishes & Notes:
              </span>
              <p className="text-sm text-foreground italic bg-white/50 p-3 rounded-lg border border-primary/10">
                "{customization.additionalNotes}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Color Theme */}
      {customization.colors && (
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-xl border-2 border-primary/10 animate-bounce-in" style={{ animationDelay: '0.2s' }}>
          <h4 className="font-bold text-foreground mb-4 flex items-center text-lg">
            <Sparkles className="h-5 w-5 mr-2 text-primary" />
            Magical Color Palette
          </h4>
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="flex items-center space-x-3 bg-primary/5 px-4 py-3 rounded-xl border border-primary/20">
              <div
                className="w-8 h-8 md:w-10 md:h-10 rounded-full border-4 border-white shadow-lg"
                style={{ backgroundColor: customization.colors.primary }}
                aria-label={`Primary color: ${customization.colors.primary}`}
              />
              <div>
                <span className="text-sm font-bold text-foreground">Primary</span>
                <p className="text-xs text-foreground/60 font-mono">{customization.colors.primary}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 bg-secondary/5 px-4 py-3 rounded-xl border border-secondary/20">
              <div
                className="w-8 h-8 md:w-10 md:h-10 rounded-full border-4 border-white shadow-lg"
                style={{ backgroundColor: customization.colors.secondary }}
                aria-label={`Secondary color: ${customization.colors.secondary}`}
              />
              <div>
                <span className="text-sm font-bold text-foreground">Secondary</span>
                <p className="text-xs text-foreground/60 font-mono">{customization.colors.secondary}</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-foreground/60 text-center mt-3">🎨 These colors will make your creation extra special!</p>
        </div>
      )}
    </section>
  )
}