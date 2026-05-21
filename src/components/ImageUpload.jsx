import { useState, useRef } from 'react'
import { createWorker } from 'tesseract.js'
import './ImageUpload.css'

const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/

function parseFromTsv(tsv) {
  if (!tsv || typeof tsv !== 'string') return []
  const numbers = []
  const lines = tsv.split('\n').slice(1) // skip header
  for (const line of lines) {
    const cols = line.split('\t')
    if (cols.length < 12) continue
    const [level, , , , , , left, top, width, height, conf, text] = cols
    if (parseInt(level) !== 5) continue // level 5 = word
    const clean = (text || '').replace(/[,]/g, '').trim()
    if (!NUMBER_PATTERN.test(clean)) continue
    const value = parseFloat(clean)
    if (isNaN(value)) continue
    const x0 = parseInt(left), y0 = parseInt(top)
    const x1 = x0 + parseInt(width), y1 = y0 + parseInt(height)
    numbers.push({
      id: `${x0}-${y0}-${Math.random()}`,
      value,
      text: text.trim(),
      bbox: { x0, y0, x1, y1 },
      conf: parseInt(conf),
    })
  }
  return numbers
}

export default function ImageUpload({ onImageReady }) {
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [progress, setProgress] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const processFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setStatus('loading')
    setProgress(0)

    const reader = new FileReader()
    reader.onload = async (e) => {
      const imgData = e.target.result
      try {
        const base = window.location.origin
        const worker = await createWorker('eng', 1, {
          workerPath: `${base}/tesseract-worker.min.js`,
          corePath: `${base}/tesseract-core-lstm.js`,
          langPath: `${base}/tessdata`,
          workerBlobURL: false,
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100))
            }
          },
        })
        const { data } = await worker.recognize(imgData, {}, { tsv: true })
        await worker.terminate()

        const numbers = parseFromTsv(data?.tsv)
        setStatus('done')
        onImageReady(imgData, numbers)
      } catch (err) {
        console.error('[NumSum OCR error]', err)
        setStatus('error')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e) => processFile(e.target.files[0])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    processFile(e.dataTransfer.files[0])
  }

  return (
    <div className="upload-container">
      <div className="upload-hero">
        <div className="upload-icon-wrap">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <rect width="48" height="48" rx="14" fill="#ede8ff"/>
            <path d="M24 14v14m0-14l-5 5m5-5l5 5" stroke="#6c3ce6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 32v2a2 2 0 002 2h16a2 2 0 002-2v-2" stroke="#6c3ce6" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
        </div>
        <h2 className="upload-title">Add a photo with numbers</h2>
        <p className="upload-desc">Receipts, bills, spreadsheets, price tags — anything with visible numbers.</p>
      </div>

      {status === 'idle' && (
        <>
          <div
            className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            role="button"
            tabIndex={0}
            aria-label="Click or drag to upload an image"
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current.click()}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M4 22l7-9 5 6 3.5-4.5L26 22H4z" stroke="#c4b8e0" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
              <circle cx="20" cy="11" r="3" stroke="#c4b8e0" strokeWidth="1.5"/>
            </svg>
            <span className="drop-zone-text">Tap to choose a photo<br/><small>or drag and drop here</small></span>
          </div>

          <div className="upload-actions">
            <button
              className="btn btn-primary upload-btn"
              onClick={() => fileInputRef.current.click()}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3 14v3h14v-3M10 3v10M6 7l4-4 4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Upload Photo
            </button>

            <button
              className="btn btn-secondary upload-btn"
              onClick={() => cameraInputRef.current.click()}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M2 6a2 2 0 012-2h1.5l1.5-2h6l1.5 2H16a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" stroke="#6c3ce6" strokeWidth="1.8" fill="none"/>
                <circle cx="10" cy="11" r="3" stroke="#6c3ce6" strokeWidth="1.8"/>
              </svg>
              Take Photo
            </button>
          </div>

          <p className="upload-hint">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{display:'inline',verticalAlign:'middle',marginRight:4}}>
              <circle cx="7" cy="7" r="6" stroke="#9b8fc0" strokeWidth="1.4"/>
              <path d="M7 6v4M7 4.5v.5" stroke="#9b8fc0" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            For best results, use clear, high-contrast images
          </p>
        </>
      )}

      {status === 'loading' && (
        <div className="scanning-state">
          <div className="scan-animation">
            <div className="scan-line" />
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="56" height="56" rx="8" stroke="#ddd6fe" strokeWidth="2"/>
              <path d="M12 16h6m-6 8h12m-12 8h8m20-16l4 4-4 4" stroke="#9b5de5" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="scan-label">Scanning for numbers…</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p className="progress-pct">{progress}%</p>
        </div>
      )}

      {status === 'error' && (
        <div className="error-state">
          <p>Something went wrong. Please try again with a different image.</p>
          <button className="btn btn-primary" onClick={() => setStatus('idle')}>Try again</button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
    </div>
  )
}
