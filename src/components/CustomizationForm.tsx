'use client'

import { useState, useRef } from 'react'
import { Product, CustomizationData, PhotoEditData } from '@/types'
import ImageEditor from './ImageEditor'
import { Palette, Edit3, X, Upload, Sparkles, Heart, Camera } from 'lucide-react'

interface CustomizationFormProps {
  product: Product
  onCustomizationChange: (customization: CustomizationData) => void
}

export default function CustomizationForm({ product, onCustomizationChange }: CustomizationFormProps) {
  const [customization, setCustomization] = useState<CustomizationData>({
    childName: '',
    childPhoto: null,
    selectedStyle: '',
    additionalNotes: '',
    theme: '',
    colors: {
      primary: '#ff6b6b',
      secondary: '#4ecdc4'
    }
  })
  const [showImageEditor, setShowImageEditor] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleInputChange = (field: keyof CustomizationData, value: any) => {
    const newCustomization = { ...customization, [field]: value }
    setCustomization(newCustomization)
    onCustomizationChange(newCustomization)
  }

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      validateAndProcessFile(file)
    }
  }

  const validateAndProcessFile = (file: File) => {
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    setImageFile(file)
    setShowImageEditor(true)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      validateAndProcessFile(files[0])
    }
  }

  const handleImageProcessed = (imageUrl: string, editData?: PhotoEditData) => {
    const newCustomization = {
      ...customization,
      childPhoto: imageUrl,
      photoEditData: editData
    }
    setCustomization(newCustomization)
    onCustomizationChange(newCustomization)
    setShowImageEditor(false)
    setImageFile(null)
  }

  const handleColorChange = (colorType: 'primary' | 'secondary', color: string) => {
    const newColors = {
      ...customization.colors,
      [colorType]: color
    }
    handleInputChange('colors', newColors)
  }

  if (product.builder_type === 'face_sticker') {
    return (
      <section className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-blue-50/50 to-pink-50/50 rounded-2xl border-2 border-primary/10 animate-bounce-in" role="region" aria-labelledby="customization-heading">
        <h3 id="customization-heading" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
          <Sparkles className="h-6 w-6 mr-2 text-primary animate-pulse" />
          ✨ Customize Your Magical Sticker
        </h3>

        <div className="space-y-4">
          <div>
            <label htmlFor="child-name" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              <Heart className="h-4 w-4 mr-2 text-primary" />
              Child's Name *
            </label>
            <input
              id="child-name"
              type="text"
              value={customization.childName}
              onChange={(e) => handleInputChange('childName', e.target.value)}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg font-medium transition-all duration-200 placeholder:text-gray-500"
              placeholder="Enter your little one's magical name ✨"
              required
              aria-describedby="name-help"
            />
            <p id="name-help" className="text-xs text-foreground/60 mt-1">This will appear beautifully on the sticker!</p>
          </div>

          <div>
            <label htmlFor="child-photo" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              <Camera className="h-4 w-4 mr-2 text-primary" />
              Child's Photo *
            </label>
            <div className="space-y-4">
              <div
                className={`relative border-2 border-dashed rounded-xl p-6 md:p-8 text-center transition-all duration-300 cursor-pointer ${
                  isDragOver
                    ? 'border-primary bg-primary/10 scale-105'
                    : 'border-primary/30 hover:border-primary/50 bg-white/50 hover:bg-white/80'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload child's photo - drag and drop or click to browse"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  id="child-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  required
                  aria-describedby="photo-help"
                />

                <div className="flex flex-col items-center space-y-3">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <Upload className="h-8 w-8 md:h-10 md:w-10 text-primary" />
                  </div>
                  <div>
                    <p className="text-base md:text-lg font-semibold text-foreground">
                      {isDragOver ? '✨ Drop the magic photo here!' : '📸 Upload Your Child\'s Photo'}
                    </p>
                    <p className="text-sm text-foreground/70 mt-1">
                      Drag & drop or click to browse • JPG, PNG • Max 5MB
                    </p>
                  </div>
                </div>
              </div>

              {customization.childPhoto && (
                <div className="relative inline-block">
                  <img
                    src={customization.childPhoto}
                    alt={`Photo of ${customization.childName || 'child'} for sticker customization`}
                    className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-xl border-2 border-primary/30 shadow-lg"
                  />
                  <div className="absolute -top-2 -right-2 flex space-x-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleInputChange('childPhoto', null)
                        handleInputChange('photoEditData', undefined)
                      }}
                      className="btn-touch bg-error hover:bg-error/90 text-white rounded-full p-2 shadow-lg hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-2"
                      aria-label="Remove photo"
                    >
                      <X className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageEditor(true)}
                      className="btn-touch bg-secondary hover:bg-secondary/90 text-white rounded-full p-2 shadow-lg hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
                      aria-label="Edit photo"
                    >
                      <Edit3 className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                  </div>
                </div>
              )}

              <p id="photo-help" className="text-sm text-foreground/70 bg-info/10 p-3 rounded-lg">
                💡 <strong>Pro tip:</strong> Use a clear, well-lit photo for the best magical results! We can edit it to make it perfect.
              </p>
            </div>
          </div>

          {/* Theme Color Selection */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              <Palette className="h-4 w-4 mr-2 text-primary" />
              Magical Theme Colors
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="primary-color" className="block text-xs font-medium text-foreground/80">Primary Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    id="primary-color"
                    type="color"
                    value={customization.colors?.primary || '#ff6b6b'}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    className="btn-touch w-12 h-10 md:w-14 md:h-12 border-2 border-primary/20 rounded-lg cursor-pointer shadow-lg hover:scale-110 transition-all duration-200"
                    aria-label="Choose primary color"
                  />
                  <input
                    type="text"
                    value={customization.colors?.primary || '#ff6b6b'}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-sm font-mono placeholder:text-gray-500"
                    placeholder="#ff6b6b"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="secondary-color" className="block text-xs font-medium text-foreground/80">Secondary Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    id="secondary-color"
                    type="color"
                    value={customization.colors?.secondary || '#4ecdc4'}
                    onChange={(e) => handleColorChange('secondary', e.target.value)}
                    className="btn-touch w-12 h-10 md:w-14 md:h-12 border-2 border-primary/20 rounded-lg cursor-pointer shadow-lg hover:scale-110 transition-all duration-200"
                    aria-label="Choose secondary color"
                  />
                  <input
                    type="text"
                    value={customization.colors?.secondary || '#4ecdc4'}
                    onChange={(e) => handleColorChange('secondary', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-sm font-mono placeholder:text-gray-500"
                    placeholder="#4ecdc4"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="style-select" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              🎨 Art Style Preference
            </label>
            <select
              id="style-select"
              value={customization.selectedStyle}
              onChange={(e) => handleInputChange('selectedStyle', e.target.value)}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg transition-all duration-200"
              aria-describedby="style-help"
            >
              <option value="">✨ Choose your magical style</option>
              <option value="cartoon">🎭 Cartoon Style - Fun and playful!</option>
              <option value="caricature">🤪 Caricature Style - Extra silly!</option>
              <option value="realistic">📸 Realistic Style - True to life!</option>
            </select>
            <p id="style-help" className="text-xs text-foreground/60 mt-1">Different styles create different magical effects!</p>
          </div>

          <div>
            <label htmlFor="additional-notes" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              📝 Special Wishes & Notes
            </label>
            <textarea
              id="additional-notes"
              value={customization.additionalNotes}
              onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
              rows={4}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg resize-none transition-all duration-200 placeholder:text-gray-500"
              placeholder="Tell us about your child's favorite colors, hobbies, or any special touches you'd like... ✨"
              aria-describedby="notes-help"
            />
            <p id="notes-help" className="text-xs text-foreground/60 mt-1">Help us make it extra special for your little one!</p>
          </div>
        </div>
      </section>
    )
  }

  if (product.builder_type === 'story_book') {
    return (
      <section className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-blue-50/50 to-pink-50/50 rounded-2xl border-2 border-primary/10 animate-bounce-in" role="region" aria-labelledby="storybook-customization-heading">
        <h3 id="storybook-customization-heading" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
          <Sparkles className="h-6 w-6 mr-2 text-primary animate-pulse" />
          📖 Create Your Magical Storybook
        </h3>

        <div className="space-y-4">
          <div>
            <label htmlFor="storybook-child-name" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              <Heart className="h-4 w-4 mr-2 text-primary" />
              Hero's Name *
            </label>
            <input
              id="storybook-child-name"
              type="text"
              value={customization.childName}
              onChange={(e) => handleInputChange('childName', e.target.value)}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg font-medium transition-all duration-200 placeholder:text-gray-500"
              placeholder="Your little hero's name ✨"
              required
              aria-describedby="storybook-name-help"
            />
            <p id="storybook-name-help" className="text-xs text-foreground/60 mt-1">This will be the star of their very own adventure!</p>
          </div>

          <div>
            <label htmlFor="storybook-child-photo" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              <Camera className="h-4 w-4 mr-2 text-primary" />
              Hero's Photo *
            </label>
            <div className="space-y-4">
              <div
                className={`relative border-2 border-dashed rounded-xl p-6 md:p-8 text-center transition-all duration-300 cursor-pointer ${
                  isDragOver
                    ? 'border-primary bg-primary/10 scale-105'
                    : 'border-primary/30 hover:border-primary/50 bg-white/50 hover:bg-white/80'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload hero's photo for storybook"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  id="storybook-child-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  required
                  aria-describedby="storybook-photo-help"
                />

                <div className="flex flex-col items-center space-y-3">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <Upload className="h-8 w-8 md:h-10 md:w-10 text-primary" />
                  </div>
                  <div>
                    <p className="text-base md:text-lg font-semibold text-foreground">
                      📸 Upload Your Hero's Photo
                    </p>
                    <p className="text-sm text-foreground/70 mt-1">
                      Drag & drop or click to browse • JPG, PNG • Max 5MB
                    </p>
                  </div>
                </div>
              </div>

              {customization.childPhoto && (
                <div className="relative inline-block">
                  <img
                    src={customization.childPhoto}
                    alt={`Photo of ${customization.childName || 'hero'} for storybook`}
                    className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-xl border-2 border-primary/30 shadow-lg"
                  />
                  <div className="absolute -top-2 -right-2 flex space-x-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleInputChange('childPhoto', null)
                        handleInputChange('photoEditData', undefined)
                      }}
                      className="btn-touch bg-error hover:bg-error/90 text-white rounded-full p-2 shadow-lg hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-2"
                      aria-label="Remove photo"
                    >
                      <X className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageEditor(true)}
                      className="btn-touch bg-secondary hover:bg-secondary/90 text-white rounded-full p-2 shadow-lg hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
                      aria-label="Edit photo"
                    >
                      <Edit3 className="w-3 h-3 md:w-4 md:h-4" />
                    </button>
                  </div>
                </div>
              )}

              <p id="storybook-photo-help" className="text-sm text-foreground/70 bg-info/10 p-3 rounded-lg">
                📖 Your hero's photo will become the main character in their personalized adventure story!
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="storybook-theme" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              🌟 Story Theme
            </label>
            <select
              id="storybook-theme"
              value={customization.selectedStyle}
              onChange={(e) => handleInputChange('selectedStyle', e.target.value)}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg transition-all duration-200"
              aria-describedby="theme-help"
            >
              <option value="">✨ Choose your adventure theme</option>
              <option value="adventure">🗺️ Epic Adventure - Dragons & Castles!</option>
              <option value="friendship">👫 Friendship Quest - Making buddies!</option>
              <option value="family">🏠 Family Journey - Love & laughter!</option>
              <option value="animals">🐾 Animal Kingdom - Wild discoveries!</option>
              <option value="space">🚀 Space Explorer - Stars & planets!</option>
              <option value="ocean">🌊 Ocean Odyssey - Underwater wonders!</option>
            </select>
            <p id="theme-help" className="text-xs text-foreground/60 mt-1">Pick a world where your hero's story will unfold!</p>
          </div>

          <div>
            <label htmlFor="storybook-message" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
              💌 Special Dedication
            </label>
            <textarea
              id="storybook-message"
              value={customization.additionalNotes}
              onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
              rows={4}
              className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg resize-none transition-all duration-200 placeholder:text-gray-500"
              placeholder="Write a special message for your little hero, or tell us about their favorite things, dreams, or anything special you'd like included in their story... ✨"
              aria-describedby="message-help"
            />
            <p id="message-help" className="text-xs text-foreground/60 mt-1">Make their story extra special with personal touches!</p>
          </div>
        </div>

        {/* Image Editor Modal */}
        {showImageEditor && imageFile && (
          <ImageEditor
            imageFile={imageFile}
            onImageProcessed={handleImageProcessed}
            onClose={() => {
              setShowImageEditor(false)
              setImageFile(null)
            }}
          />
        )}
      </section>
    )
  }

  // Default customization form for other product types
  return (
    <section className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-blue-50/50 to-pink-50/50 rounded-2xl border-2 border-primary/10 animate-bounce-in" role="region" aria-labelledby="default-customization-heading">
      <h3 id="default-customization-heading" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
        <Sparkles className="h-6 w-6 mr-2 text-primary animate-pulse" />
        ✨ Customize Your Special Item
      </h3>

      <div className="space-y-4">
        <div>
          <label htmlFor="default-child-name" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
            <Heart className="h-4 w-4 mr-2 text-primary" />
            Child's Name *
          </label>
          <input
            id="default-child-name"
            type="text"
            value={customization.childName}
            onChange={(e) => handleInputChange('childName', e.target.value)}
            className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg font-medium transition-all duration-200 placeholder:text-gray-500"
            placeholder="Enter your child's special name ✨"
            required
            aria-describedby="default-name-help"
          />
          <p id="default-name-help" className="text-xs text-foreground/60 mt-1">This will make their gift extra special!</p>
        </div>

        <div>
          <label htmlFor="default-notes" className="block text-sm font-semibold text-foreground mb-3 flex items-center">
            📝 Special Instructions
          </label>
          <textarea
            id="default-notes"
            value={customization.additionalNotes}
            onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
            rows={4}
            className="btn-touch w-full px-4 py-3 border-2 border-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-black text-base md:text-lg resize-none transition-all duration-200 placeholder:text-gray-500"
            placeholder="Tell us anything special about your child, their favorite colors, hobbies, or any customization wishes... 🎨✨"
            aria-describedby="default-notes-help"
          />
          <p id="default-notes-help" className="text-xs text-foreground/60 mt-1">Help us create something truly magical!</p>
        </div>
      </div>
    </section>
  )
}