import { useState } from 'react'
import { Modal } from './Modal'

const TITLE_ID = 'camera-notice-title'
const DESCRIPTION_ID = 'camera-notice-description'

function CameraNoticeDialog({ onClose }) {
  const [status, setStatus] = useState('idle')

  const requestCamera = async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }

    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      stream.getTracks().forEach((track) => track.stop())
      setStatus('granted')
    } catch (error) {
      if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
        setStatus('denied')
      } else if (error?.name === 'NotFoundError') {
        setStatus('missing')
      } else {
        setStatus('error')
      }
    }
  }

  const messages = {
    requesting: "Waiting for your browser's permission prompt.",
    granted: 'Camera access works on this browser. The stream was stopped immediately and no video was recorded.',
    denied: "Camera access was not granted. You can change this in your browser's site settings and try again.",
    missing: 'No camera was found on this device. You can still practise with the written steps.',
    unsupported: 'This browser cannot open the camera here. A secure connection (HTTPS or localhost) is required.',
    error: 'The camera could not be opened. Check that no other app is using it, then try again.',
  }

  const primaryLabel =
    status === 'requesting'
      ? 'Opening camera...'
      : status === 'denied' || status === 'error'
        ? 'Try again'
        : 'Allow camera'

  return (
    <Modal
      open
      onClose={onClose}
      title="Camera guidance is not built yet"
      titleId={TITLE_ID}
      descriptionId={DESCRIPTION_ID}
    >
      <div className="space-y-4">
        <p id={DESCRIPTION_ID} className="text-cloud-soft">
          PrayPal&apos;s computer vision guidance is planned for a later version. This prototype does
          not analyse your movements or record video.
        </p>
        <p className="text-cloud-soft">
          The button below only checks whether your browser can open the camera. You can still
          practise with the written steps on the Practice page.
        </p>

        {status !== 'idle' && status !== 'requesting' && (
          <p
            className={`pp-status ${status === 'granted' ? 'pp-status-good' : 'pp-status-alert'}`}
            role="status"
          >
            {messages[status]}
          </p>
        )}
        {status === 'requesting' && (
          <p className="pp-status" role="status">
            {messages.requesting}
          </p>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row-reverse">
          {status !== 'granted' && (
            <button
              type="button"
              className="pp-btn pp-btn-primary"
              onClick={requestCamera}
              disabled={status === 'requesting' || status === 'missing' || status === 'unsupported'}
            >
              {primaryLabel}
            </button>
          )}
          <button type="button" className="pp-btn pp-btn-secondary" onClick={onClose}>
            {status === 'granted' ? 'Done' : 'Not now'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export function CameraNotice({ open, onClose }) {
  if (!open) return null
  return <CameraNoticeDialog onClose={onClose} />
}
