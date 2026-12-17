/**
 * Security Rules Specification Verification Tests (Dirty Dozen)
 * Intended for execution with @firebase/rules-unit-testing against the local Firestore emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

const VALID_BASE_INQUIRY = {
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+91 98765 43210',
  role: 'Working Professional',
  program: 'Agentic AI and Workflow Automation',
  message: 'Interested in the upcoming cohort schedule and corporate modules.',
  consent: true,
  source: 'pocketacademy.live',
  status: 'new',
};

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Ghost Field Injection on Create',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, isAdmin: true },
  },
  {
    id: 2,
    name: 'Unauthenticated PII Read (get)',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unauthenticated PII List (list)',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-Admin Authenticated Read',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Email Spoofing (Unverified Admin Email)',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Consent Bypass (consent: false)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, consent: false },
  },
  {
    id: 7,
    name: 'Status Shortcutting on Create',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, status: 'resolved' },
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 9,
    name: 'Resource Poisoning (Oversized Message > 2000 chars)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, message: 'x'.repeat(2500) },
  },
  {
    id: 10,
    name: 'ID Poisoning (Invalid Document ID)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: VALID_BASE_INQUIRY,
  },
  {
    id: 11,
    name: 'Invalid Role Enum',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ...VALID_BASE_INQUIRY, role: 'Admin' },
  },
  {
    id: 12,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'tampered@example.com', status: 'reviewed' },
  },
];
