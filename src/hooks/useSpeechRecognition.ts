import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

function getRecognition(): SpeechRecognitionLike | null {
  const ctor =
    (window as Window & { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
    (window as Window & { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition
  return ctor ? new ctor() : null
}

export function useSpeechRecognition() {
  const recognition = useRef<SpeechRecognitionLike | null>(null)
  const [supported] = useState(() => Boolean(getRecognition()))
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => recognition.current?.stop()
  }, [])

  const start = useCallback(() => {
    const instance = getRecognition()
    if (!instance) {
      setError('Speech recognition is not available in this browser. You can type instead.')
      return
    }
    setError(null)
    setTranscript('')
    instance.lang = 'en-US'
    instance.continuous = true
    instance.interimResults = true
    instance.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .trim()
      setTranscript(text)
    }
    instance.onerror = (event) => {
      setError(event.error === 'not-allowed' ? 'Microphone permission was denied.' : 'Could not hear that clearly.')
      setListening(false)
    }
    instance.onend = () => setListening(false)
    recognition.current = instance
    instance.start()
    setListening(true)
  }, [])

  const stop = useCallback(() => {
    recognition.current?.stop()
    setListening(false)
  }, [])

  return { supported, listening, transcript, error, start, stop, setTranscript }
}
