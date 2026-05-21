import './StepIndicator.css'

const steps = [
  { num: 1, label: 'Upload' },
  { num: 2, label: 'Select' },
  { num: 3, label: 'Sum' },
]

export default function StepIndicator({ current }) {
  return (
    <div className="step-indicator" role="progressbar" aria-valuenow={current} aria-valuemin={1} aria-valuemax={3}>
      {steps.map((step, i) => (
        <div key={step.num} className="step-wrapper">
          <div className={`step ${current === step.num ? 'active' : ''} ${current > step.num ? 'done' : ''}`}>
            <div className="step-circle">
              {current > step.num ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 7l3.5 3.5L12 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <span>{step.num}</span>
              )}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`step-line ${current > step.num ? 'done' : ''}`} aria-hidden="true" />
          )}
        </div>
      ))}
    </div>
  )
}
