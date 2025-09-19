import axios from 'axios'

const OPENMIC_API_BASE = 'https://api.openmic.ai/v1'

export interface OpenMicBot {
  uid: string  // OpenMic uses 'uid' not 'id'
  name: string
  description?: string
  prompt: string
  voice?: string
  language?: string
  created_at: string
  updated_at: string
}

export interface CreateBotRequest {
  name: string
  description?: string
  prompt: string
  voice?: string
  language?: string
  webhook_url?: string
  pre_call_webhook_url?: string
  post_call_webhook_url?: string
  function_calls?: Array<{
    name: string
    description: string
    url: string
    method: string
    headers?: Record<string, string>
  }>
}

export class OpenMicAPI {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    }
  }

  async createBot(botData: CreateBotRequest): Promise<OpenMicBot> {
    try {
      console.log('OpenMic API request:', {
        url: `${OPENMIC_API_BASE}/bots`,
        headers: this.getHeaders(),
        data: { ...botData, prompt: botData.prompt?.substring(0, 100) + '...' }
      })
      
      const response = await axios.post(
        `${OPENMIC_API_BASE}/bots`,
        botData,
        { headers: this.getHeaders() }
      )
      
      console.log('OpenMic API response:', response.data)
      return response.data
    } catch (error: any) {
      console.error('OpenMic API error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      })
      throw new Error(`OpenMic API failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`)
    }
  }

  async getBots(): Promise<OpenMicBot[]> {
    try {
      const response = await axios.get(
        `${OPENMIC_API_BASE}/bots`,
        { headers: this.getHeaders() }
      )
      return response.data
    } catch (error) {
      console.error('Error fetching bots:', error)
      throw new Error('Failed to fetch bots')
    }
  }

  async getBot(botUid: string): Promise<OpenMicBot> {
    try {
      const response = await axios.get(
        `${OPENMIC_API_BASE}/bots/${botUid}`,
        { headers: this.getHeaders() }
      )
      return response.data
    } catch (error) {
      console.error('Error fetching bot:', error)
      throw new Error('Failed to fetch bot')
    }
  }

  async updateBot(botUid: string, botData: Partial<CreateBotRequest>): Promise<OpenMicBot> {
    try {
      const response = await axios.put(
        `${OPENMIC_API_BASE}/bots/${botUid}`,
        botData,
        { headers: this.getHeaders() }
      )
      return response.data
    } catch (error) {
      console.error('Error updating bot:', error)
      throw new Error('Failed to update bot')
    }
  }

  async deleteBot(botUid: string): Promise<void> {
    try {
      await axios.delete(
        `${OPENMIC_API_BASE}/bots/${botUid}`,
        { headers: this.getHeaders() }
      )
    } catch (error) {
      console.error('Error deleting bot:', error)
      throw new Error('Failed to delete bot')
    }
  }
}

export const openmicAPI = new OpenMicAPI(process.env.OPENMIC_API_KEY || '')
