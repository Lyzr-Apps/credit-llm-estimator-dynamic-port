'use client'

import { useState, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { cn } from '@/lib/utils'
import {
  ChevronDown,
  Zap,
  Database,
  Cpu,
  Download,
  HelpCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react'

// Agent IDs from orchestrator
const MANAGER_AGENT_ID = '6944786c8c35493b7de6e144'

// Sample problem statements for dropdown
const SAMPLE_PROBLEMS = [
  {
    title: 'Customer Support Chatbot',
    description:
      'Build a customer support chatbot that searches company documentation and sends follow-up emails',
  },
  {
    title: 'Internal HR Assistant',
    description:
      'Create an internal HR assistant that helps employees find policies, benefits info, and submit requests',
  },
  {
    title: 'Sales Enablement Tool',
    description:
      'Develop a sales tool that enhances team productivity with market research, proposal generation, and integration with CRM',
  },
  {
    title: 'Intelligent Ticket Routing',
    description:
      'Design an intelligent ticket routing system that classifies support tickets and assigns them to the right team',
  },
  {
    title: 'Content Translation Service',
    description:
      'Build a content translation and localization service with multi-language support and approval workflows',
  },
]

// Type definitions based on response schemas
interface CostItem {
  category: string
  item: string
  quantity: number
  rate: number
  rate_per?: number
  subtotal: number
}

interface ArchitectureSummary {
  agent_count: number
  kb_count: number
  tools_count: number
  rai_components: string[]
}

interface AgentArchitecture {
  description: string
  flow: string[]
}

interface ModelInference {
  total_queries_monthly: number
  tokens_per_query: {
    input: number
    output: number
  }
  total_input_tokens: number
  total_output_tokens: number
  credit_cost_per_1k_input: number
  credit_cost_per_1k_output: number
  input_token_credits: number
  output_token_credits: number
  subtotal: number
}

interface CostBreakdown {
  model_inference: ModelInference
  search_plugin?: {
    monthly_calls: number
    credit_cost_per_call: number
    subtotal: number
  }
  email_integration?: {
    monthly_emails: number
    credit_cost_per_email: number
    subtotal: number
  }
  agent_orchestration?: {
    agent_count: number
    base_credit_per_agent_per_month: number
    subtotal: number
  }
  knowledge_base?: {
    kb_size: string
    credit_cost_per_month: number
    subtotal: number
  }
}

interface CalculationResponse {
  architecture_summary?: ArchitectureSummary
  agent_architecture?: AgentArchitecture
  itemized_costs?: CostBreakdown | CostItem[]
  total_monthly_estimate?: number
  creation_total?: number
  monthly_total?: number
  annual_estimate?: number
  cost_drivers?: string[]
  assumptions?: string[]
}

interface APIResponse {
  success: boolean
  response: CalculationResponse
  raw_response?: string
  error?: string
}

function InputPanel() {
  const [problem, setProblem] = useState('')
  const [sessions, setSessions] = useState(1000)
  const [queriesPerSession, setQueriesPerSession] = useState(5)
  const [inputTokens, setInputTokens] = useState(500)
  const [outputTokens, setOutputTokens] = useState(1000)
  const [model, setModel] = useState('gpt-5-mini')
  const [loading, setLoading] = useState(false)
  const [collapsibleOpen, setCollapsibleOpen] = useState(false)

  const handleCalculate = useCallback(async () => {
    if (!problem.trim()) {
      alert('Please enter a problem statement')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: `Calculate credit costs for the following:
Problem: ${problem}
Monthly Sessions: ${sessions}
Queries per Session: ${queriesPerSession}
Average Input Tokens: ${inputTokens}
Average Output Tokens: ${outputTokens}
Model: ${model}`,
        }),
      })

      const data: APIResponse = await response.json()

      if (data.success && data.response) {
        // Emit event for results panel to consume
        window.dispatchEvent(
          new CustomEvent('calculationComplete', { detail: data.response })
        )
      } else {
        alert(`Error: ${data.error || 'Failed to calculate estimate'}`)
      }
    } catch (error) {
      console.error('Calculation error:', error)
      alert('Network error: Failed to calculate estimate')
    } finally {
      setLoading(false)
    }
  }, [problem, sessions, queriesPerSession, inputTokens, outputTokens, model])

  const fillSampleProblem = (description: string) => {
    setProblem(description)
  }

  return (
    <div className="space-y-6 h-full overflow-y-auto">
      {/* Problem Statement */}
      <Card className="bg-white border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900">
            Problem Statement
          </CardTitle>
          <CardDescription>
            Describe your app idea and use case
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="problem" className="text-gray-700 font-medium">
              What are you building?
            </Label>
            <Textarea
              id="problem"
              placeholder="Describe your app idea... (e.g., AI chatbot for HR queries with document search)"
              value={problem}
              onChange={(e) => {
                if (e.target.value.length <= 500) {
                  setProblem(e.target.value)
                }
              }}
              className="mt-2 min-h-32 resize-none border-gray-200 focus:border-blue-500"
              maxLength={500}
            />
            <div className="mt-2 text-sm text-gray-500 text-right">
              {problem.length}/500 characters
            </div>
          </div>

          {/* Sample Problems Quick Fill */}
          <div>
            <Label className="text-gray-700 font-medium mb-2 block">
              Quick Examples
            </Label>
            <div className="grid grid-cols-1 gap-2">
              {SAMPLE_PROBLEMS.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => fillSampleProblem(sample.description)}
                  className="text-left px-3 py-2 rounded-md border border-gray-200 hover:bg-blue-50 hover:border-blue-300 transition-colors text-sm text-gray-700 hover:text-blue-700"
                >
                  <div className="font-medium">{sample.title}</div>
                  <div className="text-xs text-gray-500">
                    {sample.description.substring(0, 60)}...
                  </div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Parameters (Collapsible) */}
      <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen}>
        <Card className="bg-white border-0 shadow-md">
          <CardHeader>
            <CollapsibleTrigger asChild>
              <button className="flex items-center justify-between w-full hover:bg-gray-50 p-1 rounded transition-colors">
                <div>
                  <CardTitle className="text-lg text-gray-900">
                    Usage Parameters
                  </CardTitle>
                  <CardDescription>
                    Adjust your expected usage patterns
                  </CardDescription>
                </div>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-gray-600 transition-transform',
                    collapsibleOpen && 'rotate-180'
                  )}
                />
              </button>
            </CollapsibleTrigger>
          </CardHeader>

          <CollapsibleContent>
            <CardContent className="space-y-6 pt-0">
              {/* Monthly Sessions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 font-medium">
                    Monthly Sessions
                  </Label>
                  <Input
                    type="number"
                    value={sessions}
                    onChange={(e) => setSessions(Math.max(100, parseInt(e.target.value) || 100))}
                    className="w-20 text-right border-gray-200"
                    min="100"
                    max="10000"
                  />
                </div>
                <Slider
                  value={[sessions]}
                  onValueChange={(val) => setSessions(val[0])}
                  min={100}
                  max={10000}
                  step={100}
                  className="cursor-pointer"
                />
                <div className="text-xs text-gray-500">Range: 100 - 10,000</div>
              </div>

              {/* Queries Per Session */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 font-medium">
                    Queries Per Session
                  </Label>
                  <Input
                    type="number"
                    value={queriesPerSession}
                    onChange={(e) =>
                      setQueriesPerSession(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-20 text-right border-gray-200"
                    min="1"
                    max="20"
                  />
                </div>
                <Slider
                  value={[queriesPerSession]}
                  onValueChange={(val) => setQueriesPerSession(val[0])}
                  min={1}
                  max={20}
                  step={1}
                  className="cursor-pointer"
                />
                <div className="text-xs text-gray-500">Range: 1 - 20</div>
              </div>

              {/* Input Tokens */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 font-medium">
                    Avg Input Tokens
                  </Label>
                  <Input
                    type="number"
                    value={inputTokens}
                    onChange={(e) =>
                      setInputTokens(Math.max(100, parseInt(e.target.value) || 100))
                    }
                    className="w-20 text-right border-gray-200"
                    min="100"
                    max="2000"
                  />
                </div>
                <Slider
                  value={[inputTokens]}
                  onValueChange={(val) => setInputTokens(val[0])}
                  min={100}
                  max={2000}
                  step={50}
                  className="cursor-pointer"
                />
                <div className="text-xs text-gray-500">Range: 100 - 2,000</div>
              </div>

              {/* Output Tokens */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-700 font-medium">
                    Avg Output Tokens
                  </Label>
                  <Input
                    type="number"
                    value={outputTokens}
                    onChange={(e) =>
                      setOutputTokens(Math.max(100, parseInt(e.target.value) || 100))
                    }
                    className="w-20 text-right border-gray-200"
                    min="100"
                    max="5000"
                  />
                </div>
                <Slider
                  value={[outputTokens]}
                  onValueChange={(val) => setOutputTokens(val[0])}
                  min={100}
                  max={5000}
                  step={100}
                  className="cursor-pointer"
                />
                <div className="text-xs text-gray-500">Range: 100 - 5,000</div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Model Selector */}
      <Card className="bg-white border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900">
            Model Selection
          </CardTitle>
          <CardDescription>Choose your preferred model</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger className="border-gray-200 focus:border-blue-500">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gpt-5">GPT-5</SelectItem>
              <SelectItem value="gpt-5-mini">GPT-5-Mini</SelectItem>
              <SelectItem value="gpt-5-nano">GPT-5-Nano</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Calculate Button */}
      <Button
        onClick={handleCalculate}
        disabled={loading || !problem.trim()}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-6 text-lg rounded-lg transition-colors"
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Analyzing architecture...
          </div>
        ) : (
          'Calculate Estimate'
        )}
      </Button>
    </div>
  )
}

