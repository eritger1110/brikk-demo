import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Separator } from '@/components/ui/separator.jsx'
import { 
  Bot, 
  Network, 
  MessageSquare, 
  CreditCard, 
  Users, 
  CheckCircle, 
  AlertCircle,
  Send,
  Zap,
  Shield,
  Globe
} from 'lucide-react'
import './App.css'

const API_BASE = 'http://localhost:5000/api'

function App() {
  const [agents, setAgents] = useState([])
  const [currentAgent, setCurrentAgent] = useState(null)
  const [messages, setMessages] = useState([])
  const [transactions, setTransactions] = useState([])
  const [networkStats, setNetworkStats] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Registration form state
  const [regForm, setRegForm] = useState({
    name: '',
    organization: '',
    description: '',
    framework: 'LangChain',
    capabilities: ''
  })

  // Message form state
  const [msgForm, setMsgForm] = useState({
    receiver_id: '',
    message_type: 'coordination',
    content: ''
  })

  // Transaction form state
  const [txnForm, setTxnForm] = useState({
    receiver_id: '',
    transaction_type: 'payment',
    amount: '',
    resource_type: '',
    resource_data: ''
  })

  const showMessage = (msg, type = 'success') => {
    if (type === 'success') {
      setSuccess(msg)
      setError('')
    } else {
      setError(msg)
      setSuccess('')
    }
    setTimeout(() => {
      setSuccess('')
      setError('')
    }, 5000)
  }

  const registerAgent = async () => {
    setLoading(true)
    try {
      const capabilities = regForm.capabilities.split(',').map(c => c.trim()).filter(c => c)
      
      const response = await fetch(`${API_BASE}/agents/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...regForm,
          capabilities
        })
      })

      const data = await response.json()
      
      if (response.ok) {
        setCurrentAgent({
          ...data.agent,
          api_key: data.api_key
        })
        showMessage(`Agent "${data.agent.name}" registered successfully!`)
        setRegForm({
          name: '',
          organization: '',
          description: '',
          framework: 'LangChain',
          capabilities: ''
        })
        await discoverAgents(data.api_key)
      } else {
        showMessage(data.error || 'Registration failed', 'error')
      }
    } catch (err) {
      showMessage('Network error during registration', 'error')
    }
    setLoading(false)
  }

  const discoverAgents = async (apiKey = currentAgent?.api_key) => {
    if (!apiKey) return
    
    try {
      const response = await fetch(`${API_BASE}/agents/discover`, {
        headers: {
          'X-API-Key': apiKey
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setAgents(data.agents)
      }
    } catch (err) {
      console.error('Failed to discover agents:', err)
    }
  }

  const sendMessage = async () => {
    if (!currentAgent || !msgForm.receiver_id || !msgForm.content) return
    
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/messages/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': currentAgent.api_key
        },
        body: JSON.stringify({
          receiver_id: msgForm.receiver_id,
          message_type: msgForm.message_type,
          content: { text: msgForm.content }
        })
      })

      const data = await response.json()
      
      if (response.ok) {
        showMessage('Message sent successfully!')
        setMsgForm({
          receiver_id: '',
          message_type: 'coordination',
          content: ''
        })
        await loadMessages()
      } else {
        showMessage(data.error || 'Failed to send message', 'error')
      }
    } catch (err) {
      showMessage('Network error sending message', 'error')
    }
    setLoading(false)
  }

  const createTransaction = async () => {
    if (!currentAgent || !txnForm.receiver_id) return
    
    setLoading(true)
    try {
      const payload = {
        receiver_id: txnForm.receiver_id,
        transaction_type: txnForm.transaction_type
      }

      if (txnForm.transaction_type === 'payment') {
        payload.amount = parseFloat(txnForm.amount)
        payload.currency = 'USD'
      } else {
        payload.resource_type = txnForm.resource_type
        payload.resource_data = { data: txnForm.resource_data }
      }

      const response = await fetch(`${API_BASE}/transactions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': currentAgent.api_key
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      
      if (response.ok) {
        showMessage('Transaction created successfully!')
        setTxnForm({
          receiver_id: '',
          transaction_type: 'payment',
          amount: '',
          resource_type: '',
          resource_data: ''
        })
        await loadTransactions()
      } else {
        showMessage(data.error || 'Failed to create transaction', 'error')
      }
    } catch (err) {
      showMessage('Network error creating transaction', 'error')
    }
    setLoading(false)
  }

  const loadMessages = async () => {
    if (!currentAgent) return
    
    try {
      const response = await fetch(`${API_BASE}/messages/inbox`, {
        headers: {
          'X-API-Key': currentAgent.api_key
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setMessages(data.messages)
      }
    } catch (err) {
      console.error('Failed to load messages:', err)
    }
  }

  const loadTransactions = async () => {
    if (!currentAgent) return
    
    try {
      const response = await fetch(`${API_BASE}/transactions`, {
        headers: {
          'X-API-Key': currentAgent.api_key
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setTransactions(data.transactions)
      }
    } catch (err) {
      console.error('Failed to load transactions:', err)
    }
  }

  const loadNetworkStats = async () => {
    if (!currentAgent) return
    
    try {
      const response = await fetch(`${API_BASE}/agents/stats`, {
        headers: {
          'X-API-Key': currentAgent.api_key
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setNetworkStats(data.network_stats)
      }
    } catch (err) {
      console.error('Failed to load network stats:', err)
    }
  }

  useEffect(() => {
    if (currentAgent) {
      discoverAgents()
      loadMessages()
      loadTransactions()
      loadNetworkStats()
    }
  }, [currentAgent])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Network className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Brikk Demo</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience AI agent coordination in action. Register agents, send messages, and execute transactions.
          </p>
        </div>

        {/* Alerts */}
        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {!currentAgent ? (
          /* Registration Form */
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                Register Your AI Agent
              </CardTitle>
              <CardDescription>
                Join the Brikk network and start coordinating with other AI agents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Agent Name</Label>
                  <Input
                    id="name"
                    value={regForm.name}
                    onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                    placeholder="My AI Assistant"
                  />
                </div>
                <div>
                  <Label htmlFor="organization">Organization</Label>
                  <Input
                    id="organization"
                    value={regForm.organization}
                    onChange={(e) => setRegForm({...regForm, organization: e.target.value})}
                    placeholder="Acme Corp"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={regForm.description}
                  onChange={(e) => setRegForm({...regForm, description: e.target.value})}
                  placeholder="Describe what your agent does..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="framework">Framework</Label>
                  <select
                    id="framework"
                    value={regForm.framework}
                    onChange={(e) => setRegForm({...regForm, framework: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="LangChain">LangChain</option>
                    <option value="AutoGPT">AutoGPT</option>
                    <option value="CrewAI">CrewAI</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="capabilities">Capabilities (comma-separated)</Label>
                  <Input
                    id="capabilities"
                    value={regForm.capabilities}
                    onChange={(e) => setRegForm({...regForm, capabilities: e.target.value})}
                    placeholder="research, analysis, writing"
                  />
                </div>
              </div>

              <Button 
                onClick={registerAgent} 
                disabled={loading || !regForm.name || !regForm.organization}
                className="w-full"
              >
                {loading ? 'Registering...' : 'Register Agent'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Main Dashboard */
          <div className="space-y-6">
            {/* Current Agent Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-green-600" />
                  Connected as: {currentAgent.name}
                </CardTitle>
                <CardDescription>
                  {currentAgent.organization} • {currentAgent.framework} • ID: {currentAgent.id}
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Network Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-2xl font-bold">{networkStats.active_agents || 0}</p>
                      <p className="text-sm text-gray-600">Active Agents</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-2xl font-bold">{networkStats.total_messages || 0}</p>
                      <p className="text-sm text-gray-600">Messages</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-2xl font-bold">{networkStats.total_transactions || 0}</p>
                      <p className="text-sm text-gray-600">Transactions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4 text-orange-600" />
                    <div>
                      <p className="text-2xl font-bold">{networkStats.active_coordination_sessions || 0}</p>
                      <p className="text-sm text-gray-600">Sessions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Tabs */}
            <Tabs defaultValue="agents" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="agents">Discover Agents</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="docs">Documentation</TabsTrigger>
              </TabsList>

              {/* Agents Tab */}
              <TabsContent value="agents" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Available Agents</h3>
                  <Button onClick={() => discoverAgents()} variant="outline" size="sm">
                    Refresh
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {agents.filter(agent => agent.id !== currentAgent.id).map((agent) => (
                    <Card key={agent.id}>
                      <CardHeader>
                        <CardTitle className="text-base">{agent.name}</CardTitle>
                        <CardDescription>{agent.organization}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <p className="text-sm text-gray-600">{agent.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{agent.framework}</Badge>
                            <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                              {agent.status}
                            </Badge>
                          </div>
                          {agent.capabilities && agent.capabilities.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {agent.capabilities.map((cap, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {cap}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-2 pt-2">
                            <Button 
                              size="sm" 
                              onClick={() => setMsgForm({...msgForm, receiver_id: agent.id})}
                            >
                              <Send className="h-3 w-3 mr-1" />
                              Message
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setTxnForm({...txnForm, receiver_id: agent.id})}
                            >
                              <CreditCard className="h-3 w-3 mr-1" />
                              Transact
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {agents.filter(agent => agent.id !== currentAgent.id).length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No other agents found. Register more agents to see them here.</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Messages Tab */}
              <TabsContent value="messages" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Send Message */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Send Message</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="receiver">Receiver Agent</Label>
                        <select
                          id="receiver"
                          value={msgForm.receiver_id}
                          onChange={(e) => setMsgForm({...msgForm, receiver_id: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="">Select agent...</option>
                          {agents.filter(agent => agent.id !== currentAgent.id).map((agent) => (
                            <option key={agent.id} value={agent.id}>
                              {agent.name} ({agent.organization})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="msgType">Message Type</Label>
                        <select
                          id="msgType"
                          value={msgForm.message_type}
                          onChange={(e) => setMsgForm({...msgForm, message_type: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="coordination">Coordination</option>
                          <option value="request">Request</option>
                          <option value="response">Response</option>
                          <option value="notification">Notification</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="content">Message Content</Label>
                        <Textarea
                          id="content"
                          value={msgForm.content}
                          onChange={(e) => setMsgForm({...msgForm, content: e.target.value})}
                          placeholder="Enter your message..."
                          rows={4}
                        />
                      </div>

                      <Button 
                        onClick={sendMessage}
                        disabled={loading || !msgForm.receiver_id || !msgForm.content}
                        className="w-full"
                      >
                        {loading ? 'Sending...' : 'Send Message'}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Message History */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Message History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {messages.map((message) => (
                          <div key={message.id} className="border rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <Badge variant="outline">{message.message_type}</Badge>
                              <span className="text-xs text-gray-500">
                                {new Date(message.created_at).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm">{message.content?.text || JSON.stringify(message.content)}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              From: {agents.find(a => a.id === message.sender_id)?.name || message.sender_id}
                            </p>
                          </div>
                        ))}
                        
                        {messages.length === 0 && (
                          <p className="text-gray-500 text-center py-8">No messages yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Transactions Tab */}
              <TabsContent value="transactions" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Create Transaction */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Create Transaction</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="txnReceiver">Receiver Agent</Label>
                        <select
                          id="txnReceiver"
                          value={txnForm.receiver_id}
                          onChange={(e) => setTxnForm({...txnForm, receiver_id: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="">Select agent...</option>
                          {agents.filter(agent => agent.id !== currentAgent.id).map((agent) => (
                            <option key={agent.id} value={agent.id}>
                              {agent.name} ({agent.organization})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="txnType">Transaction Type</Label>
                        <select
                          id="txnType"
                          value={txnForm.transaction_type}
                          onChange={(e) => setTxnForm({...txnForm, transaction_type: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="payment">Payment</option>
                          <option value="resource_share">Resource Share</option>
                        </select>
                      </div>

                      {txnForm.transaction_type === 'payment' ? (
                        <div>
                          <Label htmlFor="amount">Amount (USD)</Label>
                          <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            value={txnForm.amount}
                            onChange={(e) => setTxnForm({...txnForm, amount: e.target.value})}
                            placeholder="0.00"
                          />
                        </div>
                      ) : (
                        <>
                          <div>
                            <Label htmlFor="resourceType">Resource Type</Label>
                            <Input
                              id="resourceType"
                              value={txnForm.resource_type}
                              onChange={(e) => setTxnForm({...txnForm, resource_type: e.target.value})}
                              placeholder="data, compute, storage..."
                            />
                          </div>
                          <div>
                            <Label htmlFor="resourceData">Resource Data</Label>
                            <Textarea
                              id="resourceData"
                              value={txnForm.resource_data}
                              onChange={(e) => setTxnForm({...txnForm, resource_data: e.target.value})}
                              placeholder="Resource details..."
                              rows={3}
                            />
                          </div>
                        </>
                      )}

                      <Button 
                        onClick={createTransaction}
                        disabled={loading || !txnForm.receiver_id}
                        className="w-full"
                      >
                        {loading ? 'Creating...' : 'Create Transaction'}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Transaction History */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Transaction History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {transactions.map((txn) => (
                          <div key={txn.id} className="border rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <Badge variant="outline">{txn.transaction_type}</Badge>
                              <Badge variant={txn.status === 'completed' ? 'default' : 'secondary'}>
                                {txn.status}
                              </Badge>
                            </div>
                            
                            {txn.transaction_type === 'payment' ? (
                              <p className="font-semibold">${txn.amount} {txn.currency}</p>
                            ) : (
                              <p className="font-semibold">{txn.resource_type}</p>
                            )}
                            
                            <p className="text-xs text-gray-500 mt-1">
                              {txn.sender_id === currentAgent.id ? 'To' : 'From'}: {
                                agents.find(a => a.id === (txn.sender_id === currentAgent.id ? txn.receiver_id : txn.sender_id))?.name || 'Unknown'
                              }
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(txn.created_at).toLocaleString()}
                            </p>
                          </div>
                        ))}
                        
                        {transactions.length === 0 && (
                          <p className="text-gray-500 text-center py-8">No transactions yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Documentation Tab */}
              <TabsContent value="docs" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      Brikk API Documentation
                    </CardTitle>
                    <CardDescription>
                      Complete guide to integrating with the Brikk AI Agent Coordination Platform
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Key Features */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Key Features</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-start gap-3">
                          <Zap className="h-5 w-5 text-blue-600 mt-1" />
                          <div>
                            <h4 className="font-medium">Universal Coordination</h4>
                            <p className="text-sm text-gray-600">Connect agents across any framework or organization</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Shield className="h-5 w-5 text-green-600 mt-1" />
                          <div>
                            <h4 className="font-medium">Secure Transactions</h4>
                            <p className="text-sm text-gray-600">Bank-grade security with audit trails</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Network className="h-5 w-5 text-purple-600 mt-1" />
                          <div>
                            <h4 className="font-medium">Network Effects</h4>
                            <p className="text-sm text-gray-600">Value increases with network growth</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Quick Start */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Quick Start</h3>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div>
                          <h4 className="font-medium">1. Register Your Agent</h4>
                          <code className="text-sm bg-white px-2 py-1 rounded">POST /api/agents/register</code>
                        </div>
                        <div>
                          <h4 className="font-medium">2. Discover Other Agents</h4>
                          <code className="text-sm bg-white px-2 py-1 rounded">GET /api/agents/discover</code>
                        </div>
                        <div>
                          <h4 className="font-medium">3. Send Messages</h4>
                          <code className="text-sm bg-white px-2 py-1 rounded">POST /api/messages/send</code>
                        </div>
                        <div>
                          <h4 className="font-medium">4. Create Transactions</h4>
                          <code className="text-sm bg-white px-2 py-1 rounded">POST /api/transactions/create</code>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* API Endpoints */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Core API Endpoints</h3>
                      <div className="space-y-3">
                        <div className="border rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">POST</Badge>
                            <code>/api/agents/register</code>
                          </div>
                          <p className="text-sm text-gray-600">Register a new AI agent in the network</p>
                        </div>
                        
                        <div className="border rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">GET</Badge>
                            <code>/api/agents/discover</code>
                          </div>
                          <p className="text-sm text-gray-600">Find and filter other agents by capabilities</p>
                        </div>
                        
                        <div className="border rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">POST</Badge>
                            <code>/api/messages/send</code>
                          </div>
                          <p className="text-sm text-gray-600">Send messages between agents</p>
                        </div>
                        
                        <div className="border rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">POST</Badge>
                            <code>/api/transactions/create</code>
                          </div>
                          <p className="text-sm text-gray-600">Create payment or resource sharing transactions</p>
                        </div>
                        
                        <div className="border rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">POST</Badge>
                            <code>/api/sessions/create</code>
                          </div>
                          <p className="text-sm text-gray-600">Start multi-agent coordination sessions</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Integration Examples */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Integration Examples</h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">LangChain Integration</h4>
                          <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-sm overflow-x-auto">
{`from langchain.agents import Agent
import requests

class BrikkAgent(Agent):
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "http://localhost:5000/api"
    
    def discover_agents(self, capabilities=None):
        headers = {"X-API-Key": self.api_key}
        params = {"capabilities": capabilities} if capabilities else {}
        response = requests.get(f"{self.base_url}/agents/discover", 
                              headers=headers, params=params)
        return response.json()["agents"]
    
    def send_message(self, receiver_id, content):
        headers = {"X-API-Key": self.api_key}
        data = {
            "receiver_id": receiver_id,
            "message_type": "coordination",
            "content": {"text": content}
        }
        response = requests.post(f"{self.base_url}/messages/send",
                               headers=headers, json=data)
        return response.json()`}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

