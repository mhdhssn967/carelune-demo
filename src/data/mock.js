const P = (id, name, age, senior, doctor, status, last) => ({ id, name, age, senior, doctor, status, last })

export const patients = [
  P('CL-1001', 'John Mathew', 68, 'Dr. Sarah Wilson', 'Dr. Rahul Menon', 'Active', 'Dec 6, 2026'),
  P('CL-1002', 'Mary Thomas', 74, 'Dr. Michael Thomas', 'Dr. Anjali Nair', 'Under Observation', 'Dec 7, 2026'),
  P('CL-1003', 'George Joseph', 71, 'Dr. Emily Joseph', 'Dr. David Mathew', 'Critical Attention', 'Dec 8, 2026'),
  P('CL-1004', 'Elizabeth Varghese', 79, 'Dr. Sarah Wilson', 'Dr. Neha Thomas', 'Active', 'Dec 5, 2026'),
  P('CL-1005', 'Thomas Abraham', 66, 'Dr. Michael Thomas', 'Dr. Arjun Kumar', 'Active', 'Dec 7, 2026'),
  P('CL-1006', 'Susan Philip', 72, 'Dr. Emily Joseph', 'Dr. Rahul Menon', 'Discharged', 'Nov 28, 2026'),
  P('CL-1007', 'Joseph George', 81, 'Dr. Sarah Wilson', 'Dr. Anjali Nair', 'Under Observation', 'Dec 8, 2026'),
  P('CL-1008', 'Anna Mathew', 63, 'Dr. Michael Thomas', 'Dr. David Mathew', 'Active', 'Dec 6, 2026'),
]

export const seniors = [
  { id: 'SN-101', name: 'Dr. Sarah Wilson', specialty: 'Geriatric Medicine', status: 'Active' },
  { id: 'SN-102', name: 'Dr. Michael Thomas', specialty: 'Internal Medicine', status: 'Active' },
  { id: 'SN-103', name: 'Dr. Emily Joseph', specialty: 'Cardiology & Rehab', status: 'Active' },
]

export const doctors = [
  { id: 'DR-201', name: 'Dr. Rahul Menon', senior: 'Dr. Sarah Wilson', specialty: 'Post-Surgical Care', status: 'Available' },
  { id: 'DR-202', name: 'Dr. Anjali Nair', senior: 'Dr. Michael Thomas', specialty: 'Chronic Care', status: 'On Visit' },
  { id: 'DR-203', name: 'Dr. David Mathew', senior: 'Dr. Michael Thomas', specialty: 'Physiotherapy', status: 'Available' },
  { id: 'DR-204', name: 'Dr. Neha Thomas', senior: 'Dr. Sarah Wilson', specialty: 'Palliative Care', status: 'Available' },
  { id: 'DR-205', name: 'Dr. Arjun Kumar', senior: 'Dr. Michael Thomas', specialty: 'General Practice', status: 'On Visit' },
]

export const kpis = [
  ['Active Patients', 248, '+12 this month', 'Users'],
  ['Senior Professionals', 12, '3 on leave', 'UserCog'],
  ['Operational Doctors', 36, '92% available', 'Stethoscope'],
  ["Today's Home Visits", 42, '28 completed', 'Home'],
  ['Pending Care Tasks', 18, '5 overdue', 'ListChecks'],
]

const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const careSeries = {
  Monthly: m.map((x, i) => ({ x, patients: 150 + i * 9 + (i % 3) * 6, activities: 420 + i * 38 + (i % 4) * 25 })),
  Weekly: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((x, i) => ({ x, patients: 232 + i * 3, activities: 310 + i * 22 })),
  Daily: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x, i) => ({ x, patients: 240 + (i % 3) * 4, activities: 38 + i * 5 })),
  Yearly: ['2023', '2024', '2025', '2026'].map((x, i) => ({ x, patients: 90 + i * 55, activities: 1800 + i * 1500 })),
}

export const distribution = [
  { name: 'Active', value: 148, c: '#91C9C3' },
  { name: 'Under Observation', value: 61, c: '#DDAFC3' },
  { name: 'Critical Attention', value: 19, c: '#E8A0A0' },
  { name: 'Discharged', value: 20, c: '#D4D4DE' },
]

export const alerts = [
  ['warn', 'Patient visit overdue', 'George Joseph · 2 hrs late'],
  ['warn', 'Care checklist incomplete', 'Mary Thomas · 3 items left'],
  ['err', 'Visit report not submitted', 'Dr. David Mathew'],
  ['warn', 'Patient progress requires review', 'Joseph George'],
  ['ok', 'New patient registration', 'Anna Mathew onboarded'],
]

export const activity = [
  ['Dr. Rahul Menon', 'completed a patient visit', '10 min ago'],
  ['Dr. Sarah Wilson', 'updated a care plan', '45 min ago'],
  ['Admin', 'registered a new patient', '1 hr ago'],
  ['Dr. Anjali Nair', 'updated patient vitals', '2 hrs ago'],
  ['Dr. Emily Joseph', 'assigned a doctor to a new patient', '3 hrs ago'],
]

export const visits = [
  ['09:00', 'John Mathew', 'Dr. Rahul Menon', 'Post-surgical check', 'Completed'],
  ['11:30', 'Mary Thomas', 'Dr. Anjali Nair', 'Medication review', 'In Progress'],
  ['14:00', 'George Joseph', 'Dr. David Mathew', 'Physiotherapy', 'Scheduled'],
  ['16:30', 'Susan Philip', 'Dr. Rahul Menon', 'Follow-up', 'Scheduled'],
]
