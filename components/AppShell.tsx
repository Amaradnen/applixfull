'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from "next/navigation"

import ReactMarkdown from 'react-markdown'
import {
  ArrowLeft,
  Bot,
  Check,
  ChevronRight,
  Code,
  Download,
  Home,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Search,
  Sparkles,
  User,
  Video,
  Zap,
} from 'lucide-react'

type ModelType = 'text' | 'image' | 'video'

type Model = {
  id: string
  name: string
  desc: string
  icon: React.ReactNode
  type: ModelType
  premium: boolean
  modelId?: string
}

const MODELS: Model[] = [
  {
    id: 'gemini-2.5',
    name: 'Gemini 2.5 Flash',
    desc: "Le plus rapide & intelligent",
    icon: <Sparkles className="w-6 h-6 text-indigo-400" />,
    type: 'text',
    premium: false,
    modelId: 'gemini-2.5-flash-preview-09-2025',
  },
  {
    id: 'gpt-5-sim',
    name: 'GPT-5 (Preview)',
    desc: 'Raisonnement complexe',
    icon: '🧠',
    type: 'text',
    premium: true,
    modelId: 'gemini-2.5-flash-preview-09-2025',
  },
  {
    id: 'claude-3-sim',
    name: 'Claude 3.5 Sonnet',
    desc: 'Expert en code & nuances',
    icon: '🤖',
    type: 'text',
    premium: true,
    modelId: 'gemini-2.5-flash-preview-09-2025',
  },
  {
    id: 'imagen-3',
    name: 'Imagen 3',
    desc: "Génération d'image réaliste",
    icon: <ImageIcon className="w-6 h-6 text-pink-400" />,
    type: 'image',
    premium: true,
  },
  {
    id: 'sora-sim',
    name: 'Sora 2.0',
    desc: 'Vidéo ultra-réaliste',
    icon: <Video className="w-6 h-6 text-orange-400" />,
    type: 'video',
    premium: true,
  },
]

function CodeBlock({ language, value }: { language?: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="relative group my-4 rounded-lg overflow-hidden border border-slate-700 bg-slate-950/50">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/50 border-b border-slate-700">
        <span className="text-xs font-mono text-slate-400 uppercase">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
          type="button"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <span>Copier</span>}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="font-mono text-sm text-slate-300">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  )
}

function ActionButton({
  icon,
  text,
  onClick,
  color,
}: {
  icon: React.ReactNode
  text: string
  onClick: () => void
  color: string
}) {
  return (
    <button
      onClick={onClick}
      className={`backdrop-blur-sm hover:brightness-125 active:scale-95 transition-all p-3 rounded-2xl border flex flex-col items-center justify-center gap-3 h-28 ${color}`}
      type="button"
    >
      <div className="p-2.5 bg-slate-950/30 rounded-full">{icon}</div>
      <span className="text-xs font-bold text-slate-300">{text}</span>
    </button>
  )
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`px-5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
        active
          ? 'bg-white text-slate-950 shadow-lg shadow-white/10'
          : 'bg-slate-800/50 text-slate-400 border border-transparent hover:border-slate-700'
      }`}
      type="button"
    >
      {label}
    </button>
  )
}

