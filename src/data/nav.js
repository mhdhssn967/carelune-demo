import { LayoutDashboard, Users, UserCog, Stethoscope, ClipboardList, ShieldCheck } from 'lucide-react'

export const ROLES = {
  admin: {
    label: 'Super Admin',
    user: 'Dr. Sarah Wilson',
    nav: [
      ['dashboard', 'Dashboard', LayoutDashboard],
      ['seniors', 'Seniors', UserCog],
      ['doctors', 'Operational Doctors', Stethoscope],
      ['patients', 'Patients', Users],
      ['care-plans', 'Care Plans', ClipboardList],
      ['audit-logs', 'Onboarding & Audit', ShieldCheck],
    ],
  },
  senior: {
    label: 'Senior Medical Professional',
    user: 'Dr. Michael Thomas',
    nav: [
      ['dashboard', 'Dashboard', LayoutDashboard],
      ['doctors', 'My Doctors', Stethoscope],
      ['patients', 'My Patients', Users],
    ],
  },
  doctor: {
    label: 'Operational Doctor',
    user: 'Dr. Rahul Menon',
    nav: [
      ['dashboard', 'Dashboard', LayoutDashboard],
      ['patients', 'My Patients', Users],
      ['care-plans', 'Care Plans', ClipboardList],
    ],
  },
  patient: {
    label: 'Patient',
    user: 'John Mathew',
    patientId: 'CL-1001',
    nav: [
      ['dashboard', 'My Overview', LayoutDashboard],
      ['care-plans', 'My Care Plan', ClipboardList],
    ],
  },
}
