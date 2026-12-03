
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bot,
  Send,
  Mic,
  Sparkles,
  MapPinned,
  Landmark,
  CalendarHeart,
  User
} from 'lucide-react'

import {
  chatSeed,
  aiSuggestedPrompts
} from '../data/mockData.js'

import { useApp, LANGUAGES } from '../context/AppContext.jsx'
import { getDiseases } from '../lib/api.js'

const suggestionMeta = {
  'nearby-care': {
    label: 'Find nearby care',
    icon: MapPinned,
    to: '/nearby-care'
  },
  schemes: {
    label: 'View matching schemes',
    icon: Landmark,
    to: '/schemes'
  },
  camps: {
    label: 'See health camps',
    icon: CalendarHeart,
    to: '/health-camps'
  }
}

// Search the actual disease records fetched from PostgreSQL.
function craftReply(text, diseases) {
  const query = text.toLowerCase().trim()

  const stopWords = [
    'what', 'are', 'is', 'the', 'of', 'for', 'in', 'on',
    'tell', 'me', 'about', 'please', 'give', 'show',
    'common', 'symptoms', 'signs', 'warning', 'condition',
    'disease', 'general', 'guidance', 'information',
    'explain', 'and', 'how', 'can', 'i', 'do', 'does',
    'have', 'with', 'from', 'my', 'your'
  ]

  const keywords = query
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.includes(word))

  if (!keywords.length) {
    return {
      reply: 'Please enter a disease name or a specific health-related keyword.',
      suggestion: null
    }
  }

  const matches = diseases
    .map(disease => {
      const name = (disease.conditionName || '').toLowerCase()
      const category = (disease.category || '').toLowerCase()
      const symptoms = (disease.symptoms || '').toLowerCase()
      const warningSigns = (disease.warningSigns || '').toLowerCase()
      const guidance = (disease.generalGuidance || '').toLowerCase()

      let score = 0

      keywords.forEach(keyword => {
        if (name.includes(keyword)) score += 5
        if (category.includes(keyword)) score += 2
        if (symptoms.includes(keyword)) score += 2
        if (warningSigns.includes(keyword)) score += 2
        if (guidance.includes(keyword)) score += 1
      })

      // Prioritize an exact disease-name match.
      if (name && query.includes(name)) {
        score += 20
      }

      return { disease, score }
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)

  if (!matches.length) {
    return {
      reply: 'I could not find a matching condition in the disease database. Try a specific disease name such as dengue, malaria, diabetes, or asthma.',
      suggestion: null
    }
  }

  const disease = matches[0].disease

  const reply = [
    `Condition: ${disease.conditionName}`,
    `Category: ${disease.category}`,
    `Symptoms: ${disease.symptoms}`,
    `Warning signs: ${disease.warningSigns}`,
    `General guidance: ${disease.generalGuidance}`,
    `Care level: ${disease.careLevel}`,
    `Verification status: ${disease.verificationStatus}`,
    `Source: ${disease.sourceName}`,
    `Source URL: ${disease.sourceUrl}`,
    '',
    'Important: This information is educational only. This record requires clinician review. It is not a diagnosis or a substitute for professional medical advice. Seek urgent medical care for severe or emergency symptoms.'
  ].join('\n')

  return {
    reply,
    suggestion: null
  }
}

