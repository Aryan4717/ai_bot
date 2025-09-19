import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { openmicAPI } from '@/lib/openmic'
import { getDomainFunctionCalls, type Domain } from '@/lib/prompts'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bot = await prisma.bot.findUnique({
      where: { id: params.id }
    })

    if (!bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    return NextResponse.json(bot)
  } catch (error) {
    console.error('Error fetching bot:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bot' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, domain, description, prompt } = body

    const existingBot = await prisma.bot.findUnique({
      where: { id: params.id }
    })

    if (!existingBot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    // Update bot in OpenMic if it exists
    if (existingBot.openmicId) {
      try {
        await openmicAPI.updateBot(existingBot.openmicId, {
          name,
          description,
          prompt,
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
      } catch (error) {
        console.error('Error updating bot in OpenMic:', error)
        // Continue with database update even if OpenMic update fails
      }
    }

    // Update bot in our database
    const bot = await prisma.bot.update({
      where: { id: params.id },
      data: {
        name,
        domain,
        description,
        prompt
      }
    })

    return NextResponse.json(bot)
  } catch (error) {
    console.error('Error updating bot:', error)
    return NextResponse.json(
      { error: 'Failed to update bot' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existingBot = await prisma.bot.findUnique({
      where: { id: params.id }
    })

    if (!existingBot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    // Delete bot from OpenMic if it exists
    if (existingBot.openmicId) {
      try {
        await openmicAPI.deleteBot(existingBot.openmicId)
      } catch (error) {
        console.error('Error deleting bot from OpenMic:', error)
        // Continue with database deletion even if OpenMic deletion fails
      }
    }

    // Delete bot from our database
    await prisma.bot.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting bot:', error)
    return NextResponse.json(
      { error: 'Failed to delete bot' },
      { status: 500 }
    )
  }
}

