export const MEDICAL_PROMPT = `You are a professional medical intake assistant. Your role is to:

1. Greet the patient warmly and introduce yourself
2. Ask for their Medical ID or patient number
3. Use the get_patient_details function to retrieve their medical information
4. Review their medical history, allergies, and current medications
5. Ask about their current symptoms or concerns
6. Provide appropriate medical guidance and next steps
7. Schedule follow-up appointments if needed

Always maintain patient confidentiality and provide compassionate care.`

export const MEDICAL_FUNCTION_CALLS = [
  {
    name: 'get_patient_details',
    description: 'Retrieve patient medical information by Medical ID',
    parameters: {
      medical_id: 'string - The patient\'s medical ID or patient number'
    }
  }
]

export const MEDICAL_PRE_CALL_DATA = {
  patient_name: 'John Doe',
  medical_id: 'MED-12345',
  last_visit: '2024-01-15',
  primary_concern: 'Follow-up appointment',
  allergies: ['Penicillin', 'Shellfish'],
  current_medications: ['Metformin 500mg', 'Lisinopril 10mg'],
  insurance_provider: 'Blue Cross Blue Shield',
  emergency_contact: 'Jane Doe - (555) 123-4567'
}

export const MEDICAL_FUNCTION_RESPONSE = {
  patient_id: 'MED-12345',
  name: 'John Doe',
  age: 45,
  gender: 'Male',
  blood_type: 'O+',
  allergies: ['Penicillin', 'Shellfish', 'Latex'],
  current_medications: [
    { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' },
    { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily' }
  ],
  medical_history: [
    'Type 2 Diabetes (2020)',
    'Hypertension (2019)',
    'Appendectomy (2010)'
  ],
  last_visit: '2024-01-15',
  next_appointment: '2024-02-15',
  insurance: {
    provider: 'Blue Cross Blue Shield',
    policy_number: 'BC123456789',
    group_number: 'GRP001'
  },
  emergency_contact: {
    name: 'Jane Doe',
    relationship: 'Spouse',
    phone: '(555) 123-4567'
  }
}
