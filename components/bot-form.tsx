'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bot } from '@prisma/client'
import { getDomainPrompt, type Domain } from '@/lib/prompts'

interface BotFormProps {
  bot?: Bot
  onSubmit: (data: BotFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export interface BotFormData {
  name: string
  domain: string
  description: string
  prompt: string
}

export default function BotForm({ bot, onSubmit, onCancel, isLoading }: BotFormProps) {
  const [formData, setFormData] = useState<BotFormData>({
    name: bot?.name || '',
    domain: bot?.domain || '',
    description: bot?.description || '',
    prompt: bot?.prompt || ''
  })

  const handleDomainChange = (domain: string) => {
    setFormData(prev => ({
      ...prev,
      domain,
      prompt: getDomainPrompt(domain as Domain)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{bot ? 'Edit Bot' : 'Create New Bot'}</CardTitle>
        <CardDescription>
          {bot ? 'Update your bot configuration' : 'Set up a new AI intake agent for your domain'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Bot Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter bot name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="domain">Domain</Label>
            <Select value={formData.domain} onValueChange={handleDomainChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select a domain" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="medical">Medical</SelectItem>
                <SelectItem value="legal">Legal</SelectItem>
                <SelectItem value="receptionist">Receptionist</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the bot's purpose"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prompt">System Prompt</Label>
            <Textarea
              id="prompt"
              value={formData.prompt}
              onChange={(e) => setFormData(prev => ({ ...prev, prompt: e.target.value }))}
              placeholder="Enter the system prompt for the bot"
              rows={12}
              required
            />
            <p className="text-sm text-muted-foreground">
              The system prompt defines how the bot behaves during conversations. 
              A domain-specific prompt has been pre-filled for you.
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : (bot ? 'Update Bot' : 'Create Bot')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
