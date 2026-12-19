import React, { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Check, Download, ImageUp, PencilLine } from 'lucide-react'
import { apiRequest } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { REGISTRATION_FEE } from '../components/brand/Brand'

const QR_SRC = '/img/payment-qr.jpg'

/** Shrinks a screenshot to at most 1600px on its long side as a JPEG, so uploads stay small on mobile data. */
async function shrinkImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}

export function PaymentPage() {
  const { token, participant, refreshMe } = useAuth()
  const navigate = useNavigate()
  const [screenshot, setScreenshot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!participant) return <Navigate to="/register" replace />
  if (!participant.assessment_complete) return <Navigate to="/assessment" replace />
  const alreadyPaid = participant.payment_submitted

  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    setError(null)
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setScreenshot(null)
      setError('Upload a JPG, PNG or WebP screenshot.')
      return
    }
    try {
      setScreenshot(await shrinkImage(file))
    } catch {
      setScreenshot(null)
      setError('That file could not be opened as an image. Upload a JPG or PNG screenshot.')
    }
  }

  const upload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!screenshot) return
    setSubmitting(true)
    setError(null)
    try {
      await apiRequest('/api/participants/me/payment', { method: 'POST', body: JSON.stringify({ screenshot }) }, token)
      await refreshMe()
      navigate('/results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload your screenshot. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-paper border border-line p-7 sm:p-10 shadow-cafe space-y-6">
        <div>
          <span className="text-xs label-caps text-claret-dark">Step 2: Payment</span>
          <h1 className="font-display text-3xl font-medium text-ink mt-1">Pay the registration fee</h1>
          <p className="text-sm text-ink/75 mt-1">
            The fee is {REGISTRATION_FEE}. Scan the QR code with any UPI app, pay, then upload a screenshot of the
            payment. Your seat is confirmed once the screenshot is uploaded.
          </p>
        </div>

        <div className="space-y-5">
          {/* Full width so the QR is big enough to scan; h-auto keeps its proportions */}
          <figure className="mx-auto w-full max-w-md border border-line bg-white p-3">
            <img src={QR_SRC} alt={`UPI QR code to pay the ${REGISTRATION_FEE} registration fee`} className="w-full h-auto" />
            <figcaption className="mt-2 text-center">
              <a
                href={QR_SRC}
                download="four-of-a-kind-payment-qr.jpg"
                className="inline-flex items-center gap-1.5 text-xs label-caps text-claret hover:text-claret-dark"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" /> Save QR
              </a>
            </figcaption>
          </figure>

          <ol className="mx-auto max-w-md text-sm text-ink/80 space-y-2 list-decimal pl-5">
            <li>
              Pay <strong className="text-ink">{REGISTRATION_FEE}</strong> by scanning the QR code. On a phone, save the QR
              and open it from your UPI app’s “scan from gallery”.
            </li>
            <li>Take a screenshot of the payment-successful screen.</li>
            <li>Upload it below.</li>
          </ol>
        </div>

        {!alreadyPaid && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between border border-line bg-white px-4 py-3">
            <p className="text-sm text-ink/80">
              Want to check your answers first? You can change them until you pay. Once your screenshot is uploaded,
              they’re locked, because your table is planned from them.
            </p>
            <button type="button" onClick={() => navigate('/assessment')} className="btn btn-ghost shrink-0">
              <PencilLine className="w-4 h-4" aria-hidden="true" /> Review my answers
            </button>
          </div>
        )}

        {alreadyPaid && !screenshot && (
          <div role="status" className="flex items-center gap-2 text-sm text-bottle bg-bottle-tint border border-line px-4 py-3">
            <Check className="w-4 h-4" aria-hidden="true" /> We have your payment screenshot. You can upload a new one to
            replace it.
          </div>
        )}

        <form onSubmit={upload} className="space-y-4">
          <label
            htmlFor="payment-screenshot"
            className="flex flex-col items-center justify-center gap-2 border border-dashed border-line bg-white px-4 py-6 text-sm text-ink/75 cursor-pointer hover:border-claret"
          >
            {screenshot ? (
              <img src={screenshot} alt="Your payment screenshot" className="max-h-72 w-auto" />
            ) : (
              <>
                <ImageUp className="w-6 h-6 text-claret" aria-hidden="true" />
                Choose your payment screenshot
              </>
            )}
          </label>
          <input id="payment-screenshot" type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} className="sr-only" />

          {error && (
            <div role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 px-4 py-3">
              {error}
            </div>
          )}

          <button type="submit" disabled={!screenshot || submitting} className="btn btn-primary w-full disabled:opacity-60">
            {submitting ? 'Uploading…' : 'Upload and confirm my seat'}
          </button>
          {alreadyPaid && (
            <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-ghost w-full">
              Go to my dashboard
            </button>
          )}
          <p className="text-xs text-ink/60">Only the organisers can see your screenshot. They use it to confirm your payment.</p>
        </form>
      </div>
    </div>
  )
}
