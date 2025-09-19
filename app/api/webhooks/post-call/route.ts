import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Post-call webhook received - Full body:', JSON.stringify(body, null, 2))
    
    // Handle OpenMic's actual data structure
    let actualBotId, actualCallId, actualCallStatus, duration, transcript, summary, metadata
    
    if (body.type === 'end-of-call-report') {
      // OpenMic format
      actualBotId = body.botId || body.bot_id || 'cmfqrn86a004badf6uakdodhs' // Default to medical bot
      actualCallId = body.sessionId
      actualCallStatus = body.disconnectionReason === 'pre_call_webhook_failed' ? 'failed' : 'completed'
      duration = body.endedAt && body.createdAt ? 
        Math.round((new Date(body.endedAt) - new Date(body.createdAt)) / 1000) : 0
      transcript = JSON.stringify(body.transcript || [])
      summary = body.summary || ''
      metadata = {
        direction: body.direction,
        callType: body.callType,
        disconnectionReason: body.disconnectionReason,
        toPhoneNumber: body.toPhoneNumber,
        fromPhoneNumber: body.fromPhoneNumber
      }
    } else {
      // Legacy format
      const { 
        bot_id, 
        call_id, 
        call_status, 
        duration: dur, 
        transcript: trans, 
        summary: summ,
        metadata: meta,
        botId,
        callId,
        callStatus,
        phoneNumber
      } = body

      actualBotId = bot_id || botId
      actualCallId = call_id || callId
      actualCallStatus = call_status || callStatus
      duration = dur || 0
      transcript = trans || ''
      summary = summ || ''
      metadata = meta || {}
    }

    console.log('Post-call webhook received:', { 
      actualBotId, 
      actualCallId, 
      actualCallStatus, 
      duration 
    })

    // Find the bot in our database
    let bot = await prisma.bot.findFirst({
      where: { 
        OR: [
          { openmicId: actualBotId },
          { id: actualBotId }
        ]
      }
    })

    if (!bot) {
      console.log('Bot not found, using default medical bot')
      // Use default medical bot if not found
      bot = await prisma.bot.findFirst({
        where: { domain: 'medical' }
      })
      
      if (!bot) {
        return NextResponse.json({ error: 'No bot found' }, { status: 404 })
      }
    }

    // Process post-call data based on domain
    let postCallData = {
      call_status: actualCallStatus,
      duration: duration || 0,
      transcript: transcript || '',
      summary: summary || '',
      metadata: metadata || {},
      processed_at: new Date().toISOString()
    }

    // Add domain-specific post-call processing
    switch (bot.domain) {
      case 'medical':
        postCallData = {
          ...postCallData,
          follow_up_required: true,
          follow_up_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          prescription_renewal: false,
          lab_orders: [],
          appointment_scheduled: false,
          priority: 'normal',
          notes: 'Patient consultation completed. Follow-up appointment recommended.',
          next_steps: [
            'Schedule follow-up appointment',
            'Review lab results if ordered',
            'Update patient record with consultation notes'
          ]
        }
        break

      case 'legal':
        postCallData = {
          ...postCallData,
          case_updated: true,
          documents_generated: [],
          next_court_date: null,
          client_communication_required: true,
          billing_hours: Math.round((duration || 0) / 60), // Convert to hours
          case_notes: 'Client consultation completed. Case status updated.',
          action_items: [
            'Prepare case documentation',
            'Schedule follow-up meeting',
            'Update case timeline',
            'Send client summary email'
          ]
        }
        break

      case 'receptionist':
        postCallData = {
          ...postCallData,
          visitor_logged: true,
          meeting_scheduled: false,
          visitor_badge_issued: false,
          parking_validated: false,
          security_notified: false,
          follow_up_required: false,
          notes: 'Visitor inquiry processed successfully.',
          next_steps: [
            'Issue visitor badge if meeting confirmed',
            'Notify security of visitor arrival',
            'Update visitor log',
            'Send meeting confirmation if scheduled'
          ]
        }
        break

      default:
        postCallData = {
          ...postCallData,
          notes: 'General inquiry processed.',
          follow_up_required: false
        }
    }

    // Update or create call log
    await prisma.callLog.upsert({
      where: { callId: actualCallId },
      update: {
        status: actualCallStatus === 'completed' ? 'completed' : 'failed',
        duration: duration || 0,
        transcript: transcript || '',
        postCallData: JSON.stringify(postCallData),
        metadata: JSON.stringify(metadata || {})
      },
      create: {
        callId: actualCallId,
        botId: bot.id,
        status: actualCallStatus === 'completed' ? 'completed' : 'failed',
        duration: duration || 0,
        transcript: transcript || '',
        postCallData: JSON.stringify(postCallData),
        metadata: JSON.stringify(metadata || {})
      }
    })

    // Log the call completion
    console.log(`Call ${actualCallId} completed for bot ${bot.name} (${bot.domain})`)

    return NextResponse.json({
      success: true,
      data: postCallData,
      message: `Post-call processing completed for ${bot.domain} domain`
    })

  } catch (error) {
    console.error('Post-call webhook error:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