function ResultsPanel() {
  const [result, setResult] = useState<CalculationResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [costOpenSections, setCostOpenSections] = useState({
    creation: true,
    usage: true,
    token: true,
  })

  // Listen for calculation completion
  useState(() => {
    const handleCalculation = (
      event: CustomEventInit<CalculationResponse>
    ) => {
      setResult(event.detail)
      setError(null)
    }

    window.addEventListener(
      'calculationComplete' as any,
      handleCalculation as EventListener
    )
    return () => {
      window.removeEventListener(
        'calculationComplete' as any,
        handleCalculation as EventListener
      )
    }
  })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value)
  }

  const handleExport = () => {
    if (!result) return

    const exportData = {
      timestamp: new Date().toISOString(),
      ...result,
    }

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `credit-estimate-${Date.now()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="bg-red-50 border-red-200 max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-md">
          <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Estimate Yet
          </h3>
          <p className="text-gray-600">
            Fill in your problem statement and click "Calculate Estimate" to
            see your architecture and costs
          </p>
        </div>
      </div>
    )
  }

  // Parse cost items - handle both formats
  let costItems: CostItem[] = []
  if (Array.isArray(result.itemized_costs)) {
    costItems = result.itemized_costs
  } else if (result.itemized_costs && typeof result.itemized_costs === 'object') {
    // Convert from breakdown format to flat items
    const breakdown = result.itemized_costs as CostBreakdown
    if (breakdown.model_inference) {
      const mi = breakdown.model_inference
      costItems.push({
        category: 'token',
        item: 'Input Tokens',
        quantity: mi.total_input_tokens,
        rate: mi.credit_cost_per_1k_input,
        rate_per: 1000,
        subtotal: mi.input_token_credits,
      })
      costItems.push({
        category: 'token',
        item: 'Output Tokens',
        quantity: mi.total_output_tokens,
        rate: mi.credit_cost_per_1k_output,
        rate_per: 1000,
        subtotal: mi.output_token_credits,
      })
    }
    if (breakdown.search_plugin) {
      costItems.push({
        category: 'usage',
        item: 'Search Plugin Calls',
        quantity: breakdown.search_plugin.monthly_calls,
        rate: breakdown.search_plugin.credit_cost_per_call,
        subtotal: breakdown.search_plugin.subtotal,
      })
    }
    if (breakdown.email_integration) {
      costItems.push({
        category: 'usage',
        item: 'Email Integration',
        quantity: breakdown.email_integration.monthly_emails,
        rate: breakdown.email_integration.credit_cost_per_email,
        subtotal: breakdown.email_integration.subtotal,
      })
    }
    if (breakdown.agent_orchestration) {
      costItems.push({
        category: 'usage',
        item: 'Agent Orchestration',
        quantity: breakdown.agent_orchestration.agent_count,
        rate: breakdown.agent_orchestration.base_credit_per_agent_per_month,
        subtotal: breakdown.agent_orchestration.subtotal,
      })
    }
    if (breakdown.knowledge_base) {
      costItems.push({
        category: 'usage',
        item: 'Knowledge Base',
        quantity: 1,
        rate: breakdown.knowledge_base.credit_cost_per_month,
        subtotal: breakdown.knowledge_base.subtotal,
      })
    }
  }

  const groupedCosts = costItems.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = []
      acc[item.category].push(item)
      return acc
    },
    {} as Record<string, CostItem[]>
  )

  const creationCosts = groupedCosts.creation || []
  const usageCosts = groupedCosts.usage || []
  const tokenCosts = groupedCosts.token || []

  const totalMonthly =
    result.total_monthly_estimate ||
    result.monthly_total ||
    costItems.reduce((sum, item) => sum + item.subtotal, 0)
  const annual = result.annual_estimate || totalMonthly * 12

  return (
    <div className="space-y-6 h-full overflow-y-auto">
      {/* Architecture Summary */}
      {result.architecture_summary && (
        <Card className="bg-white border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">
              Architecture Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <Cpu className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="text-xs text-gray-500">Agents</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {result.architecture_summary.agent_count}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="text-xs text-gray-500">Knowledge Bases</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {result.architecture_summary.kb_count}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="text-xs text-gray-500">Tools</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {result.architecture_summary.tools_count}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Agent Architecture */}
      {result.agent_architecture && (
        <Card className="bg-white border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">
              Agent Architecture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              {result.agent_architecture.description}
            </p>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              {result.agent_architecture.flow.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <Badge variant="secondary" className="mt-0.5">
                      {idx + 1}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Itemized Costs */}
      {costItems.length > 0 && (
        <Card className="bg-white border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">
              Itemized Costs
            </CardTitle>
            <CardDescription>
              Detailed breakdown of monthly charges
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Creation Costs */}
            <Collapsible
              open={costOpenSections.creation}
              onOpenChange={(open) =>
                setCostOpenSections({ ...costOpenSections, creation: open })
              }
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded transition-colors">
                <span className="font-semibold text-gray-900">
                  Creation Costs
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-gray-600 transition-transform',
                    costOpenSections.creation && 'rotate-180'
                  )}
                />
              </CollapsibleTrigger>
              {creationCosts.length > 0 && (
                <CollapsibleContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 bg-gray-50">
                          <TableHead className="text-gray-700">Item</TableHead>
                          <TableHead className="text-right text-gray-700">
                            Qty
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Rate
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Subtotal
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {creationCosts.map((item, idx) => (
                          <TableRow
                            key={idx}
                            className={cn(
                              'border-gray-200',
                              idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            )}
                          >
                            <TableCell className="text-gray-900">
                              {item.item}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {item.quantity}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {formatCurrency(item.rate)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-gray-900">
                              {formatCurrency(item.subtotal)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CollapsibleContent>
              )}
            </Collapsible>

            <Separator />

            {/* Usage Costs */}
            <Collapsible
              open={costOpenSections.usage}
              onOpenChange={(open) =>
                setCostOpenSections({ ...costOpenSections, usage: open })
              }
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded transition-colors">
                <span className="font-semibold text-gray-900">
                  Per-Usage Costs
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-gray-600 transition-transform',
                    costOpenSections.usage && 'rotate-180'
                  )}
                />
              </CollapsibleTrigger>
              {usageCosts.length > 0 && (
                <CollapsibleContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 bg-gray-50">
                          <TableHead className="text-gray-700">Item</TableHead>
                          <TableHead className="text-right text-gray-700">
                            Qty
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Rate
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Subtotal
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {usageCosts.map((item, idx) => (
                          <TableRow
                            key={idx}
                            className={cn(
                              'border-gray-200',
                              idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            )}
                          >
                            <TableCell className="text-gray-900">
                              {item.item}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {item.quantity.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {formatCurrency(item.rate)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-gray-900">
                              {formatCurrency(item.subtotal)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CollapsibleContent>
              )}
            </Collapsible>

            <Separator />

            {/* Token Costs */}
            <Collapsible
              open={costOpenSections.token}
              onOpenChange={(open) =>
                setCostOpenSections({ ...costOpenSections, token: open })
              }
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded transition-colors">
                <span className="font-semibold text-gray-900">Token Costs</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-gray-600 transition-transform',
                    costOpenSections.token && 'rotate-180'
                  )}
                />
              </CollapsibleTrigger>
              {tokenCosts.length > 0 && (
                <CollapsibleContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 bg-gray-50">
                          <TableHead className="text-gray-700">Item</TableHead>
                          <TableHead className="text-right text-gray-700">
                            Qty
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Rate
                          </TableHead>
                          <TableHead className="text-right text-gray-700">
                            Subtotal
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tokenCosts.map((item, idx) => (
                          <TableRow
                            key={idx}
                            className={cn(
                              'border-gray-200',
                              idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            )}
                          >
                            <TableCell className="text-gray-900">
                              {item.item}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {item.quantity.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-gray-600">
                              {formatCurrency(item.rate)}
                              {item.rate_per ? `/${item.rate_per}` : ''}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-gray-900">
                              {formatCurrency(item.subtotal)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CollapsibleContent>
              )}
            </Collapsible>
          </CardContent>
        </Card>
      )}

      {/* Total Estimate */}
      {totalMonthly > 0 && (
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <p className="text-sm text-gray-600 mb-2">Monthly Estimate</p>
                <p className="text-3xl font-bold text-blue-700">
                  {formatCurrency(totalMonthly)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Annual Estimate</p>
                <p className="text-3xl font-bold text-blue-700">
                  {formatCurrency(annual)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assumptions & Cost Drivers */}
      {(result.assumptions || result.cost_drivers) && (
        <Card className="bg-white border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">
              Key Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.cost_drivers && result.cost_drivers.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  Cost Drivers
                </h4>
                <ul className="space-y-1">
                  {result.cost_drivers.map((driver, idx) => (
                    <li key={idx} className="text-sm text-gray-600">
                      • {driver}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.assumptions && result.assumptions.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-blue-600" />
                  Assumptions
                </h4>
                <ul className="space-y-1">
                  {result.assumptions.map((assumption, idx) => (
                    <li key={idx} className="text-sm text-gray-600">
                      • {assumption}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Export Button */}
      <Button
        onClick={handleExport}
        variant="outline"
        className="w-full border-gray-300 text-gray-900 hover:bg-gray-50"
      >
        <Download className="h-4 w-4 mr-2" />
        Export as JSON
      </Button>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 rounded-lg p-2">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Lyzr Credit Calculator
              </h1>
              <p className="text-gray-600">
                Estimate your AI agent deployment costs
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[60%_1fr] gap-8 h-[calc(100vh-200px)]">
          {/* Left Panel - Input */}
          <div className="overflow-hidden">
            <InputPanel />
          </div>

          {/* Right Panel - Results */}
          <div className="overflow-hidden">
            <ResultsPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
