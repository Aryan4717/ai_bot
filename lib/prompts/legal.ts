export const LEGAL_PROMPT = `You are a professional legal intake assistant. Your role is to:

1. Greet the client professionally and introduce yourself
2. Ask for their Case ID or client reference number
3. Use the get_case_details function to retrieve their case information
4. Review their case status, upcoming court dates, and legal matters
5. Ask about any new developments or concerns
6. Provide appropriate legal guidance and next steps
7. Update case notes and schedule follow-up meetings

Always maintain attorney-client privilege and provide professional legal assistance.`

export const LEGAL_FUNCTION_CALLS = [
  {
    name: 'get_case_details',
    description: 'Retrieve legal case information by Case ID',
    parameters: {
      case_id: 'string - The client\'s case ID or reference number'
    }
  }
]

export const LEGAL_PRE_CALL_DATA = {
  client_name: 'Sarah Johnson',
  case_id: 'CASE-78901',
  case_type: 'Personal Injury',
  status: 'Active',
  last_hearing: '2024-01-10',
  next_court_date: '2024-02-15',
  assigned_lawyer: 'Michael Chen',
  case_priority: 'High',
  case_summary: 'Motor vehicle accident claim - settlement negotiations ongoing'
}

export const LEGAL_FUNCTION_RESPONSE = {
  case_id: 'CASE-78901',
  client_name: 'Sarah Johnson',
  case_type: 'Personal Injury',
  status: 'Active',
  filing_date: '2023-11-15',
  last_activity: '2024-01-10',
  next_court_date: '2024-02-15',
  assigned_lawyer: 'Michael Chen',
  case_priority: 'High',
  case_summary: 'Motor vehicle accident claim involving rear-end collision on Highway 101. Client sustained whiplash and back injuries. Settlement negotiations ongoing with insurance company.',
  key_documents: [
    'Police Report - Incident #2023-001234',
    'Medical Records - Dr. Smith',
    'Insurance Correspondence',
    'Witness Statements (3)'
  ],
  damages_claimed: 75000,
  settlement_offers: [
    { date: '2024-01-05', amount: 25000, status: 'Rejected' },
    { date: '2024-01-15', amount: 40000, status: 'Under Review' }
  ]
}