function NavIcon({
  icon,
  active,
  onClick,
}: {
  icon: React.ReactNode
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all duration-300 ${
        active ? 'text-indigo-400 scale-110' : 'text-slate-500 hover:text-slate-300'
      }`}
      type="button"
    >
      {icon}
      <div
        className={`w-1 h-1 bg-indigo-400 rounded-full transition-all duration-300 ${
          active ? 'opacity-100' : 'opacity-0 scale-0'
        }`}
      />
    </button>
  )
}

function Dashboard({
  onNavigate,
  onSelectModel,
}: {
  onNavigate: (view: View) => void
  onSelectModel: (model: Model) => void
}) {
  const [activeTab, setActiveTab] = useState<'popular' | 'text' | 'image'>('popular')
  const router = useRouter()


  const filteredModels = useMemo(() => {
    if (activeTab === 'popular') return MODELS
    if (activeTab === 'text') return MODELS.filter((m) => m.type === 'text')
    if (activeTab === 'image') return MODELS.filter((m) => m.type === 'image')
    return MODELS
  }, [activeTab])

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <div className="relative pt-8 pb-10 px-6 rounded-b-[2.5rem] bg-gradient-to-b from-indigo-900/40 to-slate-950 border-b border-white/5">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden rounded-b-[2.5rem] -z-10">
          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl" />
          <div className="absolute top-[10%] left-[-10%] w-48 h-48 bg-purple-600/20 rounded-full blur-3xl" />
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Bonjour, <br />
              <span className="text-indigo-400">Créateur</span>
            </h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px]">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
              <User className="text-white w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            icon={<MessageSquare className="w-5 h-5 text-indigo-300" />}
            text="Nouveau Chat"
            onClick={() => onNavigate('chat')}
            color="bg-indigo-500/10 border-indigo-500/20"
          />
          <ActionButton
            icon={<ImageIcon className="w-5 h-5 text-pink-300" />}
            text="Générer Image"
            onClick={() => onNavigate('image')}
            color="bg-pink-500/10 border-pink-500/20"
          />
          <ActionButton
            icon={<Video className="w-5 h-5 text-orange-300" />}
            text="NFC Studio"
            onClick={() => router.push('/nfc')}
            color="bg-orange-500/10 border-orange-500/20"
          />
          <ActionButton
            icon={<Code className="w-5 h-5 text-emerald-300" />}
            text="Assistant Code"
            onClick={() => onNavigate('chat')}
            color="bg-emerald-500/10 border-emerald-500/20"
          />
        </div>
      </div>

      <div className="px-6 mt-8">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-lg font-bold text-white">Modèles IA</h3>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mask-gradient-right">
          <TabButton label="Populaires" active={activeTab === 'popular'} onClick={() => setActiveTab('popular')} />
          <TabButton label="Texte" active={activeTab === 'text'} onClick={() => setActiveTab('text')} />
          <TabButton label="Images" active={activeTab === 'image'} onClick={() => setActiveTab('image')} />
        </div>

        <div className="space-y-3">
          {filteredModels.map((model) => (
            <div
              key={model.id}
              onClick={() => onSelectModel(model)}
              className="group bg-slate-900/60 backdrop-blur-md p-4 rounded-2xl border border-white/5 hover:border-indigo-500/30 flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-black/20"
            >
              <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-2xl border border-white/5 group-hover:bg-slate-800/80 transition-colors">
                {model.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-100">{model.name}</h4>
                  {model.premium && (
                    <span className="text-[10px] bg-amber-500/20 text-amber-200 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                      PRO
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-xs mt-1">{model.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type ChatMessage = { role: 'user' | 'model'; text: string }

function ChatInterface({ onBack, model }: { onBack: () => void; model: Model | null }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: `Bonjour ! Je suis ${model?.name || 'Gemini'}. Comment puis-je vous aider aujourd'hui ?`,
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isTyping) return

    const userText = input.trim()
    setMessages((prev) => [...prev, { role: 'user', text: userText }])
    setInput('')
    setIsTyping(true)

    try {
      const history = messages.slice(-10).map((m) => ({ role: m.role, text: m.text }))
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId: model?.modelId || 'gemini-2.5-flash-preview-09-2025',
          messages: [...history, { role: 'user', text: userText }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1000 },
        }),
      })

      const data = (await res.json()) as { text?: string; error?: string }
      const botResponse = data.text || data.error || 'Erreur de réponse API.'
      setMessages((prev) => [...prev, { role: 'model', text: botResponse }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: "Désolé, une erreur est survenue lors de la connexion à l'API." },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-slate-950">
      <div className="bg-slate-900/80 backdrop-blur-md p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-white/5">
        <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full" type="button">
          <ArrowLeft className="w-5 h-5 text-slate-300" />
        </button>
        <div>
          <h3 className="font-bold text-white text-sm">{model?.name || 'Chat'}</h3>
          <p className="text-[10px] text-green-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> En ligne
          </p>
        </div>
        <div className="ml-auto">
          <MoreHorizontal className="text-slate-500" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
                <Sparkles size={14} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-sm shadow-md shadow-indigo-900/20'
                  : 'bg-slate-800/80 text-slate-200 rounded-bl-sm border border-white/5'
              }`}
            >
              {msg.role === 'user' ? (
                msg.text
              ) : (
                <ReactMarkdown
                  components={{
                    // NOTE: `inline` exists at runtime, but TS types can differ across react-markdown versions.
                    // Typing as `any` keeps the build compatible on Vercel.
                    code({ inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '')
                      return !inline ? (
                        <CodeBlock
                          language={match?.[1]}
                          value={String(children).replace(/\n$/, '')}
                        />
                      ) : (
                        <code
                          className="bg-slate-950 px-1 rounded text-indigo-300 font-mono text-xs"
                          {...props}
                        >
                          {children}
                        </code>
                      )
                    },
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-slate-500" />
            </div>
            <div className="bg-slate-800/50 border border-white/5 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-900/90 backdrop-blur border-t border-white/5">
        <div className="flex items-end gap-2 bg-slate-950/50 p-1.5 rounded-[1.5rem] border border-slate-700 focus-within:border-indigo-500/50 transition-colors">
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-sm text-white px-4 py-3 placeholder:text-slate-500"
            placeholder="Posez une question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={`p-3 rounded-full transition-all ${
              input.trim()
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 active:scale-95'
                : 'bg-slate-800 text-slate-500'
            }`}
            type="button"
          >
            {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}

function ImageGenerator({ onBack }: { onBack: () => void }) {
  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [imageResult, setImageResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!prompt) return
    setGenerating(true)
    setError(null)
    setImageResult(null)

    try {
      const res = await fetch('/api/imagen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = (await res.json()) as { imageBase64?: string; error?: string }
      if (data.imageBase64) {
        setImageResult(`data:image/png;base64,${data.imageBase64}`)
      } else {
        throw new Error(data.error || 'Pas d\'image dans la réponse')
      }
    } catch {
      setError('Erreur de génération. Vérifie ta clé API / quota.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white">
      <div className="p-4 flex items-center gap-3 border-b border-white/5">
        <button onClick={onBack} type="button">
          <ArrowLeft className="w-6 h-6 text-slate-300" />
        </button>
        <h3 className="font-bold flex items-center gap-2">
          Imagen 3 <span className="text-[10px] bg-pink-500/20 text-pink-300 px-2 rounded-full">PRO</span>
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {imageResult ? (
          <div className="animate-in zoom-in duration-300">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/20 border border-white/10 group">
              <img src={imageResult} alt="Result" className="w-full" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => {
                    const link = document.createElement('a')
                    link.href = imageResult
                    link.download = `imagen-${Date.now()}.png`
                    link.click()
                  }}
                  className="bg-white text-black px-4 py-2 rounded-full font-bold flex gap-2 items-center transform scale-95 group-hover:scale-100 transition-transform"
                  type="button"
                >
                  <Download size={16} /> Sauvegarder
                </button>
              </div>
            </div>
            <button
              onClick={() => setImageResult(null)}
              className="w-full mt-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium border border-white/5 transition-colors"
              type="button"
            >
              Générer une autre
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            {error ? (
              <div className="text-center p-4">
                <p className="text-red-400 mb-2">Oups !</p>
                <p className="text-xs">{error}</p>
              </div>
            ) : (
              <>
                <ImageIcon className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-sm">Votre chef-d'œuvre apparaîtra ici</p>
              </>
            )}
          </div>
        )}

        <div className="mt-8">
          <label className="text-xs text-indigo-300 font-bold uppercase tracking-wider ml-1">Votre Vision</label>
          <textarea
            className="w-full bg-slate-900/80 border border-slate-700 rounded-2xl p-4 mt-3 text-white h-32 focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 outline-none transition-all placeholder:text-slate-600 resize-none"
            placeholder="Un chat cyberpunk mangeant des sushis dans l'espace, style néon..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            onClick={handleGenerate}
            disabled={generating || !prompt}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 py-4 rounded-xl font-bold mt-4 shadow-lg shadow-purple-900/30 hover:shadow-purple-900/50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-white"
            type="button"
          >
            {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {generating ? 'Création en cours...' : "Générer l'Image"}
          </button>
        </div>
      </div>
    </div>
  )
}

function Subscription() {
  return (
    <div className="p-4 pb-24 bg-slate-950 min-h-full h-full overflow-y-auto">
      <div className="text-center mt-6 mb-8">
        <h2 className="text-2xl font-bold text-white">APPLIX Pro</h2>
        <p className="text-slate-400 text-sm mt-1">Débloquez la puissance ultime</p>
      </div>

      <div className="space-y-4 max-w-md mx-auto">
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 relative overflow-hidden opacity-60">
          <h3 className="text-lg font-bold text-slate-200">Standard</h3>
          <div className="text-3xl font-bold my-2 text-white">
            0€<span className="text-sm font-normal text-slate-500">/mois</span>
          </div>
          <ul className="space-y-3 text-sm text-slate-400 mb-6 mt-4">
            <li className="flex gap-3 items-center">
              <Check className="w-4 h-4 text-slate-500" /> Gemini Flash
            </li>
            <li className="flex gap-3 items-center">
              <Check className="w-4 h-4 text-slate-500" /> Images limitées
            </li>
          </ul>
          <button className="w-full py-2 border border-slate-700 text-slate-400 rounded-xl font-medium text-sm" type="button">
            Plan actuel
          </button>
        </div>

        <div className="bg-slate-900/80 p-6 rounded-3xl shadow-2xl relative overflow-hidden border border-indigo-500/50">
          <div className="absolute top-0 right-0 bg-gradient-to-bl from-indigo-500 to-purple-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-bl-2xl">
            RECOMMANDÉ
          </div>
          <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-indigo-500/20 blur-3xl rounded-full" />

          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Ultimate <Sparkles size={16} className="text-amber-400 fill-amber-400" />
          </h3>
          <div className="text-4xl font-bold my-3 text-white">
            19.99€<span className="text-sm font-normal text-slate-400">/mois</span>
          </div>

          <ul className="space-y-3 text-sm text-slate-300 mb-8 mt-6 relative z-10">
            <li className="flex gap-3 items-center">
              <div className="bg-indigo-500/20 p-1 rounded-full">
                <Check className="w-3 h-3 text-indigo-400" />
              </div>
              Multi-model (Gemini/…)
            </li>
            <li className="flex gap-3 items-center">
              <div className="bg-indigo-500/20 p-1 rounded-full">
                <Check className="w-3 h-3 text-indigo-400" />
              </div>
              Images HD (Imagen)
            </li>
            <li className="flex gap-3 items-center">
              <div className="bg-indigo-500/20 p-1 rounded-full">
                <Check className="w-3 h-3 text-indigo-400" />
              </div>
              Génération illimitée
            </li>
          </ul>

          <button
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:to-purple-500 rounded-xl font-bold shadow-lg shadow-indigo-900/50 flex justify-center items-center gap-2 text-white relative z-10 transform active:scale-95 transition-all"
            type="button"
          >
            S&apos;abonner maintenant <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

type View = 'home' | 'chat' | 'image' | 'sub' | 'profile'

export default function AppShell() {
  const [currentView, setCurrentView] = useState<View>('home')
  const [selectedModel, setSelectedModel] = useState<Model | null>(MODELS[0] ?? null)

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <Dashboard
            onNavigate={setCurrentView}
            onSelectModel={(m) => {
              setSelectedModel(m)
              if (m.type === 'image') setCurrentView('image')
              else setCurrentView('chat')
            }}
          />
        )
      case 'chat':
        return <ChatInterface onBack={() => setCurrentView('home')} model={selectedModel} />
      case 'image':
        return <ImageGenerator onBack={() => setCurrentView('home')} />
      case 'sub':
        return <Subscription />
      case 'profile':
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 bg-slate-950">
            <User size={48} className="mb-4 opacity-20" />
            <p>Profil Utilisateur</p>
            <button
              onClick={() => setCurrentView('home')}
              className="mt-4 text-indigo-400 text-sm"
              type="button"
            >
              Retour
            </button>
          </div>
        )
      default:
        return <Dashboard onNavigate={setCurrentView} onSelectModel={() => {}} />
    }
  }

  return (
    <div className="h-screen bg-slate-950 font-sans text-slate-100 flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      <div className="w-full h-full max-w-md bg-slate-950 shadow-2xl relative flex flex-col overflow-hidden sm:rounded-[30px] sm:h-[90vh] sm:border sm:border-slate-800">
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative">{renderView()}</div>

        <div className="flex-none w-full bg-slate-900/90 backdrop-blur-lg border-t border-white/5 px-6 py-4 flex justify-between items-center z-50 pb-6 sm:pb-4">
          <NavIcon icon={<Home className="w-6 h-6" />} active={currentView === 'home'} onClick={() => setCurrentView('home')} />
          <NavIcon icon={<Search className="w-6 h-6" />} active={false} onClick={() => alert('Search bientôt')} />

          <button
            onClick={() => setCurrentView('sub')}
            className="w-14 h-14 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-full flex items-center justify-center -mt-12 shadow-lg shadow-indigo-500/40 border-[6px] border-slate-950 transform transition-transform active:scale-90 hover:scale-105 group"
            type="button"
          >
            <Zap className="w-6 h-6 text-white fill-white group-hover:animate-pulse" />
          </button>

          <NavIcon icon={<MessageSquare className="w-6 h-6" />} active={currentView === 'chat'} onClick={() => setCurrentView('chat')} />
          <NavIcon icon={<User className="w-6 h-6" />} active={currentView === 'profile'} onClick={() => setCurrentView('profile')} />
        </div>
      </div>
    </div>
  )
}
