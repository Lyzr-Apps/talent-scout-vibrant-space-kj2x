'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  FiHome,
  FiBriefcase,
  FiUsers,
  FiCalendar,
  FiMail,
  FiSettings,
  FiSearch,
  FiPlus,
  FiChevronRight,
  FiMapPin,
  FiClock,
  FiStar,
  FiCheck,
  FiX,
  FiSend,
  FiDollarSign,
  FiTrendingUp,
  FiBarChart2,
  FiUser,
  FiFileText,
  FiTarget,
  FiAward,
  FiAlertCircle,
  FiLoader,
  FiMenu,
  FiChevronLeft,
  FiExternalLink,
  FiRefreshCw,
} from 'react-icons/fi'

// ===== TYPES =====

interface CandidateShortlist {
  name: string
  current_role: string
  company: string
  overall_score: number
  skills_score: number
  experience_score: number
  cultural_fit_score: number
  matched_skills: string[]
  missing_skills: string[]
  experience_years: number
  location: string
  source: string
  recommendation: string
  reasoning: string
  is_recommended: boolean
}

interface EvaluationResult {
  candidate_name: string
  role: string
  screening_questions: { question: string; category: string; evaluation_criteria: string }[]
  overall_score: number
  strengths: string[]
  concerns: string[]
  recommendation: string
  recommendation_reasoning: string
  follow_up_areas: string[]
}

interface ScheduledInterview {
  candidate_name: string
  interviewer: string
  date: string
  time: string
  duration: string
  location: string
  status: string
}

interface SchedulerResult {
  scheduled_interviews: ScheduledInterview[]
  scheduling_summary: string
  conflicts_found: boolean
  alternative_slots: string[]
}

interface AnalysisResult {
  candidate_name: string
  interview_date: string
  technical_score: number
  problem_solving_score: number
  communication_score: number
  leadership_score: number
  cultural_fit_score: number
  overall_score: number
  positive_indicators: string[]
  negative_indicators: string[]
  notable_responses: string[]
  recommendation: string
  recommendation_reasoning: string
  reference_check_areas: string[]
}

interface NegotiationResult {
  candidate_name: string
  role: string
  market_analysis: string
  recommended_base_salary: number
  recommended_bonus: string
  recommended_equity: string
  signing_bonus: string
  benefits_highlights: string[]
  total_compensation: string
  competitiveness_score: number
  negotiation_talking_points: string[]
  counter_offer_strategies: string[]
  budget_fit_analysis: string
}

interface OfferResult {
  email_subject: string
  email_body: string
  recipient_email: string
  candidate_name: string
  role: string
  send_status: string
  key_details_included: string[]
}

interface Requisition {
  id: string
  title: string
  department: string
  description: string
  skills: string[]
  experienceMin: number
  experienceMax: number
  salaryMin: number
  salaryMax: number
  location: string
  employmentType: string
  status: 'Open' | 'Closed' | 'Draft'
  createdAt: string
  candidateCount: number
}

type ActiveTab = 'dashboard' | 'requisitions' | 'pipeline' | 'interviews' | 'offers' | 'settings'

// ===== CONSTANTS =====

const AGENT_IDS = {
  COORDINATOR: '69a0ae4a50d509e81848985b',
  EVALUATION: '69a0ae88315bb364c6d6466e',
  SCHEDULER: '69a0aea76aee9df3d79b26b5',
  ANALYSIS: '69a0ae8951a1c82d31ae40ba',
  NEGOTIATION: '69a0ae89315bb364c6d64672',
  OFFER: '69a0aea850d509e818489865',
}

const THEME_STYLES: React.CSSProperties = {
  ['--background' as string]: '160 35% 96%',
  ['--foreground' as string]: '160 35% 8%',
  ['--card' as string]: '160 30% 99%',
  ['--card-foreground' as string]: '160 35% 8%',
  ['--primary' as string]: '160 85% 35%',
  ['--primary-foreground' as string]: '0 0% 100%',
  ['--secondary' as string]: '160 30% 93%',
  ['--secondary-foreground' as string]: '160 35% 12%',
  ['--accent' as string]: '45 95% 50%',
  ['--accent-foreground' as string]: '160 35% 8%',
  ['--destructive' as string]: '0 84% 60%',
  ['--muted' as string]: '160 25% 90%',
  ['--muted-foreground' as string]: '160 25% 40%',
  ['--border' as string]: '160 28% 88%',
  ['--input' as string]: '160 25% 85%',
  ['--ring' as string]: '160 85% 35%',
  ['--radius' as string]: '0.875rem',
  background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)',
}

const AGENTS_INFO = [
  { id: AGENT_IDS.COORDINATOR, name: 'Sourcing & Matching Coordinator', purpose: 'Sources and ranks candidates' },
  { id: AGENT_IDS.EVALUATION, name: 'Candidate Evaluation Agent', purpose: 'Screening assessments' },
  { id: AGENT_IDS.SCHEDULER, name: 'Interview Scheduler Agent', purpose: 'Calendar scheduling' },
  { id: AGENT_IDS.ANALYSIS, name: 'Interview Analysis Agent', purpose: 'Interview evaluation' },
  { id: AGENT_IDS.NEGOTIATION, name: 'Compensation Negotiation Agent', purpose: 'Salary negotiation' },
  { id: AGENT_IDS.OFFER, name: 'Offer Communication Agent', purpose: 'Offer email drafting' },
]

// ===== SAMPLE DATA =====

const SAMPLE_CANDIDATES: CandidateShortlist[] = [
  {
    name: 'Sarah Chen',
    current_role: 'Senior Software Engineer',
    company: 'Google',
    overall_score: 92,
    skills_score: 95,
    experience_score: 88,
    cultural_fit_score: 90,
    matched_skills: ['React', 'TypeScript', 'Node.js', 'System Design', 'AWS'],
    missing_skills: ['Kubernetes'],
    experience_years: 7,
    location: 'San Francisco, CA',
    source: 'LinkedIn',
    recommendation: 'Strong Hire',
    reasoning: 'Exceptional technical breadth with proven leadership at scale. Culture fit indicators are excellent based on open-source contributions and mentoring history.',
    is_recommended: true,
  },
  {
    name: 'Marcus Johnson',
    current_role: 'Tech Lead',
    company: 'Stripe',
    overall_score: 88,
    skills_score: 90,
    experience_score: 85,
    cultural_fit_score: 88,
    matched_skills: ['Python', 'React', 'PostgreSQL', 'Microservices'],
    missing_skills: ['TypeScript', 'AWS'],
    experience_years: 6,
    location: 'New York, NY',
    source: 'Referral',
    recommendation: 'Hire',
    reasoning: 'Strong technical leader with experience building payment systems. Transferable domain expertise would be valuable for our fintech product line.',
    is_recommended: true,
  },
  {
    name: 'Priya Patel',
    current_role: 'Full Stack Developer',
    company: 'Shopify',
    overall_score: 82,
    skills_score: 85,
    experience_score: 78,
    cultural_fit_score: 84,
    matched_skills: ['React', 'Node.js', 'GraphQL'],
    missing_skills: ['System Design', 'AWS', 'TypeScript'],
    experience_years: 4,
    location: 'Toronto, Canada',
    source: 'Indeed',
    recommendation: 'Maybe',
    reasoning: 'Solid fundamentals but needs more senior-level system design experience. Could grow into the role with proper mentoring and ramp-up time.',
    is_recommended: false,
  },
  {
    name: 'David Kim',
    current_role: 'Backend Engineer',
    company: 'Meta',
    overall_score: 79,
    skills_score: 82,
    experience_score: 75,
    cultural_fit_score: 80,
    matched_skills: ['Python', 'Distributed Systems', 'PostgreSQL'],
    missing_skills: ['React', 'TypeScript', 'Node.js'],
    experience_years: 5,
    location: 'Seattle, WA',
    source: 'GitHub',
    recommendation: 'Maybe',
    reasoning: 'Strong backend skills but limited frontend experience. Would need significant ramp-up on React ecosystem.',
    is_recommended: false,
  },
  {
    name: 'Emily Rodriguez',
    current_role: 'Software Engineer II',
    company: 'Amazon',
    overall_score: 75,
    skills_score: 78,
    experience_score: 72,
    cultural_fit_score: 76,
    matched_skills: ['AWS', 'TypeScript', 'Node.js'],
    missing_skills: ['React', 'System Design', 'GraphQL'],
    experience_years: 3,
    location: 'Austin, TX',
    source: 'LinkedIn',
    recommendation: 'Maybe',
    reasoning: 'Good cloud expertise from AWS background. Needs more frontend and design skills development for this senior role.',
    is_recommended: false,
  },
]

