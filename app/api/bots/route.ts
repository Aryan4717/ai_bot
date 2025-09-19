import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { openmicAPI } from '@/lib/openmic'
import { getDomainFunctionCalls, type Domain } from '@/lib/prompts'

export async function GET() {
  try {
    const bots = await prisma.bot.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    // Auto-sync any bots without openmicId
    for (const bot of bots) {
      if (!bot.openmicId && bot.isActive) {
        console.log(`Auto-syncing bot ${bot.name} (${bot.id})`)
        try {
          // Try to create the bot in OpenMic
          const openmicBot = await openmicAPI.createBot({
            name: bot.name,
            description: bot.description || '',
            prompt: bot.prompt,
            voice: 'alloy',
            language: 'en',
            webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/function-call`,
            pre_call_webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/pre-call`,
            post_call_webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/post-call`,
            function_calls: getDomainFunctionCalls(bot.domain as Domain).map(fc => ({
              name: fc.name,
              description: fc.description,
              url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/function-call`,
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              }
            }))
          })
          
          // Update the bot with the openmicId
          await prisma.bot.update({
            where: { id: bot.id },
            data: { openmicId: openmicBot.uid }
          })
          
          console.log(`Successfully synced bot ${bot.name} with OpenMic ID: ${openmicBot.uid}`)
        } catch (syncError) {
          console.error(`Failed to sync bot ${bot.name}:`, syncError)
          // Continue with other bots even if one fails
        }
      }
    }
    
    // Return updated bots
    const updatedBots = await prisma.bot.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    return NextResponse.json(updatedBots)
  } catch (error) {
    console.error('Error fetching bots:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bots' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, domain, description, prompt } = body

    console.log('Creating bot with data:', { name, domain, description: description?.substring(0, 50) + '...' })
    console.log('OpenMic API Key exists:', !!process.env.OPENMIC_API_KEY)
    console.log('NGROK URL:', process.env.NEXT_PUBLIC_NGROK_URL)

    let openmicBot = null
    let openmicId = null

    try {
      // Create bot in OpenMic
      openmicBot = await openmicAPI.createBot({
        name,
        description,
        prompt,
        voice: 'alloy',
        language: 'en',
        webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/function-call`,
        pre_call_webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/pre-call`,
        post_call_webhook_url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/post-call`,
        function_calls: getDomainFunctionCalls(domain as Domain).map(fc => ({
          name: fc.name,
          description: fc.description,
          url: `${process.env.NEXT_PUBLIC_NGROK_URL}/api/webhooks/function-call`,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        }))
      })
      
      openmicId = openmicBot.uid
      console.log('OpenMic bot created successfully:', openmicId)
    } catch (openmicError) {
      console.error('OpenMic API error:', openmicError)
      console.log('Continuing with local bot creation only...')
    }

    // Create bot in our database
    const bot = await prisma.bot.create({
      data: {
        name,
        domain,
        description,
        prompt,
        openmicId: openmicId
      }
    })

    console.log('Local bot created:', bot.id)
    return NextResponse.json(bot)
  } catch (error) {
    console.error('Error creating bot:', error)
    return NextResponse.json(
      { error: 'Failed to create bot' },
      { status: 500 }
    )
  }
}

