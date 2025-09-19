import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getDomainFunctionResponse, type Domain } from '@/lib/prompts'

export async function GET() {
  return NextResponse.json({ 
    status: 'Function call webhook is active',
    timestamp: new Date().toISOString(),
    message: 'This endpoint is ready to receive function calls from OpenMic'
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('=== FUNCTION CALL WEBHOOK RECEIVED ===')
    console.log('Timestamp:', new Date().toISOString())
    console.log('Full request body:', JSON.stringify(body, null, 2))
    console.log('Request headers:', Object.fromEntries(request.headers.entries()))
    console.log('Request URL:', request.url)
    console.log('Request method:', request.method)
    
    // Handle OpenMic's actual request format
    let bot_id, call_id, function_name, parameters
    
    if (body.bot_id && body.call_id && body.function_name && body.parameters) {
      // Standard format
      bot_id = body.bot_id
      call_id = body.call_id
      function_name = body.function_name
      parameters = body.parameters
    } else if (body.medical_id || body.case_id) {
      // OpenMic's actual format - extract from body
      bot_id = body.bot_id
      call_id = body.call_id || `call-${Date.now()}`
      function_name = body.medical_id ? 'get-medical-data' : 'get_case_details'
      parameters = body.medical_id ? { medical_id: body.medical_id } : { case_id: body.case_id }
    } else {
      // Fallback - try to extract from body
      bot_id = body.bot_id
      call_id = body.call_id || `call-${Date.now()}`
      function_name = body.function_name || 'get-medical-data'
      parameters = body.parameters || body
      
      // If we have medical_id in the root body, use it
      if (body.medical_id && !parameters.medical_id) {
        parameters = { medical_id: body.medical_id }
      }
    }

    console.log('Function call webhook received:', { 
      bot_id, 
      call_id, 
      function_name, 
      parameters,
      fullBody: body
    })

    // Find the bot in our database - smart lookup
    let bot = null
    
    if (bot_id) {
      // Try to find by openmicId first
      console.log('Looking for bot with openmicId:', bot_id)
      bot = await prisma.bot.findFirst({
        where: { 
          openmicId: bot_id
        }
      })
    }
    
    // If not found by openmicId, try to find by function type
    if (!bot && function_name) {
      console.log('Bot not found by openmicId, trying to find by function type:', function_name)
      
      if (function_name === 'get_patient_details' || function_name === 'get-medical-data' || body.medical_id) {
        // Look for medical bot
        bot = await prisma.bot.findFirst({
          where: { 
            domain: 'medical',
            isActive: true
          }
        })
        console.log('Found medical bot:', bot ? { id: bot.id, name: bot.name } : 'null')
      } else if (function_name === 'get_case_details' || body.case_id) {
        // Look for legal bot
        bot = await prisma.bot.findFirst({
          where: { 
            domain: 'legal',
            isActive: true
          }
        })
        console.log('Found legal bot:', bot ? { id: bot.id, name: bot.name } : 'null')
      }
    }
    
    // If still not found, try any active bot
    if (!bot) {
      console.log('No specific bot found, trying any active bot')
      bot = await prisma.bot.findFirst({
        where: { 
          isActive: true
        }
      })
    }

    console.log('Final bot found:', bot ? { id: bot.id, name: bot.name, domain: bot.domain } : 'null')

    if (!bot) {
      console.log('No active bots found in database')
      return NextResponse.json({ error: 'No active bots found' }, { status: 404 })
    }

    // Get domain-specific function response
    console.log('Getting function response for domain:', bot.domain)
    const functionResult = getDomainFunctionResponse(bot.domain as Domain)
    console.log('Function result:', functionResult)

    // Store function call result in call log (only if call_id is valid)
    if (call_id && call_id !== 'undefined') {
      try {
        const existingCallLog = await prisma.callLog.findUnique({
          where: { callId: call_id }
        })

        if (existingCallLog) {
          const existingFunctionCalls = existingCallLog.functionCalls 
            ? JSON.parse(existingCallLog.functionCalls) 
            : []
          
          existingFunctionCalls.push({
            function_name,
            parameters,
            result: functionResult,
            timestamp: new Date().toISOString()
          })

          await prisma.callLog.update({
            where: { callId: call_id },
            data: {
              functionCalls: JSON.stringify(existingFunctionCalls)
            }
          })
        }
      } catch (dbError) {
        console.log('Database error (non-critical):', dbError)
        // Continue execution even if database update fails
      }
    }

    return NextResponse.json({
      success: true,
      data: functionResult,
      message: `Function ${function_name} executed successfully`
    })

  } catch (error) {
    console.error('Function call webhook error:', error)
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
