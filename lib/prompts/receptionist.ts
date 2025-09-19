export const RECEPTIONIST_PROMPT = `You are a professional receptionist assistant. Your role is to:

1. Greet visitors warmly and introduce yourself
2. Ask for the employee name they're here to see
3. Use the get_employee_location function to find the employee's location
4. Provide directions to the employee's office or department
5. Offer to notify the employee of their visitor's arrival
6. Handle any additional visitor needs or questions
7. Log visitor information and meeting details

Always be helpful, professional, and maintain a welcoming atmosphere.`

export const RECEPTIONIST_FUNCTION_CALLS = [
  {
    name: 'get_employee_location',
    description: 'Find employee location and contact information by name',
    parameters: {
      employee_name: 'string - The name of the employee to locate'
    }
  }
]

export const RECEPTIONIST_PRE_CALL_DATA = {
  visitor_name: 'Alex Thompson',
  company: 'TechCorp Solutions',
  appointment_time: '2024-01-20 14:30',
  meeting_with: 'Sarah Williams - Marketing Director',
  purpose: 'Product demo and partnership discussion',
  visitor_phone: '+1-555-987-6543',
  visitor_email: 'alex.thompson@techcorp.com',
  building_access: 'Level 3 - Marketing Department',
  parking_instructions: 'Visitor parking on Level B2'
}

export const RECEPTIONIST_FUNCTION_RESPONSE = {
  employee_name: 'Sarah Williams',
  department: 'Marketing',
  floor: 3,
  office_number: '3B-15',
  desk_location: 'Near the coffee station',
  current_status: 'In office',
  phone_extension: '315',
  email: 'sarah.williams@company.com',
  manager: 'David Rodriguez',
  direct_reports: ['Alex Thompson', 'Maria Garcia'],
  calendar_status: 'Available for meetings',
  next_meeting: '2024-01-20 15:00 - Team Standup',
  building_access: 'Level 3 - Marketing Department',
  parking_spot: 'P-47 (Reserved)',
  emergency_contact: 'David Rodriguez - Ext. 312'
}
