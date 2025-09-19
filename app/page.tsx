'use client'

import { useState, useEffect } from 'react'
import { Bot } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import BotForm from '@/components/bot-form'
import BotList from '@/components/bot-list'
import CallLogs from '@/components/call-logs'
import { Plus, ArrowLeft } from 'lucide-react'

type ViewMode = 'list' | 'create' | 'edit' | 'logs'

export default function HomePage() {
  const [bots, setBots] = useState<Bot[]>([])
  const [callLogs, setCallLogs] = useState<any[]>([])
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchBots()
  }, [])

  const fetchBots = async () => {
    try {
      const response = await fetch('/api/bots')
      const data = await response.json()
      setBots(data)
    } catch (error) {
      console.error('Error fetching bots:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCallLogs = async (botId: string) => {
    try {
      const response = await fetch(`/api/bots/${botId}/call-logs`)
      const data = await response.json()
      setCallLogs(data)
    } catch (error) {
      console.error('Error fetching call logs:', error)
    }
  }

  const handleCreateBot = async (formData: any) => {
    try {
      const response = await fetch('/api/bots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await fetchBots()
        setViewMode('list')
      } else {
        const error = await response.json()
        alert(`Error creating bot: ${error.error}`)
      }
    } catch (error) {
      console.error('Error creating bot:', error)
      alert('Failed to create bot')
    }
  }

  const handleUpdateBot = async (formData: any) => {
    if (!selectedBot) return

    try {
      const response = await fetch(`/api/bots/${selectedBot.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await fetchBots()
        setViewMode('list')
        setSelectedBot(null)
      } else {
        const error = await response.json()
        alert(`Error updating bot: ${error.error}`)
      }
    } catch (error) {
      console.error('Error updating bot:', error)
      alert('Failed to update bot')
    }
  }

  const handleDeleteBot = async (botId: string) => {
    try {
      const response = await fetch(`/api/bots/${botId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchBots()
      } else {
        const error = await response.json()
        alert(`Error deleting bot: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting bot:', error)
      alert('Failed to delete bot')
    }
  }

  const handleEditBot = (bot: Bot) => {
    setSelectedBot(bot)
    setViewMode('edit')
  }

  const handleViewLogs = async (botId: string) => {
    const bot = bots.find(b => b.id === botId)
    if (bot) {
      setSelectedBot(bot)
      await fetchCallLogs(botId)
      setViewMode('logs')
    }
  }

  const handleCancel = () => {
    setViewMode('list')
    setSelectedBot(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading bots...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {viewMode === 'list' && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">AI Intake Agents</h1>
              <p className="text-muted-foreground">
                Manage your domain-specific AI agents and view call logs
              </p>
            </div>
            <Button onClick={() => setViewMode('create')}>
              <Plus className="h-4 w-4 mr-2" />
              Create Bot
            </Button>
          </div>

          <BotList
            bots={bots}
            onEdit={handleEditBot}
            onDelete={handleDeleteBot}
            onViewLogs={handleViewLogs}
          />
        </>
      )}

      {viewMode === 'create' && (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Bots
            </Button>
            <h1 className="text-3xl font-bold">Create New Bot</h1>
          </div>
          <BotForm
            onSubmit={handleCreateBot}
            onCancel={handleCancel}
          />
        </div>
      )}

      {viewMode === 'edit' && selectedBot && (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Bots
            </Button>
            <h1 className="text-3xl font-bold">Edit Bot</h1>
          </div>
          <BotForm
            bot={selectedBot}
            onSubmit={handleUpdateBot}
            onCancel={handleCancel}
          />
        </div>
      )}

      {viewMode === 'logs' && selectedBot && (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Bots
            </Button>
            <h1 className="text-3xl font-bold">Call Logs</h1>
          </div>
          <CallLogs
            callLogs={callLogs}
            botName={selectedBot.name}
          />
        </div>
      )}

      {/* Webhook URLs Info */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Webhook Configuration</CardTitle>
          <CardDescription>
            Configure these URLs in your OpenMic dashboard for webhook integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <strong>Pre-call Webhook:</strong>
            <code className="block bg-muted p-2 rounded mt-1 text-sm">
              {process.env.NEXT_PUBLIC_NGROK_URL || 'YOUR_NGROK_URL'}/api/webhooks/pre-call
            </code>
          </div>
          <div>
            <strong>Function Call Webhook:</strong>
            <code className="block bg-muted p-2 rounded mt-1 text-sm">
              {process.env.NEXT_PUBLIC_NGROK_URL || 'YOUR_NGROK_URL'}/api/webhooks/function-call
            </code>
          </div>
          <div>
            <strong>Post-call Webhook:</strong>
            <code className="block bg-muted p-2 rounded mt-1 text-sm">
              {process.env.NEXT_PUBLIC_NGROK_URL || 'YOUR_NGROK_URL'}/api/webhooks/post-call
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