const SAMPLE_REQUISITIONS: Requisition[] = [
  {
    id: 'req-001',
    title: 'Senior Full Stack Engineer',
    department: 'Engineering',
    description: 'Build scalable web applications using React and Node.js with a focus on performance and user experience.',
    skills: ['React', 'TypeScript', 'Node.js', 'AWS', 'System Design'],
    experienceMin: 5,
    experienceMax: 10,
    salaryMin: 150000,
    salaryMax: 220000,
    location: 'San Francisco, CA',
    employmentType: 'Full-time',
    status: 'Open',
    createdAt: '2025-02-20',
    candidateCount: 5,
  },
  {
    id: 'req-002',
    title: 'Product Manager',
    department: 'Product',
    description: 'Lead product strategy for our B2B SaaS platform serving enterprise customers.',
    skills: ['Product Strategy', 'Agile', 'Data Analysis', 'User Research'],
    experienceMin: 3,
    experienceMax: 7,
    salaryMin: 130000,
    salaryMax: 180000,
    location: 'Remote',
    employmentType: 'Full-time',
    status: 'Open',
    createdAt: '2025-02-18',
    candidateCount: 2,
  },
]

// ===== HELPER COMPONENTS =====

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function ScoreCircle({ score, size = 48 }: { score: number; size?: number }) {
  const color = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-500' : 'text-red-500'
  const borderColor = score >= 80 ? 'border-emerald-400' : score >= 60 ? 'border-amber-400' : 'border-red-400'
  const bgColor = score >= 80 ? 'bg-emerald-50' : score >= 60 ? 'bg-amber-50' : 'bg-red-50'
  return (
    <div
      className={`relative flex items-center justify-center rounded-full border-2 ${borderColor} ${bgColor}`}
      style={{ width: size, height: size }}
    >
      <span className={`text-sm font-bold ${color}`}>{score}</span>
    </div>
  )
}

