import { useState } from 'react'
import ImageUpload from './components/ImageUpload'
import NumberSelector from './components/NumberSelector'
import SumDisplay from './components/SumDisplay'
import StepIndicator from './components/StepIndicator'
import './App.css'

export default function App() {
  const [step, setStep] = useState(1)
  const [image, setImage] = useState(null)
  const [detectedNumbers, setDetectedNumbers] = useState([])
  const [selectedNumbers, setSelectedNumbers] = useState([])

  const handleImageReady = (imgData, numbers) => {
    setImage(imgData)
    setDetectedNumbers(numbers)
    setSelectedNumbers([])
    setStep(2)
  }

  const handleSelectionDone = (selected) => {
    setSelectedNumbers(selected)
    setStep(3)
  }

  const handleRestart = () => {
    setStep(1)
    setImage(null)
    setDetectedNumbers([])
    setSelectedNumbers([])
  }

  const handleBackToSelect = () => {
    setStep(2)
    setSelectedNumbers([])
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-icon">∑</span>
          <div>
            <h1 className="app-title">NumSum</h1>
            <p className="app-subtitle">Detect · Select · Sum</p>
          </div>
        </div>
      </header>

      <StepIndicator current={step} />

      <main className="app-main">
        {step === 1 && (
          <ImageUpload onImageReady={handleImageReady} />
        )}
        {step === 2 && image && (
          <NumberSelector
            image={image}
            detectedNumbers={detectedNumbers}
            initialSelected={selectedNumbers}
            onDone={handleSelectionDone}
            onBack={handleRestart}
          />
        )}
        {step === 3 && (
          <SumDisplay
            selectedNumbers={selectedNumbers}
            onReselect={handleBackToSelect}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  )
}
