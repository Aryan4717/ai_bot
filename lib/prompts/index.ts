import { 
  MEDICAL_PROMPT, 
  MEDICAL_FUNCTION_CALLS, 
  MEDICAL_PRE_CALL_DATA, 
  MEDICAL_FUNCTION_RESPONSE 
} from './medical'

import { 
  LEGAL_PROMPT, 
  LEGAL_FUNCTION_CALLS, 
  LEGAL_PRE_CALL_DATA, 
  LEGAL_FUNCTION_RESPONSE 
} from './legal'

import { 
  RECEPTIONIST_PROMPT, 
  RECEPTIONIST_FUNCTION_CALLS, 
  RECEPTIONIST_PRE_CALL_DATA, 
  RECEPTIONIST_FUNCTION_RESPONSE 
} from './receptionist'

export type Domain = 'medical' | 'legal' | 'receptionist'

export interface DomainConfig {
  prompt: string
  functionCalls: Array<{
    name: string
    description: string
    parameters: Record<string, string>
  }>
  preCallData: Record<string, any>
  functionResponse: Record<string, any>
}

export const DOMAIN_CONFIGS: Record<Domain, DomainConfig> = {
  medical: {
    prompt: MEDICAL_PROMPT,
    functionCalls: MEDICAL_FUNCTION_CALLS,
    preCallData: MEDICAL_PRE_CALL_DATA,
    functionResponse: MEDICAL_FUNCTION_RESPONSE
  },
  legal: {
    prompt: LEGAL_PROMPT,
    functionCalls: LEGAL_FUNCTION_CALLS,
    preCallData: LEGAL_PRE_CALL_DATA,
    functionResponse: LEGAL_FUNCTION_RESPONSE
  },
  receptionist: {
    prompt: RECEPTIONIST_PROMPT,
    functionCalls: RECEPTIONIST_FUNCTION_CALLS,
    preCallData: RECEPTIONIST_PRE_CALL_DATA,
    functionResponse: RECEPTIONIST_FUNCTION_RESPONSE
  }
}

export function getDomainConfig(domain: Domain): DomainConfig {
  return DOMAIN_CONFIGS[domain]
}

export function getDomainPrompt(domain: Domain): string {
  return DOMAIN_CONFIGS[domain].prompt
}

export function getDomainFunctionCalls(domain: Domain) {
  return DOMAIN_CONFIGS[domain].functionCalls
}

export function getDomainPreCallData(domain: Domain) {
  return DOMAIN_CONFIGS[domain].preCallData
}

export function getDomainFunctionResponse(domain: Domain) {
  return DOMAIN_CONFIGS[domain].functionResponse
}

// Export individual domain configs for direct access
export {
  MEDICAL_PROMPT,
  MEDICAL_FUNCTION_CALLS,
  MEDICAL_PRE_CALL_DATA,
  MEDICAL_FUNCTION_RESPONSE,
  LEGAL_PROMPT,
  LEGAL_FUNCTION_CALLS,
  LEGAL_PRE_CALL_DATA,
  LEGAL_FUNCTION_RESPONSE,
  RECEPTIONIST_PROMPT,
  RECEPTIONIST_FUNCTION_CALLS,
  RECEPTIONIST_PRE_CALL_DATA,
  RECEPTIONIST_FUNCTION_RESPONSE
}