function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] p-6 shadow-md ${className}`}>
      {children}
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const colors: Record<string, string> = {
    'Sourced': 'bg-blue-100 text-blue-700',
    'Screening': 'bg-purple-100 text-purple-700',
    'Interviewing': 'bg-amber-100 text-amber-700',
    'Offer': 'bg-emerald-100 text-emerald-700',
    'Hired': 'bg-green-100 text-green-700',
    'Rejected': 'bg-red-100 text-red-700',
    'Open': 'bg-emerald-100 text-emerald-700',
    'Closed': 'bg-gray-100 text-gray-600',
    'Draft': 'bg-yellow-100 text-yellow-700',
    'Confirmed': 'bg-emerald-100 text-emerald-700',
    'Pending': 'bg-amber-100 text-amber-700',
    'Cancelled': 'bg-red-100 text-red-700',
    'Sent': 'bg-emerald-100 text-emerald-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

function RecommendationBadge({ rec }: { rec: string }) {
  const lower = (rec ?? '').toLowerCase()
  let cls = 'bg-gray-100 text-gray-700'
  if (lower.includes('strong hire')) cls = 'bg-emerald-100 text-emerald-800'
  else if (lower.includes('hire')) cls = 'bg-green-100 text-green-700'
  else if (lower.includes('maybe')) cls = 'bg-amber-100 text-amber-700'
  else if (lower.includes('no hire') || lower.includes('reject')) cls = 'bg-red-100 text-red-700'
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {rec}
    </span>
  )
}

function ScoreBar({ label, score, max = 100 }: { label: string; score: number; max?: number }) {
  const pct = Math.min(((typeof score === 'number' ? score : 0) / max) * 100, 100)
  const color = pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="text-xs font-bold">{score}/{max}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function InlineError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-[0.875rem] bg-red-50 border border-red-200 text-red-700">
      <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
      <span className="text-sm flex-1">{message}</span>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="text-red-700 border-red-300 hover:bg-red-100">
          <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
        </Button>
      )}
    </div>
  )
}

function EmptyState({ icon: Icon, title, description, action }: { icon: React.ElementType; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-4">{description}</p>
      {action}
    </div>
  )
}

function LoadingStage({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 p-6 rounded-[0.875rem] bg-white/50 border border-white/20">
      <FiLoader className="w-5 h-5 animate-spin text-emerald-600" />
      <span className="text-sm text-muted-foreground">{text}</span>
    </div>
  )
}

// ===== ERROR BOUNDARY =====

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===== MAIN PAGE =====

export default function Page() {
  // ===== STATE =====
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Loading states
  const [loadingStates, setLoadingStates] = useState({
    sourcing: false,
    evaluation: false,
    scheduler: false,
    analysis: false,
    negotiation: false,
    offer: false,
  })

  // Error states
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Agent results
  const [sourcingResult, setSourcingResult] = useState<{
    ranked_shortlist: CandidateShortlist[]
    sourcing_summary: string
    matching_summary: string
    total_sourced: number
    total_recommended: number
  } | null>(null)
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null)
  const [schedulerResult, setSchedulerResult] = useState<SchedulerResult | null>(null)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [negotiationResult, setNegotiationResult] = useState<NegotiationResult | null>(null)
  const [offerResult, setOfferResult] = useState<OfferResult | null>(null)

  // Candidates
  const [candidates, setCandidates] = useState<CandidateShortlist[]>([])
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateShortlist | null>(null)

  // Requisitions
  const [requisitions, setRequisitions] = useState<Requisition[]>([])
  const [showReqForm, setShowReqForm] = useState(false)
  const [reqForm, setReqForm] = useState({
    title: '', department: '', description: '', skills: '', experienceMin: '', experienceMax: '',
    salaryMin: '', salaryMax: '', location: '', employmentType: 'Full-time',
  })

  // Evaluation form
  const [evalForm, setEvalForm] = useState({ candidateName: '', role: '', jobDescription: '' })

  // Scheduler form
  const [schedForm, setSchedForm] = useState({
    candidateName: '', candidateEmail: '', interviewerEmails: '',
    startDate: '', endDate: '', duration: '60', interviewType: 'Technical',
  })

  // Analysis form
  const [analysisForm, setAnalysisForm] = useState({ candidateName: '', interviewDate: '', transcript: '' })

  // Negotiation form
  const [negForm, setNegForm] = useState({
    candidateName: '', role: '', location: '',
    budgetMin: '', budgetMax: '', expectedSalary: '', yearsExp: '',
  })

  // Offer form
  const [offerForm, setOfferForm] = useState({
    recipientEmail: '', candidateName: '', role: '',
    baseSalary: '', bonus: '', equity: '', startDate: '', hiringManager: '',
  })

  // Sourcing form
  const [sourcingForm, setSourcingForm] = useState({
    title: '', department: '', description: '', skills: '',
    experienceMin: '', experienceMax: '', salaryMin: '', salaryMax: '',
    location: '', employmentType: 'Full-time',
  })
  const [showSourcingPanel, setShowSourcingPanel] = useState(false)

  // Computed data
  const displayCandidates = sampleDataOn && candidates.length === 0 ? SAMPLE_CANDIDATES : candidates
  const displayRequisitions = sampleDataOn && requisitions.length === 0 ? SAMPLE_REQUISITIONS : requisitions

  // ===== AGENT CALL HANDLERS =====

  const clearError = (key: string) => {
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n })
  }

  const handleSourcing = useCallback(async (form: typeof sourcingForm) => {
    setLoadingStates(prev => ({ ...prev, sourcing: true }))
    setActiveAgentId(AGENT_IDS.COORDINATOR)
    setErrors(prev => { const n = { ...prev }; delete n['sourcing']; return n })
    try {
      const message = `Please source and match candidates for the following job description:\n\nJob Title: ${form.title}\nDepartment: ${form.department}\nDescription: ${form.description}\nRequired Skills: ${form.skills}\nExperience: ${form.experienceMin}-${form.experienceMax} years\nSalary Range: $${form.salaryMin}-$${form.salaryMax}\nLocation: ${form.location}\nEmployment Type: ${form.employmentType}`
      const result = await callAIAgent(message, AGENT_IDS.COORDINATOR)
      if (result.success) {
        const data = result.response?.result
        const shortlist = Array.isArray(data?.ranked_shortlist) ? data.ranked_shortlist : []
        setSourcingResult({
          ranked_shortlist: shortlist,
          sourcing_summary: data?.sourcing_summary ?? '',
          matching_summary: data?.matching_summary ?? '',
          total_sourced: typeof data?.total_sourced === 'number' ? data.total_sourced : 0,
          total_recommended: typeof data?.total_recommended === 'number' ? data.total_recommended : 0,
        })
        setCandidates(shortlist)
        if (shortlist.length > 0) setActiveTab('pipeline')
      } else {
        setErrors(prev => ({ ...prev, sourcing: result.error ?? 'Sourcing failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, sourcing: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, sourcing: false }))
      setActiveAgentId(null)
    }
  }, [])

  const handleEvaluation = useCallback(async () => {
    if (!evalForm.candidateName || !evalForm.role) return
    setLoadingStates(prev => ({ ...prev, evaluation: true }))
    setActiveAgentId(AGENT_IDS.EVALUATION)
    setErrors(prev => { const n = { ...prev }; delete n['evaluation']; return n })
    try {
      const message = `Please conduct a screening assessment for the following candidate:\n\nCandidate Name: ${evalForm.candidateName}\nRole: ${evalForm.role}\nJob Description: ${evalForm.jobDescription}\n\nPlease generate screening questions and evaluate suitability.`
      const result = await callAIAgent(message, AGENT_IDS.EVALUATION)
      if (result.success) {
        const data = result.response?.result
        setEvaluationResult({
          candidate_name: data?.candidate_name ?? '',
          role: data?.role ?? '',
          screening_questions: Array.isArray(data?.screening_questions) ? data.screening_questions : [],
          overall_score: typeof data?.overall_score === 'number' ? data.overall_score : 0,
          strengths: Array.isArray(data?.strengths) ? data.strengths : [],
          concerns: Array.isArray(data?.concerns) ? data.concerns : [],
          recommendation: data?.recommendation ?? '',
          recommendation_reasoning: data?.recommendation_reasoning ?? '',
          follow_up_areas: Array.isArray(data?.follow_up_areas) ? data.follow_up_areas : [],
        })
      } else {
        setErrors(prev => ({ ...prev, evaluation: result.error ?? 'Evaluation failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, evaluation: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, evaluation: false }))
      setActiveAgentId(null)
    }
  }, [evalForm])

  const handleScheduler = useCallback(async () => {
    if (!schedForm.candidateName || !schedForm.candidateEmail || !schedForm.interviewerEmails) return
    setLoadingStates(prev => ({ ...prev, scheduler: true }))
    setActiveAgentId(AGENT_IDS.SCHEDULER)
    setErrors(prev => { const n = { ...prev }; delete n['scheduler']; return n })
    try {
      const message = `Please schedule interviews with the following details:\n\nCandidate Name: ${schedForm.candidateName}\nCandidate Email: ${schedForm.candidateEmail}\nInterviewer Email(s): ${schedForm.interviewerEmails}\nPreferred Date Range: ${schedForm.startDate} to ${schedForm.endDate}\nDuration: ${schedForm.duration} minutes\nInterview Type: ${schedForm.interviewType}`
      const result = await callAIAgent(message, AGENT_IDS.SCHEDULER)
      if (result.success) {
        const data = result.response?.result
        setSchedulerResult({
          scheduled_interviews: Array.isArray(data?.scheduled_interviews) ? data.scheduled_interviews : [],
          scheduling_summary: data?.scheduling_summary ?? '',
          conflicts_found: data?.conflicts_found ?? false,
          alternative_slots: Array.isArray(data?.alternative_slots) ? data.alternative_slots : [],
        })
      } else {
        setErrors(prev => ({ ...prev, scheduler: result.error ?? 'Scheduling failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, scheduler: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, scheduler: false }))
      setActiveAgentId(null)
    }
  }, [schedForm])

  const handleAnalysis = useCallback(async () => {
    if (!analysisForm.candidateName || !analysisForm.transcript) return
    setLoadingStates(prev => ({ ...prev, analysis: true }))
    setActiveAgentId(AGENT_IDS.ANALYSIS)
    setErrors(prev => { const n = { ...prev }; delete n['analysis']; return n })
    try {
      const message = `Please analyze the following interview:\n\nCandidate Name: ${analysisForm.candidateName}\nInterview Date: ${analysisForm.interviewDate}\n\nInterview Notes/Transcript:\n${analysisForm.transcript}`
      const result = await callAIAgent(message, AGENT_IDS.ANALYSIS)
      if (result.success) {
        const data = result.response?.result
        setAnalysisResult({
          candidate_name: data?.candidate_name ?? '',
          interview_date: data?.interview_date ?? '',
          technical_score: typeof data?.technical_score === 'number' ? data.technical_score : 0,
          problem_solving_score: typeof data?.problem_solving_score === 'number' ? data.problem_solving_score : 0,
          communication_score: typeof data?.communication_score === 'number' ? data.communication_score : 0,
          leadership_score: typeof data?.leadership_score === 'number' ? data.leadership_score : 0,
          cultural_fit_score: typeof data?.cultural_fit_score === 'number' ? data.cultural_fit_score : 0,
          overall_score: typeof data?.overall_score === 'number' ? data.overall_score : 0,
          positive_indicators: Array.isArray(data?.positive_indicators) ? data.positive_indicators : [],
          negative_indicators: Array.isArray(data?.negative_indicators) ? data.negative_indicators : [],
          notable_responses: Array.isArray(data?.notable_responses) ? data.notable_responses : [],
          recommendation: data?.recommendation ?? '',
          recommendation_reasoning: data?.recommendation_reasoning ?? '',
          reference_check_areas: Array.isArray(data?.reference_check_areas) ? data.reference_check_areas : [],
        })
      } else {
        setErrors(prev => ({ ...prev, analysis: result.error ?? 'Analysis failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, analysis: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, analysis: false }))
      setActiveAgentId(null)
    }
  }, [analysisForm])

  const handleNegotiation = useCallback(async () => {
    if (!negForm.candidateName || !negForm.role) return
    setLoadingStates(prev => ({ ...prev, negotiation: true }))
    setActiveAgentId(AGENT_IDS.NEGOTIATION)
    setErrors(prev => { const n = { ...prev }; delete n['negotiation']; return n })
    try {
      const message = `Please analyze compensation and provide negotiation guidance:\n\nCandidate Name: ${negForm.candidateName}\nRole: ${negForm.role}\nLocation: ${negForm.location}\nBudget Range: $${negForm.budgetMin} - $${negForm.budgetMax}\nCandidate's Expected Salary: $${negForm.expectedSalary}\nYears of Experience: ${negForm.yearsExp}`
      const result = await callAIAgent(message, AGENT_IDS.NEGOTIATION)
      if (result.success) {
        const data = result.response?.result
        setNegotiationResult({
          candidate_name: data?.candidate_name ?? '',
          role: data?.role ?? '',
          market_analysis: data?.market_analysis ?? '',
          recommended_base_salary: typeof data?.recommended_base_salary === 'number' ? data.recommended_base_salary : 0,
          recommended_bonus: data?.recommended_bonus ?? '',
          recommended_equity: data?.recommended_equity ?? '',
          signing_bonus: data?.signing_bonus ?? '',
          benefits_highlights: Array.isArray(data?.benefits_highlights) ? data.benefits_highlights : [],
          total_compensation: data?.total_compensation ?? '',
          competitiveness_score: typeof data?.competitiveness_score === 'number' ? data.competitiveness_score : 0,
          negotiation_talking_points: Array.isArray(data?.negotiation_talking_points) ? data.negotiation_talking_points : [],
          counter_offer_strategies: Array.isArray(data?.counter_offer_strategies) ? data.counter_offer_strategies : [],
          budget_fit_analysis: data?.budget_fit_analysis ?? '',
        })
        setOfferForm(prev => ({
          ...prev,
          candidateName: data?.candidate_name ?? prev.candidateName,
          role: data?.role ?? prev.role,
          baseSalary: typeof data?.recommended_base_salary === 'number' ? String(data.recommended_base_salary) : prev.baseSalary,
          bonus: data?.recommended_bonus ?? prev.bonus,
          equity: data?.recommended_equity ?? prev.equity,
        }))
      } else {
        setErrors(prev => ({ ...prev, negotiation: result.error ?? 'Negotiation failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, negotiation: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, negotiation: false }))
      setActiveAgentId(null)
    }
  }, [negForm])

  const handleOffer = useCallback(async () => {
    if (!offerForm.recipientEmail || !offerForm.candidateName || !offerForm.role) return
    setLoadingStates(prev => ({ ...prev, offer: true }))
    setActiveAgentId(AGENT_IDS.OFFER)
    setErrors(prev => { const n = { ...prev }; delete n['offer']; return n })
    try {
      const message = `Please draft an offer email with the following details:\n\nRecipient Email: ${offerForm.recipientEmail}\nCandidate Name: ${offerForm.candidateName}\nRole: ${offerForm.role}\nBase Salary: $${offerForm.baseSalary}\nBonus: ${offerForm.bonus}\nEquity: ${offerForm.equity}\nStart Date: ${offerForm.startDate}\nHiring Manager: ${offerForm.hiringManager}\n\nPlease draft a professional offer email and send it via Gmail.`
      const result = await callAIAgent(message, AGENT_IDS.OFFER)
      if (result.success) {
        const data = result.response?.result
        setOfferResult({
          email_subject: data?.email_subject ?? '',
          email_body: data?.email_body ?? '',
          recipient_email: data?.recipient_email ?? '',
          candidate_name: data?.candidate_name ?? '',
          role: data?.role ?? '',
          send_status: data?.send_status ?? '',
          key_details_included: Array.isArray(data?.key_details_included) ? data.key_details_included : [],
        })
      } else {
        setErrors(prev => ({ ...prev, offer: result.error ?? 'Offer drafting failed' }))
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, offer: err instanceof Error ? err.message : 'Unknown error' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, offer: false }))
      setActiveAgentId(null)
    }
  }, [offerForm])

  // ===== REQUISITION SAVE =====

  const handleSaveRequisition = useCallback((andSource: boolean) => {
    const newReq: Requisition = {
      id: `req-${String(Date.now())}`,
      title: reqForm.title,
      department: reqForm.department,
      description: reqForm.description,
      skills: reqForm.skills.split(',').map(s => s.trim()).filter(Boolean),
      experienceMin: Number(reqForm.experienceMin) || 0,
      experienceMax: Number(reqForm.experienceMax) || 0,
      salaryMin: Number(reqForm.salaryMin) || 0,
      salaryMax: Number(reqForm.salaryMax) || 0,
      location: reqForm.location,
      employmentType: reqForm.employmentType,
      status: 'Open',
      createdAt: new Date().toISOString().split('T')[0] ?? '',
      candidateCount: 0,
    }
    setRequisitions(prev => [newReq, ...prev])
    setShowReqForm(false)
    if (andSource) {
      const formData = {
        title: reqForm.title,
        department: reqForm.department,
        description: reqForm.description,
        skills: reqForm.skills,
        experienceMin: reqForm.experienceMin,
        experienceMax: reqForm.experienceMax,
        salaryMin: reqForm.salaryMin,
        salaryMax: reqForm.salaryMax,
        location: reqForm.location,
        employmentType: reqForm.employmentType,
      }
      handleSourcing(formData)
    }
    setReqForm({ title: '', department: '', description: '', skills: '', experienceMin: '', experienceMax: '', salaryMin: '', salaryMax: '', location: '', employmentType: 'Full-time' })
  }, [reqForm, handleSourcing])

  // ===== SIDEBAR NAV =====

  const navItems: { key: ActiveTab; label: string; icon: React.ElementType }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: FiHome },
    { key: 'requisitions', label: 'Job Requisitions', icon: FiBriefcase },
    { key: 'pipeline', label: 'Candidate Pipeline', icon: FiUsers },
    { key: 'interviews', label: 'Interviews', icon: FiCalendar },
    { key: 'offers', label: 'Offers', icon: FiMail },
    { key: 'settings', label: 'Settings', icon: FiSettings },
  ]

  // ===== PIPELINE STAGE =====
  const getPipelineStage = (c: CandidateShortlist): string => {
    if (c.overall_score >= 85 && c.is_recommended) return 'Offer'
    if (c.overall_score >= 75) return 'Interviewing'
    if (c.overall_score >= 60) return 'Screening'
    return 'Sourced'
  }

  // ===== METRICS =====
  const metrics = {
    openRoles: displayRequisitions.filter(r => r.status === 'Open').length,
    activeCandidates: displayCandidates.length,
    interviewsThisWeek: schedulerResult ? (Array.isArray(schedulerResult.scheduled_interviews) ? schedulerResult.scheduled_interviews.length : 0) : (sampleDataOn ? 3 : 0),
    offersPending: offerResult ? 1 : (sampleDataOn ? 1 : 0),
  }

  // ===== RENDER: DASHBOARD =====
  function renderDashboard() {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Open Roles', value: metrics.openRoles, icon: FiBriefcase, color: 'text-emerald-600', bg: 'bg-emerald-100' },
            { label: 'Active Candidates', value: metrics.activeCandidates, icon: FiUsers, color: 'text-blue-600', bg: 'bg-blue-100' },
            { label: 'Interviews This Week', value: metrics.interviewsThisWeek, icon: FiCalendar, color: 'text-amber-600', bg: 'bg-amber-100' },
            { label: 'Offers Pending', value: metrics.offersPending, icon: FiMail, color: 'text-purple-600', bg: 'bg-purple-100' },
          ].map((m) => (
            <GlassCard key={m.label}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`w-6 h-6 ${m.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold tracking-tight">{m.value}</p>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold tracking-tight">Hiring Pipeline</h2>
            <Button onClick={() => setShowSourcingPanel(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <FiSearch className="w-4 h-4 mr-2" /> Source & Match Candidates
            </Button>
          </div>

          {displayCandidates.length === 0 && !loadingStates.sourcing ? (
            <EmptyState
              icon={FiUsers}
              title="No candidates sourced yet"
              description="Create a job requisition or use the Source & Match button to get started."
              action={
                <Button variant="outline" onClick={() => setActiveTab('requisitions')}>
                  <FiBriefcase className="w-4 h-4 mr-2" /> Create Requisition
                </Button>
              }
            />
          ) : loadingStates.sourcing ? (
            <LoadingStage text="Searching platforms and ranking candidates..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {['Sourced', 'Screening', 'Interviewing', 'Offer', 'Hired'].map(stage => {
                const stageCandidates = displayCandidates.filter(c => getPipelineStage(c) === stage)
                const headerColors: Record<string, string> = {
                  'Sourced': 'bg-blue-500', 'Screening': 'bg-purple-500', 'Interviewing': 'bg-amber-500',
                  'Offer': 'bg-emerald-500', 'Hired': 'bg-green-600',
                }
                return (
                  <div key={stage} className="min-h-[180px]">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`w-2.5 h-2.5 rounded-full ${headerColors[stage] ?? 'bg-gray-400'}`} />
                      <span className="text-sm font-semibold">{stage}</span>
                      <Badge variant="secondary" className="text-xs ml-auto">{stageCandidates.length}</Badge>
                    </div>
                    <div className="space-y-2">
                      {stageCandidates.map((c, idx) => (
                        <div
                          key={`${c.name}-${idx}`}
                          onClick={() => { setSelectedCandidate(c); setActiveTab('pipeline') }}
                          className="p-3 rounded-xl bg-white/60 border border-white/30 hover:shadow-md transition-all cursor-pointer hover:bg-white/80"
                        >
                          <div className="flex items-start justify-between mb-1.5">
                            <p className="text-sm font-medium truncate max-w-[110px]">{c.name}</p>
                            <ScoreCircle score={c.overall_score} size={30} />
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{c.current_role}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {Array.isArray(c.matched_skills) && c.matched_skills.slice(0, 2).map((s, si) => (
                              <Badge key={si} variant="secondary" className="text-[10px] px-1.5 py-0">{s}</Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </GlassCard>

        {sourcingResult && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiSearch className="w-4 h-4" /> Sourcing Summary</h3>
              <div className="text-sm text-muted-foreground">{renderMarkdown(sourcingResult.sourcing_summary)}</div>
              <div className="flex gap-4 mt-3">
                <div className="text-center">
                  <p className="text-xl font-bold text-emerald-600">{sourcingResult.total_sourced}</p>
                  <p className="text-xs text-muted-foreground">Total Sourced</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-emerald-600">{sourcingResult.total_recommended}</p>
                  <p className="text-xs text-muted-foreground">Recommended</p>
                </div>
              </div>
            </GlassCard>
            <GlassCard>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiTarget className="w-4 h-4" /> Matching Summary</h3>
              <div className="text-sm text-muted-foreground">{renderMarkdown(sourcingResult.matching_summary)}</div>
            </GlassCard>
          </div>
        )}

        {errors.sourcing && <InlineError message={errors.sourcing} onRetry={() => clearError('sourcing')} />}

        {showSourcingPanel && (
          <GlassCard className="border-emerald-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Source & Match Candidates</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowSourcingPanel(false)}><FiX className="w-4 h-4" /></Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <Label>Job Title *</Label>
                  <Input placeholder="e.g., Senior Software Engineer" value={sourcingForm.title} onChange={(e) => setSourcingForm(prev => ({ ...prev, title: e.target.value }))} />
                </div>
                <div>
                  <Label>Department</Label>
                  <Input placeholder="e.g., Engineering" value={sourcingForm.department} onChange={(e) => setSourcingForm(prev => ({ ...prev, department: e.target.value }))} />
                </div>
                <div>
                  <Label>Required Skills (comma-separated) *</Label>
                  <Input placeholder="React, TypeScript, Node.js" value={sourcingForm.skills} onChange={(e) => setSourcingForm(prev => ({ ...prev, skills: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Min Exp (yrs)</Label>
                    <Input type="number" placeholder="3" value={sourcingForm.experienceMin} onChange={(e) => setSourcingForm(prev => ({ ...prev, experienceMin: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Max Exp (yrs)</Label>
                    <Input type="number" placeholder="10" value={sourcingForm.experienceMax} onChange={(e) => setSourcingForm(prev => ({ ...prev, experienceMax: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <Label>Job Description *</Label>
                  <Textarea placeholder="Describe the role requirements..." rows={3} value={sourcingForm.description} onChange={(e) => setSourcingForm(prev => ({ ...prev, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Salary Min ($)</Label>
                    <Input type="number" placeholder="120000" value={sourcingForm.salaryMin} onChange={(e) => setSourcingForm(prev => ({ ...prev, salaryMin: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Salary Max ($)</Label>
                    <Input type="number" placeholder="200000" value={sourcingForm.salaryMax} onChange={(e) => setSourcingForm(prev => ({ ...prev, salaryMax: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <Label>Location</Label>
                  <Input placeholder="San Francisco, CA" value={sourcingForm.location} onChange={(e) => setSourcingForm(prev => ({ ...prev, location: e.target.value }))} />
                </div>
                <div>
                  <Label>Employment Type</Label>
                  <Select value={sourcingForm.employmentType} onValueChange={(v) => setSourcingForm(prev => ({ ...prev, employmentType: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button
                onClick={() => handleSourcing(sourcingForm)}
                disabled={loadingStates.sourcing || !sourcingForm.title || !sourcingForm.skills}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {loadingStates.sourcing ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Sourcing...</> : <><FiSearch className="w-4 h-4 mr-2" /> Source Candidates</>}
              </Button>
            </div>
          </GlassCard>
        )}
      </div>
    )
  }

  // ===== RENDER: REQUISITIONS =====
  function renderRequisitions() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Job Requisitions</h2>
            <p className="text-sm text-muted-foreground">Manage open positions and source candidates</p>
          </div>
          <Button onClick={() => setShowReqForm(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <FiPlus className="w-4 h-4 mr-2" /> Create New Requisition
          </Button>
        </div>

        {showReqForm && (
          <GlassCard className="border-emerald-200">
            <h3 className="text-base font-semibold mb-4">New Job Requisition</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <Label>Job Title *</Label>
                  <Input placeholder="e.g., Senior Software Engineer" value={reqForm.title} onChange={(e) => setReqForm(prev => ({ ...prev, title: e.target.value }))} />
                </div>
                <div>
                  <Label>Department *</Label>
                  <Input placeholder="e.g., Engineering" value={reqForm.department} onChange={(e) => setReqForm(prev => ({ ...prev, department: e.target.value }))} />
                </div>
                <div>
                  <Label>Required Skills (comma-separated) *</Label>
                  <Input placeholder="React, TypeScript, Node.js" value={reqForm.skills} onChange={(e) => setReqForm(prev => ({ ...prev, skills: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Min Exp (yrs)</Label>
                    <Input type="number" placeholder="3" value={reqForm.experienceMin} onChange={(e) => setReqForm(prev => ({ ...prev, experienceMin: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Max Exp (yrs)</Label>
                    <Input type="number" placeholder="10" value={reqForm.experienceMax} onChange={(e) => setReqForm(prev => ({ ...prev, experienceMax: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <Label>Job Description *</Label>
                  <Textarea placeholder="Describe the role and responsibilities..." rows={3} value={reqForm.description} onChange={(e) => setReqForm(prev => ({ ...prev, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Salary Min ($)</Label>
                    <Input type="number" placeholder="120000" value={reqForm.salaryMin} onChange={(e) => setReqForm(prev => ({ ...prev, salaryMin: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Salary Max ($)</Label>
                    <Input type="number" placeholder="200000" value={reqForm.salaryMax} onChange={(e) => setReqForm(prev => ({ ...prev, salaryMax: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <Label>Location</Label>
                  <Input placeholder="San Francisco, CA" value={reqForm.location} onChange={(e) => setReqForm(prev => ({ ...prev, location: e.target.value }))} />
                </div>
                <div>
                  <Label>Employment Type</Label>
                  <Select value={reqForm.employmentType} onValueChange={(v) => setReqForm(prev => ({ ...prev, employmentType: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowReqForm(false)}>Cancel</Button>
              <Button variant="outline" onClick={() => handleSaveRequisition(false)} disabled={!reqForm.title || !reqForm.department}>
                <FiFileText className="w-4 h-4 mr-2" /> Save Draft
              </Button>
              <Button onClick={() => handleSaveRequisition(true)} disabled={!reqForm.title || !reqForm.department || !reqForm.skills || loadingStates.sourcing} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {loadingStates.sourcing ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Sourcing...</> : <><FiSearch className="w-4 h-4 mr-2" /> Save & Source</>}
              </Button>
            </div>
          </GlassCard>
        )}

        {displayRequisitions.length === 0 ? (
          <EmptyState
            icon={FiBriefcase}
            title="No requisitions yet"
            description="Create your first job requisition to start sourcing candidates."
            action={<Button onClick={() => setShowReqForm(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white"><FiPlus className="w-4 h-4 mr-2" /> Create Requisition</Button>}
          />
        ) : (
          <div className="space-y-3">
            {displayRequisitions.map((req) => (
              <GlassCard key={req.id} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-base font-semibold truncate">{req.title}</h3>
                      <StatusPill status={req.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><FiBriefcase className="w-3 h-3" /> {req.department}</span>
                      <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {req.location}</span>
                      <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {req.createdAt}</span>
                      <span className="flex items-center gap-1"><FiUsers className="w-3 h-3" /> {req.candidateCount} candidates</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{req.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(req.skills) && req.skills.map((s, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="text-sm font-semibold">${(req.salaryMin / 1000).toFixed(0)}k - ${(req.salaryMax / 1000).toFixed(0)}k</p>
                    <p className="text-xs text-muted-foreground">{req.experienceMin}-{req.experienceMax} yrs</p>
                    <p className="text-xs text-muted-foreground">{req.employmentType}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {errors.sourcing && <InlineError message={errors.sourcing} onRetry={() => clearError('sourcing')} />}
      </div>
    )
  }

  // ===== RENDER: PIPELINE =====
  function renderPipeline() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Candidate Pipeline</h2>
            <p className="text-sm text-muted-foreground">{displayCandidates.length} candidates in pipeline</p>
          </div>
        </div>

        {displayCandidates.length === 0 ? (
          <EmptyState
            icon={FiUsers}
            title="No candidates in pipeline"
            description="Source candidates by creating a job requisition first."
            action={<Button onClick={() => setActiveTab('requisitions')} className="bg-emerald-600 hover:bg-emerald-700 text-white"><FiBriefcase className="w-4 h-4 mr-2" /> Create Requisition</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Candidate List */}
            <div className="lg:col-span-2">
              <ScrollArea className="h-[calc(100vh-220px)]">
                <div className="space-y-2 pr-2">
                  {[...displayCandidates].sort((a, b) => b.overall_score - a.overall_score).map((c, idx) => (
                    <div
                      key={`${c.name}-${idx}`}
                      onClick={() => { setSelectedCandidate(c); setEvalForm(prev => ({ ...prev, candidateName: c.name, role: c.current_role })) }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedCandidate?.name === c.name ? 'border-emerald-400 bg-emerald-50/60 shadow-md' : 'border-white/30 bg-white/60 hover:bg-white/80 hover:shadow-sm'}`}
                    >
                      <div className="flex items-start gap-3">
                        <ScoreCircle score={c.overall_score} size={44} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold truncate">{c.name}</p>
                            {c.is_recommended && <Badge className="bg-emerald-100 text-emerald-700 text-[10px] px-1.5 shrink-0">Recommended</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{c.current_role} at {c.company}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-0.5"><FiMapPin className="w-3 h-3" /> {c.location}</span>
                            <span>{c.experience_years}yr exp</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {Array.isArray(c.matched_skills) && c.matched_skills.slice(0, 3).map((s, si) => (
                              <Badge key={si} variant="secondary" className="text-[10px] px-1.5 py-0">{s}</Badge>
                            ))}
                            {Array.isArray(c.matched_skills) && c.matched_skills.length > 3 && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">+{c.matched_skills.length - 3}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Right: Detail */}
            <div className="lg:col-span-3">
              {selectedCandidate ? (
                <ScrollArea className="h-[calc(100vh-220px)]">
                  <div className="space-y-4 pr-2">
                    <GlassCard>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold">{selectedCandidate.name}</h3>
                            <RecommendationBadge rec={selectedCandidate.recommendation} />
                          </div>
                          <p className="text-sm text-muted-foreground">{selectedCandidate.current_role} at {selectedCandidate.company}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {selectedCandidate.location}</span>
                            <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {selectedCandidate.experience_years} years</span>
                            <span className="flex items-center gap-1"><FiExternalLink className="w-3 h-3" /> {selectedCandidate.source}</span>
                          </div>
                        </div>
                        <ScoreCircle score={selectedCandidate.overall_score} size={56} />
                      </div>
                    </GlassCard>

                    <GlassCard>
                      <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><FiBarChart2 className="w-4 h-4" /> Score Breakdown</h4>
                      <div className="space-y-3">
                        <ScoreBar label="Overall" score={selectedCandidate.overall_score} />
                        <ScoreBar label="Skills Match" score={selectedCandidate.skills_score} />
                        <ScoreBar label="Experience" score={selectedCandidate.experience_score} />
                        <ScoreBar label="Cultural Fit" score={selectedCandidate.cultural_fit_score} />
                      </div>
                    </GlassCard>

                    <GlassCard>
                      <h4 className="text-sm font-semibold mb-3">Skills Alignment</h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium text-emerald-700 mb-1.5 flex items-center gap-1"><FiCheck className="w-3 h-3" /> Matched Skills</p>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.isArray(selectedCandidate.matched_skills) && selectedCandidate.matched_skills.map((s, i) => (
                              <Badge key={i} className="bg-emerald-100 text-emerald-700 text-xs">{s}</Badge>
                            ))}
                          </div>
                        </div>
                        {Array.isArray(selectedCandidate.missing_skills) && selectedCandidate.missing_skills.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-red-600 mb-1.5 flex items-center gap-1"><FiX className="w-3 h-3" /> Missing Skills</p>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedCandidate.missing_skills.map((s, i) => (
                                <Badge key={i} variant="outline" className="text-red-600 border-red-200 text-xs">{s}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </GlassCard>

                    <GlassCard>
                      <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiFileText className="w-4 h-4" /> AI Reasoning</h4>
                      <div className="text-sm text-muted-foreground">{renderMarkdown(selectedCandidate.reasoning)}</div>
                    </GlassCard>

                    <div className="flex gap-3">
                      <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white" onClick={() => setEvalForm({ candidateName: selectedCandidate.name, role: selectedCandidate.current_role, jobDescription: '' })}>
                        <FiFileText className="w-4 h-4 mr-2" /> Send Screening
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => { setSchedForm(prev => ({ ...prev, candidateName: selectedCandidate.name })); setActiveTab('interviews') }}>
                        <FiCalendar className="w-4 h-4 mr-2" /> Schedule Interview
                      </Button>
                    </div>

                    {/* Screening Assessment Section */}
                    <GlassCard className="border-purple-200">
                      <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><FiTarget className="w-4 h-4" /> Screening Assessment</h4>
                      <div className="space-y-3">
                        <div>
                          <Label>Candidate Name</Label>
                          <Input value={evalForm.candidateName} onChange={(e) => setEvalForm(prev => ({ ...prev, candidateName: e.target.value }))} />
                        </div>
                        <div>
                          <Label>Role Title *</Label>
                          <Input placeholder="e.g., Senior Software Engineer" value={evalForm.role} onChange={(e) => setEvalForm(prev => ({ ...prev, role: e.target.value }))} />
                        </div>
                        <div>
                          <Label>Job Description Summary</Label>
                          <Textarea placeholder="Brief description of the role..." rows={3} value={evalForm.jobDescription} onChange={(e) => setEvalForm(prev => ({ ...prev, jobDescription: e.target.value }))} />
                        </div>
                        <Button onClick={handleEvaluation} disabled={loadingStates.evaluation || !evalForm.candidateName || !evalForm.role} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                          {loadingStates.evaluation ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Generating Assessment...</> : <><FiTarget className="w-4 h-4 mr-2" /> Generate Assessment</>}
                        </Button>
                      </div>

                      {loadingStates.evaluation && <div className="mt-3"><LoadingStage text="Generating screening assessment..." /></div>}
                      {errors.evaluation && <div className="mt-3"><InlineError message={errors.evaluation} onRetry={handleEvaluation} /></div>}

                      {evaluationResult && (
                        <div className="mt-4 space-y-4">
                          <Separator />
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold">{evaluationResult.candidate_name || 'Candidate'}</p>
                              <p className="text-xs text-muted-foreground">for {evaluationResult.role || 'Role'}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <ScoreCircle score={evaluationResult.overall_score} size={44} />
                              <RecommendationBadge rec={evaluationResult.recommendation} />
                            </div>
                          </div>

                          {Array.isArray(evaluationResult.screening_questions) && evaluationResult.screening_questions.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold mb-2">Screening Questions</p>
                              <div className="space-y-2">
                                {evaluationResult.screening_questions.map((q, i) => (
                                  <div key={i} className="p-3 bg-muted/50 rounded-lg">
                                    <div className="flex items-start gap-2">
                                      <span className="text-xs font-bold text-emerald-600 mt-0.5">{i + 1}.</span>
                                      <div className="flex-1">
                                        <p className="text-sm">{q?.question ?? ''}</p>
                                        <div className="flex gap-2 mt-1">
                                          <Badge variant="secondary" className="text-[10px]">{q?.category ?? ''}</Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">Criteria: {q?.evaluation_criteria ?? ''}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-xs font-semibold text-emerald-700 mb-1.5 flex items-center gap-1"><FiCheck className="w-3 h-3" /> Strengths</p>
                              <ul className="space-y-1">
                                {Array.isArray(evaluationResult.strengths) && evaluationResult.strengths.map((s, i) => (
                                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1"><span className="text-emerald-500 mt-0.5 shrink-0">+</span> {s}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-red-600 mb-1.5 flex items-center gap-1"><FiAlertCircle className="w-3 h-3" /> Concerns</p>
                              <ul className="space-y-1">
                                {Array.isArray(evaluationResult.concerns) && evaluationResult.concerns.map((c, i) => (
                                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1"><span className="text-red-500 mt-0.5 shrink-0">-</span> {c}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {evaluationResult.recommendation_reasoning && (
                            <div>
                              <p className="text-xs font-semibold mb-1">Recommendation Reasoning</p>
                              <div className="text-xs text-muted-foreground">{renderMarkdown(evaluationResult.recommendation_reasoning)}</div>
                            </div>
                          )}

                          {Array.isArray(evaluationResult.follow_up_areas) && evaluationResult.follow_up_areas.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold mb-1.5">Follow-up Areas</p>
                              <div className="flex flex-wrap gap-1.5">
                                {evaluationResult.follow_up_areas.map((a, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">{a}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </GlassCard>
                  </div>
                </ScrollArea>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <EmptyState icon={FiUser} title="Select a Candidate" description="Click on a candidate from the list to view their full profile and evaluation." />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // ===== RENDER: INTERVIEWS =====
  function renderInterviews() {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight">Interviews</h2>
        <Tabs defaultValue="schedule" className="w-full">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="schedule"><FiCalendar className="w-4 h-4 mr-1.5" /> Schedule</TabsTrigger>
            <TabsTrigger value="analysis"><FiBarChart2 className="w-4 h-4 mr-1.5" /> Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="schedule" className="space-y-4 mt-4">
            <GlassCard>
              <h3 className="text-base font-semibold mb-4">Schedule Interview</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <Label>Candidate Name *</Label>
                    <Input placeholder="e.g., Sarah Chen" value={schedForm.candidateName} onChange={(e) => setSchedForm(prev => ({ ...prev, candidateName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Candidate Email *</Label>
                    <Input type="email" placeholder="candidate@email.com" value={schedForm.candidateEmail} onChange={(e) => setSchedForm(prev => ({ ...prev, candidateEmail: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Interviewer Email(s) *</Label>
                    <Input placeholder="interviewer@company.com" value={schedForm.interviewerEmails} onChange={(e) => setSchedForm(prev => ({ ...prev, interviewerEmails: e.target.value }))} />
                    <p className="text-xs text-muted-foreground mt-1">Separate multiple emails with commas</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Start Date *</Label>
                      <Input type="date" value={schedForm.startDate} onChange={(e) => setSchedForm(prev => ({ ...prev, startDate: e.target.value }))} />
                    </div>
                    <div>
                      <Label>End Date *</Label>
                      <Input type="date" value={schedForm.endDate} onChange={(e) => setSchedForm(prev => ({ ...prev, endDate: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Select value={schedForm.duration} onValueChange={(v) => setSchedForm(prev => ({ ...prev, duration: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                        <SelectItem value="90">90 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Interview Type</Label>
                    <Select value={schedForm.interviewType} onValueChange={(v) => setSchedForm(prev => ({ ...prev, interviewType: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technical">Technical</SelectItem>
                        <SelectItem value="Behavioral">Behavioral</SelectItem>
                        <SelectItem value="Culture Fit">Culture Fit</SelectItem>
                        <SelectItem value="Final">Final Round</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={handleScheduler} disabled={loadingStates.scheduler || !schedForm.candidateName || !schedForm.candidateEmail || !schedForm.interviewerEmails} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  {loadingStates.scheduler ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Checking calendar...</> : <><FiCalendar className="w-4 h-4 mr-2" /> Schedule Interview</>}
                </Button>
              </div>
            </GlassCard>

            {loadingStates.scheduler && <LoadingStage text="Checking calendar availability and scheduling..." />}
            {errors.scheduler && <InlineError message={errors.scheduler} onRetry={handleScheduler} />}

            {schedulerResult && (
              <GlassCard>
                <h3 className="text-base font-semibold mb-3">Scheduling Results</h3>
                {schedulerResult.scheduling_summary && (
                  <div className="mb-3 text-sm text-muted-foreground">{renderMarkdown(schedulerResult.scheduling_summary)}</div>
                )}
                {schedulerResult.conflicts_found && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 mb-3 flex items-center gap-2">
                    <FiAlertCircle className="w-4 h-4 shrink-0" /> Calendar conflicts detected. See alternative slots below.
                  </div>
                )}
                {Array.isArray(schedulerResult.scheduled_interviews) && schedulerResult.scheduled_interviews.length > 0 && (
                  <div className="space-y-2">
                    {schedulerResult.scheduled_interviews.map((interview, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white/60 rounded-xl border border-white/30">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                            <FiCalendar className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{interview?.candidate_name ?? ''}</p>
                            <p className="text-xs text-muted-foreground">with {interview?.interviewer ?? ''}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{interview?.date ?? ''} at {interview?.time ?? ''}</p>
                          <div className="flex items-center gap-2 justify-end">
                            <span className="text-xs text-muted-foreground">{interview?.duration ?? ''}</span>
                            <StatusPill status={interview?.status || 'Pending'} />
                          </div>
                          {interview?.location && <p className="text-xs text-muted-foreground mt-0.5"><FiMapPin className="w-3 h-3 inline mr-0.5" />{interview.location}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {Array.isArray(schedulerResult.alternative_slots) && schedulerResult.alternative_slots.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold mb-1.5">Alternative Slots</p>
                    <div className="flex flex-wrap gap-1.5">
                      {schedulerResult.alternative_slots.map((slot, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{slot}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            )}

            {!schedulerResult && !loadingStates.scheduler && !errors.scheduler && (
              <EmptyState icon={FiCalendar} title="No interviews scheduled" description="Fill in the form above to schedule interviews with candidates." />
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4 mt-4">
            <GlassCard>
              <h3 className="text-base font-semibold mb-4">Analyze Interview</h3>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Candidate Name *</Label>
                    <Input placeholder="e.g., Sarah Chen" value={analysisForm.candidateName} onChange={(e) => setAnalysisForm(prev => ({ ...prev, candidateName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Interview Date</Label>
                    <Input type="date" value={analysisForm.interviewDate} onChange={(e) => setAnalysisForm(prev => ({ ...prev, interviewDate: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <Label>Interview Notes / Transcript *</Label>
                  <Textarea placeholder="Paste interview notes or transcript here..." rows={6} value={analysisForm.transcript} onChange={(e) => setAnalysisForm(prev => ({ ...prev, transcript: e.target.value }))} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleAnalysis} disabled={loadingStates.analysis || !analysisForm.candidateName || !analysisForm.transcript} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    {loadingStates.analysis ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><FiBarChart2 className="w-4 h-4 mr-2" /> Analyze Interview</>}
                  </Button>
                </div>
              </div>
            </GlassCard>

            {loadingStates.analysis && <LoadingStage text="Analyzing interview responses and scoring competencies..." />}
            {errors.analysis && <InlineError message={errors.analysis} onRetry={handleAnalysis} />}

            {analysisResult && (
              <div className="space-y-4">
                <GlassCard>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold">{analysisResult.candidate_name}</h3>
                      <p className="text-xs text-muted-foreground">Interview: {analysisResult.interview_date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <ScoreCircle score={analysisResult.overall_score} size={52} />
                      <RecommendationBadge rec={analysisResult.recommendation} />
                    </div>
                  </div>
                </GlassCard>

                <GlassCard>
                  <h4 className="text-sm font-semibold mb-3">Competency Assessment</h4>
                  <div className="space-y-3">
                    <ScoreBar label="Technical Skills" score={analysisResult.technical_score} />
                    <ScoreBar label="Problem Solving" score={analysisResult.problem_solving_score} />
                    <ScoreBar label="Communication" score={analysisResult.communication_score} />
                    <ScoreBar label="Leadership" score={analysisResult.leadership_score} />
                    <ScoreBar label="Cultural Fit" score={analysisResult.cultural_fit_score} />
                  </div>
                </GlassCard>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <GlassCard>
                    <h4 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-1"><FiCheck className="w-4 h-4" /> Positive Indicators</h4>
                    <ul className="space-y-1.5">
                      {Array.isArray(analysisResult.positive_indicators) && analysisResult.positive_indicators.map((ind, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><FiCheck className="w-3 h-3 text-emerald-500 mt-1 shrink-0" /> {ind}</li>
                      ))}
                    </ul>
                  </GlassCard>
                  <GlassCard>
                    <h4 className="text-sm font-semibold text-red-600 mb-2 flex items-center gap-1"><FiX className="w-4 h-4" /> Negative Indicators</h4>
                    <ul className="space-y-1.5">
                      {Array.isArray(analysisResult.negative_indicators) && analysisResult.negative_indicators.map((ind, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><FiX className="w-3 h-3 text-red-500 mt-1 shrink-0" /> {ind}</li>
                      ))}
                    </ul>
                  </GlassCard>
                </div>

                {Array.isArray(analysisResult.notable_responses) && analysisResult.notable_responses.length > 0 && (
                  <GlassCard>
                    <h4 className="text-sm font-semibold mb-2">Notable Responses</h4>
                    <ul className="space-y-1.5">
                      {analysisResult.notable_responses.map((r, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><FiStar className="w-3 h-3 text-amber-500 mt-1 shrink-0" /> {r}</li>
                      ))}
                    </ul>
                  </GlassCard>
                )}

                <GlassCard>
                  <h4 className="text-sm font-semibold mb-2">Recommendation Reasoning</h4>
                  <div className="text-sm text-muted-foreground">{renderMarkdown(analysisResult.recommendation_reasoning)}</div>
                </GlassCard>

                {Array.isArray(analysisResult.reference_check_areas) && analysisResult.reference_check_areas.length > 0 && (
                  <GlassCard>
                    <h4 className="text-sm font-semibold mb-2">Reference Check Areas</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {analysisResult.reference_check_areas.map((a, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{a}</Badge>
                      ))}
                    </div>
                  </GlassCard>
                )}
              </div>
            )}

            {!analysisResult && !loadingStates.analysis && !errors.analysis && (
              <EmptyState icon={FiBarChart2} title="No analysis results yet" description="Paste interview notes above and click Analyze to generate a comprehensive evaluation." />
            )}
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // ===== RENDER: OFFERS =====
  function renderOffers() {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight">Offers & Negotiation</h2>
        <Tabs defaultValue="negotiation" className="w-full">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="negotiation"><FiDollarSign className="w-4 h-4 mr-1.5" /> Compensation</TabsTrigger>
            <TabsTrigger value="offer"><FiMail className="w-4 h-4 mr-1.5" /> Offer Email</TabsTrigger>
          </TabsList>

          <TabsContent value="negotiation" className="space-y-4 mt-4">
            <GlassCard>
              <h3 className="text-base font-semibold mb-4">Compensation Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <Label>Candidate Name *</Label>
                    <Input placeholder="e.g., Sarah Chen" value={negForm.candidateName} onChange={(e) => setNegForm(prev => ({ ...prev, candidateName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Role *</Label>
                    <Input placeholder="e.g., Senior Software Engineer" value={negForm.role} onChange={(e) => setNegForm(prev => ({ ...prev, role: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input placeholder="e.g., San Francisco, CA" value={negForm.location} onChange={(e) => setNegForm(prev => ({ ...prev, location: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Budget Min ($)</Label>
                      <Input type="number" placeholder="150000" value={negForm.budgetMin} onChange={(e) => setNegForm(prev => ({ ...prev, budgetMin: e.target.value }))} />
                    </div>
                    <div>
                      <Label>Budget Max ($)</Label>
                      <Input type="number" placeholder="220000" value={negForm.budgetMax} onChange={(e) => setNegForm(prev => ({ ...prev, budgetMax: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <Label>Expected Salary ($)</Label>
                    <Input type="number" placeholder="190000" value={negForm.expectedSalary} onChange={(e) => setNegForm(prev => ({ ...prev, expectedSalary: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Years of Experience</Label>
                    <Input type="number" placeholder="7" value={negForm.yearsExp} onChange={(e) => setNegForm(prev => ({ ...prev, yearsExp: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={handleNegotiation} disabled={loadingStates.negotiation || !negForm.candidateName || !negForm.role} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  {loadingStates.negotiation ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Researching market data...</> : <><FiTrendingUp className="w-4 h-4 mr-2" /> Analyze Compensation</>}
                </Button>
              </div>
            </GlassCard>

            {loadingStates.negotiation && <LoadingStage text="Researching market data and building compensation package..." />}
            {errors.negotiation && <InlineError message={errors.negotiation} onRetry={handleNegotiation} />}

            {negotiationResult && (
              <div className="space-y-4">
                <GlassCard>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold">{negotiationResult.candidate_name}</h3>
                      <p className="text-xs text-muted-foreground">{negotiationResult.role}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Total Compensation</p>
                      <p className="text-lg font-bold text-emerald-600">{negotiationResult.total_compensation || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Base Salary', value: `$${(negotiationResult.recommended_base_salary ?? 0).toLocaleString()}`, icon: FiDollarSign },
                      { label: 'Bonus', value: negotiationResult.recommended_bonus || 'N/A', icon: FiAward },
                      { label: 'Equity', value: negotiationResult.recommended_equity || 'N/A', icon: FiTrendingUp },
                      { label: 'Signing Bonus', value: negotiationResult.signing_bonus || 'N/A', icon: FiStar },
                    ].map((item) => (
                      <div key={item.label} className="p-3 bg-muted/30 rounded-xl text-center">
                        <item.icon className="w-4 h-4 mx-auto text-emerald-600 mb-1" />
                        <p className="text-sm font-semibold">{item.value}</p>
                        <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard>
                  <h4 className="text-sm font-semibold mb-3">Market Competitiveness</h4>
                  <ScoreBar label="Competitiveness Score" score={negotiationResult.competitiveness_score} />
                  {negotiationResult.market_analysis && (
                    <div className="mt-3 text-sm text-muted-foreground">{renderMarkdown(negotiationResult.market_analysis)}</div>
                  )}
                </GlassCard>

                {Array.isArray(negotiationResult.benefits_highlights) && negotiationResult.benefits_highlights.length > 0 && (
                  <GlassCard>
                    <h4 className="text-sm font-semibold mb-2">Benefits Highlights</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {negotiationResult.benefits_highlights.map((b, i) => (
                        <Badge key={i} className="bg-emerald-100 text-emerald-700 text-xs">{b}</Badge>
                      ))}
                    </div>
                  </GlassCard>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.isArray(negotiationResult.negotiation_talking_points) && negotiationResult.negotiation_talking_points.length > 0 && (
                    <GlassCard>
                      <h4 className="text-sm font-semibold mb-2">Negotiation Talking Points</h4>
                      <ul className="space-y-1.5">
                        {negotiationResult.negotiation_talking_points.map((p, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><FiChevronRight className="w-3 h-3 text-emerald-500 mt-1 shrink-0" /> {p}</li>
                        ))}
                      </ul>
                    </GlassCard>
                  )}
                  {Array.isArray(negotiationResult.counter_offer_strategies) && negotiationResult.counter_offer_strategies.length > 0 && (
                    <GlassCard>
                      <h4 className="text-sm font-semibold mb-2">Counter-Offer Strategies</h4>
                      <ul className="space-y-1.5">
                        {negotiationResult.counter_offer_strategies.map((s, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><FiTarget className="w-3 h-3 text-blue-500 mt-1 shrink-0" /> {s}</li>
                        ))}
                      </ul>
                    </GlassCard>
                  )}
                </div>

                {negotiationResult.budget_fit_analysis && (
                  <GlassCard>
                    <h4 className="text-sm font-semibold mb-2">Budget Fit Analysis</h4>
                    <div className="text-sm text-muted-foreground">{renderMarkdown(negotiationResult.budget_fit_analysis)}</div>
                  </GlassCard>
                )}
              </div>
            )}

            {!negotiationResult && !loadingStates.negotiation && !errors.negotiation && (
              <EmptyState icon={FiDollarSign} title="No compensation analysis yet" description="Enter candidate details above to generate a competitive compensation package." />
            )}
          </TabsContent>

          <TabsContent value="offer" className="space-y-4 mt-4">
            <GlassCard>
              <h3 className="text-base font-semibold mb-4">Draft Offer Email</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <Label>Recipient Email *</Label>
                    <Input type="email" placeholder="candidate@email.com" value={offerForm.recipientEmail} onChange={(e) => setOfferForm(prev => ({ ...prev, recipientEmail: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Candidate Name *</Label>
                    <Input placeholder="e.g., Sarah Chen" value={offerForm.candidateName} onChange={(e) => setOfferForm(prev => ({ ...prev, candidateName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Role *</Label>
                    <Input placeholder="e.g., Senior Software Engineer" value={offerForm.role} onChange={(e) => setOfferForm(prev => ({ ...prev, role: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Hiring Manager</Label>
                    <Input placeholder="e.g., John Smith" value={offerForm.hiringManager} onChange={(e) => setOfferForm(prev => ({ ...prev, hiringManager: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <Label>Base Salary ($)</Label>
                    <Input type="number" placeholder="185000" value={offerForm.baseSalary} onChange={(e) => setOfferForm(prev => ({ ...prev, baseSalary: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Bonus</Label>
                    <Input placeholder="e.g., 15% annual" value={offerForm.bonus} onChange={(e) => setOfferForm(prev => ({ ...prev, bonus: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Equity</Label>
                    <Input placeholder="e.g., 50,000 RSUs over 4 years" value={offerForm.equity} onChange={(e) => setOfferForm(prev => ({ ...prev, equity: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input type="date" value={offerForm.startDate} onChange={(e) => setOfferForm(prev => ({ ...prev, startDate: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={handleOffer} disabled={loadingStates.offer || !offerForm.recipientEmail || !offerForm.candidateName || !offerForm.role} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  {loadingStates.offer ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Drafting email...</> : <><FiSend className="w-4 h-4 mr-2" /> Draft & Send Offer</>}
                </Button>
              </div>
            </GlassCard>

            {loadingStates.offer && <LoadingStage text="Drafting personalized offer email..." />}
            {errors.offer && <InlineError message={errors.offer} onRetry={handleOffer} />}

            {offerResult && (
              <div className="space-y-4">
                <GlassCard>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-semibold">Offer Email Preview</h3>
                    <StatusPill status={offerResult.send_status || 'Pending'} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-muted-foreground w-16">To:</span>
                      <span>{offerResult.recipient_email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-muted-foreground w-16">Subject:</span>
                      <span className="font-medium">{offerResult.email_subject}</span>
                    </div>
                    <Separator />
                    <div className="p-4 bg-white rounded-xl border text-sm">
                      {renderMarkdown(offerResult.email_body)}
                    </div>
                  </div>
                </GlassCard>

                {Array.isArray(offerResult.key_details_included) && offerResult.key_details_included.length > 0 && (
                  <GlassCard>
                    <h4 className="text-sm font-semibold mb-2">Key Details Included</h4>
                    <div className="space-y-1.5">
                      {offerResult.key_details_included.map((d, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FiCheck className="w-4 h-4 text-emerald-500 shrink-0" /> {d}
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                )}

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 flex items-center gap-2">
                  <FiCheck className="w-5 h-5 shrink-0" />
                  <span>
                    {(offerResult.send_status ?? '').toLowerCase().includes('sent')
                      ? 'Offer email has been sent successfully via Gmail.'
                      : 'Offer email has been drafted. The agent will send it via Gmail upon approval.'}
                  </span>
                </div>
              </div>
            )}

            {!offerResult && !loadingStates.offer && !errors.offer && (
              <EmptyState icon={FiMail} title="No offer emails drafted" description="Complete the compensation analysis first, then draft and send a professional offer email." />
            )}
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // ===== RENDER: SETTINGS =====
  function renderSettings() {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight">Settings</h2>
        <GlassCard>
          <h3 className="text-base font-semibold mb-1">Recruitment AI</h3>
          <p className="text-sm text-muted-foreground mb-4">Intelligent Hiring Command Center</p>
          <Separator className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-semibold mb-2">Theme</h4>
              <p className="text-xs text-muted-foreground">Emerald Glassmorphic Design System</p>
              <div className="flex gap-2 mt-2">
                {['bg-emerald-500', 'bg-amber-400', 'bg-purple-500', 'bg-blue-500', 'bg-pink-500'].map((c) => (
                  <div key={c} className={`w-6 h-6 rounded-full ${c}`} />
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Application Version</h4>
              <p className="text-xs text-muted-foreground">v1.0.0 - Production</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="text-base font-semibold mb-4">AI Agent Status</h3>
          <div className="space-y-2">
            {AGENTS_INFO.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between p-3 bg-white/40 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${activeAgentId === agent.id ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
                  <div>
                    <p className="text-sm font-medium">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.purpose}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {activeAgentId === agent.id ? 'Processing' : 'Ready'}
                </Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    )
  }

  // ===== MAIN RENDER =====
  return (
    <ErrorBoundary>
      <div style={THEME_STYLES} className="min-h-screen text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className={`${sidebarCollapsed ? 'w-16' : 'w-60'} transition-all duration-300 flex flex-col border-r border-border/50 bg-white/60 backdrop-blur-[16px] shrink-0`}>
            <div className="p-4 flex items-center gap-3 border-b border-border/50">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FiTarget className="w-4 h-4 text-white" />
              </div>
              {!sidebarCollapsed && (
                <div className="overflow-hidden">
                  <p className="text-sm font-bold tracking-tight truncate">Recruitment AI</p>
                  <p className="text-[10px] text-muted-foreground truncate">Hiring Command Center</p>
                </div>
              )}
              <Button variant="ghost" size="sm" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="ml-auto p-1 h-7 w-7 shrink-0">
                {sidebarCollapsed ? <FiMenu className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
              </Button>
            </div>

            <nav className="flex-1 p-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${activeTab === item.key ? 'bg-emerald-100 text-emerald-800 font-medium shadow-sm' : 'text-muted-foreground hover:bg-white/60 hover:text-foreground'}`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              ))}
            </nav>

            {activeAgentId && !sidebarCollapsed && (
              <div className="p-3 m-2 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2">
                  <FiLoader className="w-3.5 h-3.5 animate-spin text-amber-600 shrink-0" />
                  <span className="text-[10px] font-medium text-amber-700 truncate">
                    {AGENTS_INFO.find(a => a.id === activeAgentId)?.name ?? 'Processing'}
                  </span>
                </div>
              </div>
            )}
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="px-6 py-3 flex items-center justify-between border-b border-border/50 bg-white/40 backdrop-blur-[16px] shrink-0">
              <h1 className="text-lg font-semibold tracking-tight">
                {navItems.find(n => n.key === activeTab)?.label ?? 'Dashboard'}
              </h1>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>
            </header>

            <ScrollArea className="flex-1">
              <div className="p-6 max-w-7xl mx-auto">
                {activeTab === 'dashboard' && renderDashboard()}
                {activeTab === 'requisitions' && renderRequisitions()}
                {activeTab === 'pipeline' && renderPipeline()}
                {activeTab === 'interviews' && renderInterviews()}
                {activeTab === 'offers' && renderOffers()}
                {activeTab === 'settings' && renderSettings()}
              </div>
            </ScrollArea>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
