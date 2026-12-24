import type { Metadata } from "next"

import { AssistantChat } from "@/components/assistant/assistant-chat"
import { PageIntro, PublicPage } from "@/components/common/page-intro"

export const metadata: Metadata = {
  title: "AI Assistant",
  description:
    "Ask for meal ideas, shopping lists and product suggestions from our stores.",
}

export default function AiAssistantPage() {
  return (
    <PublicPage>
      <PageIntro
        eyebrow="Shopping help"
        title="AI Assistant"
        description="Ask about groceries, plan a meal or build a weekly shopping list. Suggestions come from what our stores sell today."
      />
      <AssistantChat />
    </PublicPage>
  )
}
