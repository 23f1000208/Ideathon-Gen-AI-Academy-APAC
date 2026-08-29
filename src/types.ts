export type MessageRole = 'user' | 'model' | 'system';

export interface JournalMessage {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: number;
}

export type ConversationMode = 'reflection' | 'brainstorm' | 'planning' | 'idea_development';

export interface JournalConversation {
  id: string;
  userId: string;
  title: string;
  mode: ConversationMode;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  hasSummary: boolean;
  tags?: string[];
}

export interface JournalSummary {
  id: string;
  userId: string;
  conversationId: string;
  conversationTitle: string;
  createdAt: number;
  keyIdeas: string[];
  reflections: string[];
  decisions: string[];
  actionItems: string[];
  unresolvedQuestions: string[];
  usefulInsights: string[];
  narrativeOverview: string;
  detectedCommitments?: ActionCommitment[];
}

export type CommitmentStatus = 'Identified' | 'Planned' | 'In Progress' | 'Completed';
export type CommitmentPriority = 'low' | 'medium' | 'high';

export interface ActionCommitment {
  id: string;
  userId: string;
  conversationId?: string;
  summaryId?: string;
  title: string;
  description?: string;
  status: CommitmentStatus;
  priority: CommitmentPriority;
  targetDate?: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  originQuote?: string;
}

export interface UserJournalSettings {
  journalName?: string;
  preferredTone: 'empathetic' | 'analytical' | 'socratic' | 'practical';
  autoSummarizeThreshold: number; // e.g. 4 messages
  theme: 'system' | 'light' | 'dark' | 'sepia';
  privacyBlurOnIdle: boolean;
}

export interface SecurityAuditLog {
  id: string;
  userId: string;
  action: 'SIGN_IN' | 'SIGN_OUT' | 'CONVERSATION_CREATE' | 'CONVERSATION_DELETE' | 'SUMMARY_GENERATE' | 'COMMITMENT_UPDATE' | 'DATA_EXPORT';
  timestamp: number;
  ipMasked?: string;
  userAgent?: string;
  status: 'SUCCESS' | 'DENIED' | 'FAILED';
}

export interface ThreatModelEntry {
  threat: string;
  attackVector: string;
  impact: string;
  mitigation: string;
  verificationMethod: string;
}
