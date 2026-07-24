import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { Send, Bot, User, Sparkles } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const SUGGESTIONS = [
  'What should I eat for better focus?',
  'How can I reduce afternoon fatigue?',
  'Best foods for stable energy?',
  'Recommend a brain-boosting breakfast',
]

const AI_RESPONSES: Record<string, string> = {
  'focus': 'For better focus, prioritize protein-rich foods and complex carbohydrates. Consider eggs, salmon, nuts, and leafy greens. Avoid simple sugars that cause energy spikes followed by crashes. Omega-3 fatty acids from fish are particularly beneficial for cognitive function.',
  'fatigue': 'To reduce afternoon fatigue: 1) Eat a balanced lunch with protein and complex carbs, 2) Avoid heavy carbohydrate meals, 3) Stay hydrated, 4) Consider small snacks like almonds or Greek yogurt between meals. Getting sufficient B-vitamins from whole grains also helps maintain energy.',
  'energy': 'For stable energy throughout the day: Eat regular meals with a balance of protein, healthy fats, and complex carbohydrates. Avoid sugary snacks. Try oatmeal with nuts for breakfast, grilled chicken with brown rice for lunch, and salmon with vegetables for dinner.',
  'breakfast': 'A brain-boosting breakfast: Try oatmeal topped with walnuts and blueberries, or eggs with avocado on whole grain toast. Both provide sustained energy and essential nutrients like choline and omega-3s that support cognitive performance.',
  'default': "I can help with diet and nutrition advice for better cognitive and metabolic health. Try asking about foods for focus, energy stability, or fatigue management. I'll provide personalized suggestions based on nutritional science.",
}

function getAIResponse(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('focus') || lower.includes('concentrat')) return AI_RESPONSES.focus
  if (lower.includes('fatigue') || lower.includes('tired')) return AI_RESPONSES.fatigue
  if (lower.includes('energy') || lower.includes('stamina')) return AI_RESPONSES.energy
  if (lower.includes('breakfast') || lower.includes('morning')) return AI_RESPONSES.breakfast
  return AI_RESPONSES.default
}

export default function ChatbotPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Hello! I'm your NeuroMet AI assistant. I can help with diet suggestions for better cognitive performance and metabolic health. What would you like to know?", timestamp: new Date() },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim()) return
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text, user_id: user?.id }),
      })
      if (res.ok) {
        const data = await res.json()
        const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: data.response, timestamp: new Date() }
        setMessages(prev => [...prev, aiMsg])
      } else {
        throw new Error('Edge function unavailable')
      }
    } catch {
      // Fallback to local AI responses
      await new Promise(r => setTimeout(r, 800))
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: getAIResponse(text), timestamp: new Date() }
      setMessages(prev => [...prev, aiMsg])
    }
    setIsTyping(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-surface-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">AI Diet Assistant</h1>
            <p className="text-surface-400 text-xs">Personalized nutrition guidance</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : '')}>
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', msg.role === 'user' ? 'bg-primary-600/10' : 'bg-accent-600/10')}>
              {msg.role === 'user' ? <User className="w-4 h-4 text-primary-400" /> : <Bot className="w-4 h-4 text-accent-400" />}
            </div>
            <div className={cn('max-w-[80%] rounded-2xl px-4 py-3 text-sm', msg.role === 'user' ? 'bg-primary-600/20 text-white border border-primary-500/20' : 'bg-surface-800/50 text-surface-200 border border-surface-700/50')}>
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-600/10 flex items-center justify-center">
              <Bot className="w-4 h-4 text-accent-400" />
            </div>
            <div className="bg-surface-800/50 rounded-2xl px-4 py-3 border border-surface-700/50">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div className="px-4 md:px-6 pb-2">
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => sendMessage(s)} className="px-3 py-1.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-xs text-surface-300 hover:border-primary-500/30 hover:text-primary-300 transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 md:p-6 border-t border-surface-700/50">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about diet, nutrition, or cognitive health..." className="flex-1 px-4 py-3 bg-surface-700/50 border border-surface-600/50 rounded-xl text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
          <button type="submit" disabled={!input.trim() || isTyping} className="px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary-600/25">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}
