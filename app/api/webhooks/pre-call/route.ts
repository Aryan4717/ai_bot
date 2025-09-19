import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getDomainPreCallData, type Domain } from '@/lib/prompts'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Pre-call webhook received - Full body:', JSON.stringify(body, null, 2))
    
    // Handle OpenMic's actual data structure
    let actualBotId, actualCallId, actualPhoneNumber
    
    if (body.event === 'call' && body.call) {
      // OpenMic format
      actualBotId = body.call.bot_id
      actualCallId = body.call.sessionId || `call-${Date.now()}`
      actualPhoneNumber = body.call.from_number || 'web_call'
    } else {
      // Legacy format
      const { bot_id, call_id, phone_number, botId, callId, phoneNumber } = body
      actualBotId = bot_id || botId
      actualCallId = call_id || callId
      actualPhoneNumber = phone_number || phoneNumber
    }

    console.log('Pre-call webhook received:', { actualBotId, actualCallId, actualPhoneNumber })

    // Find the bot in our database
    const bot = await prisma.bot.findFirst({
      where: { 
        OR: [
          { openmicId: actualBotId },
          { id: actualBotId }
        ]
      }
    })

    if (!bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    // Generate domain-specific pre-call data
    const preCallData = getDomainPreCallData(bot.domain as Domain)

    // Store pre-call data in call log
    await prisma.callLog.upsert({
      where: { callId: actualCallId },
      update: {
        preCallData: JSON.stringify(preCallData),
        status: 'in_progress'
      },
      create: {
        callId: actualCallId,
        botId: bot.id,
        status: 'in_progress',
        preCallData: JSON.stringify(preCallData)
      }
    })

    return NextResponse.json({
      success: true,
      data: preCallData,
      message: `Pre-call data prepared for ${bot.domain} domain`
    })

  } catch (error) {
    console.error('Pre-call webhook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
