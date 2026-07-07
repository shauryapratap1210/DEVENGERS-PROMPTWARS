export type LifeEventId = 'marriage' | 'birth' | 'relocation' | 'retirement' | 'business_launch' | 'name_change'

export interface LifeEvent {
  id: LifeEventId
  title: string
  description: string
  icon: string
  popularProcedures: string[]
}

export interface DocumentRequirement {
  id: string
  name: string
  description: string
  isOptional: boolean
  issuingAuthority: string
  estimatedProcessingDays: number
}

export interface GovernmentProcedure {
  id: string
  title: string
  category: LifeEventId
  ministry: string
  portalUrl?: string
  difficulty: 'Easy' | 'Medium' | 'Complex'
  description: string
  requiredDocuments: DocumentRequirement[]
}

export interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  content: string
  timestamp: string
  suggestedActions?: {
    label: string
    actionId: string
    payload?: any
  }[]
  attachedProcedures?: GovernmentProcedure[]
}

export interface ChatSession {
  id: string
  title: string
  createdAt: string
  messages: ChatMessage[]
}
