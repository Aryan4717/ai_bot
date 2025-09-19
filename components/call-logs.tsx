'use client'

import { useState } from 'react'
import { CallLog } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatDuration, getStatusColor } from '@/lib/utils'
import { Phone, Clock, FileText, ChevronDown, ChevronUp } from 'lucide-react'

interface CallLogsProps {
  callLogs: CallLog[]
  botName: string
}

export default function CallLogs({ callLogs, botName }: CallLogsProps) {
  const [expandedLog, setExpandedLog] = useState<string | null>(null)

  const toggleExpanded = (logId: string) => {
    setExpandedLog(expandedLog === logId ? null : logId)
  }

  const parseJsonData = (jsonString: string | null) => {
    if (!jsonString) return null
    try {
      return JSON.parse(jsonString)
    } catch {
      return null
    }
  }

  if (callLogs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Phone className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No call logs yet</h3>
          <p className="text-muted-foreground text-center">
            Call logs will appear here once you start testing your bot with OpenMic.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Call Logs - {botName}</h2>
        <Badge variant="outline">
          {callLogs.length} {callLogs.length === 1 ? 'call' : 'calls'}
        </Badge>
      </div>

      {callLogs.map((log) => {
        const preCallData = parseJsonData(log.preCallData)
        const postCallData = parseJsonData(log.postCallData)
        const functionCalls = parseJsonData(log.functionCalls)
        const metadata = parseJsonData(log.metadata)

        return (
          <Card key={log.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">Call {log.callId.slice(-8)}</CardTitle>
                  <CardDescription>
                    {formatDate(log.createdAt)} • {log.duration ? formatDuration(log.duration) : 'No duration'}
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(log.status)}>
                    {log.status}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleExpanded(log.id)}
                  >
                    {expandedLog === log.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>

            {expandedLog === log.id && (
              <CardContent className="space-y-4">
                {/* Transcript */}
                {log.transcript && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      Transcript
                    </h4>
                    <div className="bg-muted p-3 rounded-md text-sm">
                      {log.transcript}
                    </div>
                  </div>
                )}

                {/* Pre-call Data */}
                {preCallData && (
                  <div>
                    <h4 className="font-semibold mb-2">Pre-call Data</h4>
                    <div className="bg-green-50 p-3 rounded-md text-sm">
                      <pre className="whitespace-pre-wrap">
                        {JSON.stringify(preCallData, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Function Calls */}
                {functionCalls && functionCalls.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Function Calls</h4>
                    <div className="space-y-2">
                      {functionCalls.map((call: any, index: number) => (
                        <div key={index} className="bg-blue-50 p-3 rounded-md text-sm">
                          <div className="font-medium mb-1">
                            {call.function_name} ({call.timestamp})
                          </div>
                          <div className="text-muted-foreground mb-2">
                            Parameters: {JSON.stringify(call.parameters, null, 2)}
                          </div>
                          <div>
                            <strong>Result:</strong>
                            <pre className="whitespace-pre-wrap mt-1">
                              {JSON.stringify(call.result, null, 2)}
                            </pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Post-call Data */}
                {postCallData && (
                  <div>
                    <h4 className="font-semibold mb-2">Post-call Data</h4>
                    <div className="bg-purple-50 p-3 rounded-md text-sm">
                      <pre className="whitespace-pre-wrap">
                        {JSON.stringify(postCallData, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Metadata */}
                {metadata && (
                  <div>
                    <h4 className="font-semibold mb-2">Metadata</h4>
                    <div className="bg-gray-50 p-3 rounded-md text-sm">
                      <pre className="whitespace-pre-wrap">
                        {JSON.stringify(metadata, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
