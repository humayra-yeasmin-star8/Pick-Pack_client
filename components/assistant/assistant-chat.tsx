"use client"

import Link from "next/link"
import * as React from "react"
import { BotIcon, RotateCcwIcon, SendIcon } from "lucide-react"

import { SuggestedProduct } from "@/components/assistant/suggested-product"
import { Skeleton, Spinner } from "@/components/common/skeletons"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"
import { useAuth } from "@/components/providers/auth-provider"
import { customerApi } from "@/lib/customer/api"
import type { AssistantReply } from "@/lib/customer/types"
import { cn } from "@/lib/utils"

const MAX_LENGTH = 500

const IDEAS = [
  "Make a weekly shopping list for 4 people",
  "What can I cook for dinner tonight?",
  "What do I need for a healthy breakfast?",
  "How much rice do I need for 6 people?",
]

type Message = {
  role: "user" | "assistant"
  text: string
  products?: AssistantReply["products"]
}

/**
 * Keeps the conversation while the customer looks at a product and comes back.
 * It is never stored, so a page refresh starts again.
 */
let saved: { userId: string; messages: Message[] } | null = null

export function AssistantChat() {
  const { user, isPending } = useAuth()

  if (isPending) {
    return (
      <div role="status" aria-label="Loading the assistant" className="mt-6">
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    )
  }
  if (user?.role !== "customer") {
    return (
      <div className="mt-6 rounded-3xl border border-brand-border bg-white px-6 py-14 text-center shadow-sm">
        <AssistantMark className="mx-auto size-14" />
        <h2 className="mt-4 text-lg font-extrabold text-brand-ink">
          {user
            ? "The assistant is for customer accounts"
            : "Log in to start chatting"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {user
            ? "Log in with a customer account to ask it for shopping help."
            : "It can suggest products, plan meals and write your shopping list."}
        </p>
        {user ? null : (
          <Link
            href="/login?next=/ai-assistant"
            className={`mt-5 ${PRIMARY_BUTTON}`}
          >
            Log in
          </Link>
        )}
      </div>
    )
  }
  return <Chat key={user.id} userId={user.id} />
}

function Chat({ userId }: { userId: string }) {
  const [messages, setMessages] = React.useState<Message[]>(() =>
    saved?.userId === userId ? saved.messages : []
  )
  const [input, setInput] = React.useState("")
  const [isSending, setIsSending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    saved = { userId, messages }
  }, [userId, messages])

  // Show the newest message from its start, so long answers read top to bottom.
  React.useEffect(() => {
    const list = listRef.current
    const newest = list?.lastElementChild as HTMLElement | null | undefined
    if (list && newest) list.scrollTop = newest.offsetTop - 16
  }, [messages, isSending, error])

  async function send(conversation: Message[]) {
    setMessages(conversation)
    setError(null)
    setIsSending(true)
    try {
      const answer = await customerApi.askAssistant(
        conversation.map(({ role, text }) => ({ role, text }))
      )
      setMessages([
        ...conversation,
        { role: "assistant", text: answer.reply, products: answer.products },
      ])
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The assistant could not answer. Please try again."
      )
    } finally {
      setIsSending(false)
      inputRef.current?.focus()
    }
  }

  function ask(question: string) {
    const text = question.trim()
    if (!text || isSending) return
    setInput("")
    void send([...messages, { role: "user", text }])
  }

  function startAgain() {
    setMessages([])
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <section
      aria-label="Chat with the assistant"
      className="mt-6 flex h-[min(75svh,44rem)] min-h-[26rem] flex-col overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-brand-border px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <AssistantMark className="size-9" />
          <h2 className="text-sm font-bold text-brand-ink">
            Pick&amp;Pack assistant
          </h2>
        </div>
        {messages.length > 0 ? (
          <button
            type="button"
            onClick={startAgain}
            disabled={isSending}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-border px-3 py-1.5 text-xs font-bold text-brand-ink transition-colors outline-none hover:bg-brand-green-soft focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            <RotateCcwIcon className="size-3.5" aria-hidden="true" />
            New chat
          </button>
        ) : null}
      </div>

      <div
        ref={listRef}
        role="log"
        aria-label="Conversation"
        className="relative flex-1 space-y-5 overflow-y-auto bg-brand-cream/30 px-4 py-5 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="mx-auto max-w-xl py-4 text-center">
            <p className="text-base font-bold text-brand-ink">
              What are you shopping for today?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Ask in English or Bangla, or start with one of these.
            </p>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => ask(idea)}
                  className="rounded-2xl border border-brand-border bg-white px-4 py-3 text-left text-sm font-semibold text-brand-ink transition-colors outline-none hover:border-brand-green/40 hover:bg-brand-green-soft focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}

        {isSending ? (
          <div
            role="status"
            className="flex w-fit items-center gap-2.5 rounded-2xl rounded-bl-md border border-brand-border bg-white px-4 py-3 text-sm text-muted-foreground"
          >
            <Spinner className="text-brand-green" />
            Looking through our products...
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span className="min-w-0 flex-1 basis-52">{error}</span>
            <button
              type="button"
              onClick={() => void send(messages)}
              className="rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          ask(input)
        }}
        className="border-t border-brand-border p-3 sm:p-4"
      >
        <div className="flex items-end gap-2">
          <label htmlFor="assistant-question" className="sr-only">
            Your question
          </label>
          <textarea
            id="assistant-question"
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              // Bangla keyboards use Enter to finish a word, so don't send then.
              const isTyping = event.nativeEvent.isComposing
              if (event.key === "Enter" && !event.shiftKey && !isTyping) {
                event.preventDefault()
                ask(input)
              }
            }}
            maxLength={MAX_LENGTH}
            rows={2}
            placeholder="Ask about groceries..."
            className="min-w-0 flex-1 resize-none rounded-2xl border border-brand-border bg-brand-cream/40 px-4 py-2.5 text-base text-brand-ink outline-none placeholder:text-muted-foreground focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50 sm:text-sm"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send question"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-green text-white transition-colors outline-none hover:bg-brand-green-dark focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            {isSending ? (
              <Spinner />
            ) : (
              <SendIcon className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Answers come from Google Gemini and can be wrong, so check the product
          page. Please don&apos;t type personal details.
        </p>
      </form>
    </section>
  )
}

function ChatMessage({ message }: { message: Message }) {
  const isCustomer = message.role === "user"
  return (
    <div className={cn("flex flex-col gap-3", isCustomer && "items-end")}>
      <p
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 break-words whitespace-pre-line",
          isCustomer
            ? "rounded-br-md bg-brand-green text-white"
            : "w-fit rounded-bl-md border border-brand-border bg-white text-brand-ink"
        )}
      >
        <span className="sr-only">{isCustomer ? "You: " : "Assistant: "}</span>
        {message.text}
      </p>
      {message.products && message.products.length > 0 ? (
        <ul
          aria-label="Suggested products"
          className="grid grid-cols-1 gap-2.5 md:grid-cols-2"
        >
          {message.products.map((product) => (
            <li key={product.id}>
              <SuggestedProduct product={product} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function AssistantMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green",
        className
      )}
    >
      <BotIcon className="size-1/2" />
    </span>
  )
}