export default function AIAssistant() {
  const { voiceMode, setVoiceMode, language } = useApp()

  const [messages, setMessages] = useState(chatSeed)
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [typing, setTyping] = useState(false)

  // Disease database states
  const [diseases, setDiseases] = useState([])
  const [diseaseError, setDiseaseError] = useState('')
  const [diseaseLoading, setDiseaseLoading] = useState(true)

  const bottomRef = useRef(null)

  // Fetch disease records from PostgreSQL.
  useEffect(() => {
    let active = true

    async function loadDiseases() {
      try {
        const result = await getDiseases()

        if (active) {
          setDiseases(result.data || [])
        }
      } catch (error) {
        if (active) {
          setDiseaseError(error.message || 'Unable to load disease records.')
        }
      } finally {
        if (active) {
          setDiseaseLoading(false)
        }
      }
    }

    loadDiseases()

    return () => {
      active = false
    }
  }, [])

  // Scroll to the latest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }, [messages, typing])

  const currentLang = LANGUAGES.find(
    languageOption => languageOption.code === language
  ) || LANGUAGES[0]

  // Send a message and search database records.
  function send(text) {
    const trimmed = text.trim()

    if (!trimmed || typing) return

    if (diseaseLoading) {
      setMessages(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: 'user',
          text: trimmed
        },
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'Please wait while I load the disease database.'
        }
      ])
      setInput('')
      return
    }

    if (diseaseError) {
      setMessages(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: 'user',
          text: trimmed
        },
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'I cannot access the disease database right now. Please check that the backend server is running and try again.'
        }
      ])
      setInput('')
      return
    }

    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      text: trimmed
    }

    setMessages(previous => [...previous, userMsg])
    setInput('')
    setTyping(true)

    const { reply, suggestion } = craftReply(trimmed, diseases)

    setTimeout(() => {
      setTyping(false)

      setMessages(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: reply,
          suggestion
        }
      ])
    }, 600)
  }

  // Existing simulated microphone functionality.
  function handleMic() {
    if (listening) {
      setListening(false)
      return
    }

    setListening(true)
    setVoiceMode(true)

    setTimeout(() => {
      setListening(false)
      send('I have had a mild fever and headache for 2 days')
    }, 2200)
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-6.5rem)] max-w-4xl flex-col lg:h-[calc(100vh-5rem)]">

      {/* Database connection status */}
      <div className="mb-3 rounded-xl bg-teal-50 p-3 text-sm text-teal-800">
        {diseaseLoading
          ? 'Loading disease records...'
          : diseaseError
            ? `Database error: ${diseaseError}`
            : `Connected to disease database: ${diseases.length} records loaded`}
      </div>

      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-500 text-white">
            <Bot size={20} />
          </span>

          <div>
            <h1 className="font-display text-lg font-bold text-ink">
              AI Health Assistant
            </h1>

            <p className="text-xs text-ink/50">
              Speaking in {currentLang.native} · Not a substitute for a doctor's diagnosis
            </p>
          </div>
        </div>

        <span className="chip">
          <Sparkles size={12} />
          Voice-first {voiceMode ? 'enabled' : 'available'}
        </span>
      </div>

      {/* Chat surface */}
      <div className="card flex-1 overflow-y-auto p-4 md:p-6 space-y-4 no-scrollbar">

        {messages.map(message => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <span
              className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                message.role === 'user'
                  ? 'bg-indigo-100 text-indigo-600'
                  : 'bg-teal-100 text-teal-700'
              }`}
            >
              {message.role === 'user'
                ? <User size={15} />
                : <Bot size={15} />}
            </span>

            <div
              className={`max-w-[80%] ${
                message.role === 'user' ? 'text-right' : ''
              }`}
            >
              <div
                className={`inline-block whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-indigo-500 text-white rounded-tr-sm'
                    : 'bg-teal-50 text-ink rounded-tl-sm'
                }`}
              >
                {message.text}
              </div>

              {message.suggestion && suggestionMeta[message.suggestion] && (
                <Link
                  to={suggestionMeta[message.suggestion].to}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  {React.createElement(
                    suggestionMeta[message.suggestion].icon,
                    { size: 13 }
                  )}

                  {suggestionMeta[message.suggestion].label}
                </Link>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-teal-700">
              <Bot size={15} />
            </span>

            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-teal-50 px-4 py-3">
              {[0, 1, 2].map(index => (
                <span
                  key={index}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal-400"
                  style={{
                    animationDelay: `${index * 0.15}s`
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts */}
      {messages.length < 3 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {aiSuggestedPrompts.map(prompt => (
            <button
              key={prompt}
              onClick={() => send(prompt)}
              className="shrink-0 whitespace-nowrap rounded-full border border-teal-100 bg-white px-3.5 py-2 text-xs font-medium text-ink/65 hover:bg-teal-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Message composer */}
      <form
        onSubmit={event => {
          event.preventDefault()
          send(input)
        }}
        className="mt-3 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleMic}
          className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors ${
            listening
              ? 'bg-red-500 text-white'
              : 'bg-teal-500 text-white hover:bg-teal-600'
          }`}
          aria-label="Speak"
        >
          {listening && (
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-red-400" />
          )}

          <Mic size={18} className="relative" />
        </button>

        <input
          value={input}
          onChange={event => setInput(event.target.value)}
          className="input flex-1"
          placeholder={
            listening
              ? 'Listening…'
              : `Type in ${currentLang.native} or English…`
          }
          disabled={listening}
        />

        <button
          type="submit"
          className="btn-primary shrink-0 px-3.5"
          disabled={!input.trim() || typing}
        >
          <Send size={17} />
        </button>
      </form>

      {/* Disclaimer */}
      <p className="mt-2 text-center text-[11px] text-ink/35">
        Informational content only. Disease records require clinician review.
        This assistant cannot diagnose or prescribe treatment.
        Always consult a qualified healthcare professional.
      </p>
    </div>
  )
}
