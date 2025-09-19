'use client'

import { useState } from 'react'
import { Bot } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, getDomainColor } from '@/lib/utils'
import { Edit, Trash2, Phone, Eye } from 'lucide-react'

interface BotListProps {
  bots: Bot[]
  onEdit: (bot: Bot) => void
  onDelete: (botId: string) => void
  onViewLogs: (botId: string) => void
}

export default function BotList({ bots, onEdit, onDelete, onViewLogs }: BotListProps) {
  const [deletingBot, setDeletingBot] = useState<string | null>(null)

  const handleDelete = async (botId: string) => {
    if (confirm('Are you sure you want to delete this bot? This action cannot be undone.')) {
      setDeletingBot(botId)
      try {
        await onDelete(botId)
      } finally {
        setDeletingBot(null)
      }
    }
  }

  if (bots.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Phone className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No bots created yet</h3>
          <p className="text-muted-foreground text-center">
            Create your first AI intake agent to get started with automated conversations.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {bots.map((bot) => (
        <Card key={bot.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">{bot.name}</CardTitle>
                <CardDescription>{bot.description}</CardDescription>
              </div>
              <Badge className={getDomainColor(bot.domain)}>
                {bot.domain}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                <p><strong>OpenMic ID:</strong> {bot.openmicId || 'Not synced'}</p>
                <p><strong>Status:</strong> {bot.isActive ? 'Active' : 'Inactive'}</p>
                <p><strong>Created:</strong> {formatDate(bot.createdAt)}</p>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(bot)}
                  className="flex-1"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onViewLogs(bot.id)}
                  className="flex-1"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Logs
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(bot.id)}
                  disabled={deletingBot === bot.id}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
