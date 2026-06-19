export const INITIAL_DEPARTMENTS = ['Engineering', 'Human Resources', 'Sales', 'Operations']

export const INITIAL_TRAININGS = [
  { id: 't1', name: 'Fire Safety', hasExpiry: true },
  { id: 't2', name: 'GDPR Compliance', hasExpiry: true },
  { id: 't3', name: 'Company Onboarding', hasExpiry: false },
  { id: 't4', name: 'First Aid', hasExpiry: true },
]

export const INITIAL_COLLEAGUES = [
  {
    id: 'c1',
    name: 'Alice Johnson',
    department: 'Engineering',
    trainings: [
      { id: 'r1', trainingId: 't1', dateCompleted: '2023-01-15', expiryDate: '2024-01-15' },
      { id: 'r2', trainingId: 't3', dateCompleted: '2022-06-01', expiryDate: null },
    ],
  },
  {
    id: 'c2',
    name: 'Bob Smith',
    department: 'Sales',
    trainings: [
      { id: 'r3', trainingId: 't2', dateCompleted: '2023-11-01', expiryDate: '2024-11-01' },
      { id: 'r4', trainingId: 't1', dateCompleted: '2023-05-10', expiryDate: '2026-05-10' },
    ],
  },
  {
    id: 'c3',
    name: 'Charlie Davis',
    department: 'Human Resources',
    trainings: [
      { id: 'r5', trainingId: 't3', dateCompleted: '2021-03-12', expiryDate: null },
      { id: 'r6', trainingId: 't4', dateCompleted: '2022-08-20', expiryDate: '2025-08-20' },
    ],
  },
]
