import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bot, Send, User } from 'lucide-react'
import { PageTitle } from '@/components/layout/AppLayout'
import { SimulatedBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { controlClass } from '@/components/ui/controlClass'
import { useNow } from '@/hooks/useNow'
import { useCurrentEmployee, useOperationsData } from '@/services/operations'
import { SUGGESTED_PROMPTS, answerQuestion, type AssistantAnswer } from './assistantEngine'

interface Message {
  id: number
  role: 'user' | 'assistant'
  text: string
  answer?: AssistantAnswer
}

let seq = 0

export function AiAssistantPage() {
  const data = useOperationsData()
  const now = useNow()
  const employee = useCurrentEmployee()
  const [params, setParams] = useSearchParams()
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const endRef = useRef<HTMLDivElement>(null)

  const ask = (q: string) => {
    const question = q.trim()
    if (!question) return
    const answer = answerQuestion(question, data, now)
    setMessages((m) => [...m, { id: ++seq, role: 'user', text: question }, { id: ++seq, role: 'assistant', text: answer.text, answer }])
    setInput('')
  }

  // Deep link: /ai?q=briefing (used by the command palette).
  // A ref guards against StrictMode's double effect run asking twice.
  const initial = params.get('q')
  const handled = useRef<string | null>(null)
  useEffect(() => {
    if (!initial || handled.current === initial) return
    handled.current = initial
    ask(initial === 'briefing' ? 'Give me a shift briefing' : initial)
    setParams({}, { replace: true })
  })

  // Braces matter: scrollIntoView can return a Promise in modern browsers, and an
  // effect must return either nothing or a cleanup function.
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' })
  }, [messages])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <>
      <PageTitle
        title="Operations assistant"
        description="Ask about roadside calls, rail reefers, shop workload or a specific unit."
        actions={<SimulatedBadge label="Simulated · rule-based, no LLM" />}
      />
      <Card className="flex min-h-[60vh] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
          {messages.length === 0 && (
            <div className="flex flex-col items-center gap-4 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-app-ai/15">
                <Bot className="size-6 text-app-ai" aria-hidden />
              </span>
              <div>
                <p className="font-medium">Hi {employee.name.split(' ')[0]}, what do you need to know?</p>
                <p className="text-sm text-ink-muted">Answers are computed live from the same data the dashboard uses, with links to act on them.</p>
              </div>
              <div className="flex max-w-2xl flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button key={p} type="button" onClick={() => ask(p)} className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-ink-muted hover:border-app-ai/60 hover:text-ink">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex gap-3'}>
              {m.role === 'assistant' && (
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-app-ai/15">
                  <Bot className="size-4 text-app-ai" aria-hidden />
                </span>
              )}
              <div className={m.role === 'user' ? 'flex max-w-[85%] items-start gap-2 rounded-xl bg-surface-3 px-4 py-2.5 text-sm' : 'max-w-[90%] rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm'}>
                {m.role === 'user' && <User className="mt-0.5 size-4 shrink-0 text-ink-faint" aria-hidden />}
                <div>
                  <p>{m.text}</p>
                  {m.answer && m.answer.lines.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {m.answer.lines.map((l, i) => (
                        <li key={i} className="flex gap-2">
                          <span aria-hidden className="text-ink-faint">•</span>
                          {l.href ? (
                            <Link to={l.href} className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-app-ai">
                              {l.text}
                            </Link>
                          ) : m.answer?.intent === 'help' ? (
                            <button type="button" className="text-left text-ink-muted hover:text-ink" onClick={() => ask(l.text)}>
                              {l.text}
                            </button>
                          ) : (
                            <span>{l.text}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <form onSubmit={onSubmit} className="flex gap-2 border-t border-line p-3">
          <label htmlFor="ai-input" className="sr-only">
            Ask Apex AI
          </label>
          <input id="ai-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. Which roadside calls are at risk of missing SLA?" className={controlClass} autoComplete="off" />
          <Button type="submit" variant="primary" disabled={!input.trim()} icon={<Send className="size-4" aria-hidden />}>
            Ask
          </Button>
        </form>
      </Card>
    </>
  )
}
