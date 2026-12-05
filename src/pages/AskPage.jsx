import { useEffect, useRef, useState } from 'react'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import { requestAnswer } from '../lib/chat'
import { createId } from '../lib/storage'
import { Icon } from '../components/Icon'

const SUGGESTIONS = [
  'How many rakat in Maghrib?',
  'What do I say in sujud?',
  'What breaks wudu?',
  'How do I start learning salah?',
]

const OPENING =
  'Assalamu alaikum. Ask me about the practice steps, rakat counts, wudu, or the qiblah. This is a prototype, so rulings still need a qualified teacher.'

export function AskPage() {
  const [messages, setMessages] = useState(() => [
    { id: createId(), role: 'assistant', text: OPENING },
  ])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const endRef = useRef(null)
  usePageTitle('Ask about salah · PrayPal')
  useTitleReveal()

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' })
  }, [messages, pending])

  const send = async (raw) => {
    const question = raw.trim()
    if (!question || pending) return

    setMessages((current) => [...current, { id: createId(), role: 'user', text: question }])
    setInput('')
    setPending(true)

    const answer = await requestAnswer(question)
    setMessages((current) => [...current, { id: createId(), role: 'assistant', text: answer.text }])
    setPending(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    send(input)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send(input)
    }
  }

  return (
    <>
      <header className="pp-page-head">
        <h1 className="pp-page-title">Ask about salah</h1>
        <p className="pp-page-lede">
          Short answers from a small built-in guide. For a ruling on your situation, ask a
          qualified teacher or imam.
        </p>
      </header>

      <section className="pp-chat mt-8" aria-labelledby="chat-title">
        <h2 id="chat-title" className="pp-card-title">
          Salah questions
        </h2>
        <p className="pp-card-copy">
          This prototype uses a small set of prepared answers and matches your question to a topic.
          It does not give rulings.
        </p>

        <div className="pp-chat-log" role="log" aria-live="polite" aria-relevant="additions">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`pp-message ${message.role === 'user' ? 'is-user' : ''}`}
            >
              <p className="pp-message-author">{message.role === 'user' ? 'You' : 'PrayPal guide'}</p>
              <p className="pp-message-text">{message.text}</p>
            </article>
          ))}
          {pending && (
            <p className="pp-message is-pending" role="status">
              <span className="pp-message-author">PrayPal guide</span>
              <span className="pp-message-text">Looking for an answer...</span>
            </p>
          )}
          <div ref={endRef} />
        </div>

        {messages.length === 1 && (
          <div className="pp-suggestions" aria-label="Suggested questions">
            {SUGGESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="pp-suggestion"
                onClick={() => send(question)}
              >
                {question}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="pp-composer">
          <label htmlFor="chat-input" className="pp-label">
            Your question
          </label>
          <div className="pp-composer-row">
            <textarea
              id="chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              className="pp-textarea"
              placeholder="Ask about rakat, sujud, wudu, or the qiblah."
            />
            <button
              type="submit"
              className="pp-btn pp-btn-primary pp-send"
              disabled={!input.trim() || pending}
            >
              <Icon name="send" size={18} />
              Send
            </button>
          </div>
          <p className="pp-help">Press Enter to send. Use Shift and Enter for a new line.</p>
        </form>
      </section>
    </>
  )
}
