// Security verification test specification & payload harness for firestore.rules
// Validates all 12 Dirty Dozen adversarial vectors return PERMISSION_DENIED.
export interface RuleTestVector {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'DENY';
}

export const DIRTY_DOZEN_VECTORS: RuleTestVector[] = [
  { name: '1. Unauthenticated read', operation: 'get', path: '/users/u1/study/state', auth: null, expected: 'DENY' },
  { name: '2. Unauthenticated write', operation: 'create', path: '/users/u1/profile/private', auth: null, payload: { uid: 'u1' }, expected: 'DENY' },
  { name: '3. Cross-tenant PII read', operation: 'get', path: '/users/u1/profile/private', auth: { uid: 'u2', emailVerified: true }, expected: 'DENY' },
  { name: '4. Cross-tenant study write', operation: 'update', path: '/users/u1/study/state', auth: { uid: 'u2', emailVerified: true }, payload: { highRoiOrder: false }, expected: 'DENY' },
  { name: '5. Unverified email write', operation: 'create', path: '/users/u1/study/state', auth: { uid: 'u1', emailVerified: false }, payload: { ownerId: 'u1', schemaVersion: 1 }, expected: 'DENY' },
  { name: '6. Identity spoofing ownerId', operation: 'create', path: '/users/u1/study/state', auth: { uid: 'u1', emailVerified: true }, payload: { ownerId: 'u2', schemaVersion: 1 }, expected: 'DENY' },
  { name: '7. Ghost shadow field injection', operation: 'create', path: '/users/u1/profile/private', auth: { uid: 'u1', emailVerified: true }, payload: { uid: 'u1', isAdmin: true }, expected: 'DENY' },
  { name: '8. Spoofed timestamp instead of request.time', operation: 'create', path: '/users/u1/study/state', auth: { uid: 'u1', emailVerified: true }, payload: { ownerId: 'u1', schemaVersion: 1, createdAt: '2099-01-01T00:00:00Z' }, expected: 'DENY' },
  { name: '9. Immutable ownerId mutation', operation: 'update', path: '/users/u1/study/state', auth: { uid: 'u1', emailVerified: true }, payload: { ownerId: 'u2' }, expected: 'DENY' },
  { name: '10. ID poisoning >128 chars', operation: 'get', path: `/users/u1/study/${'a'.repeat(140)}`, auth: { uid: 'u1', emailVerified: true }, expected: 'DENY' },
  { name: '11. Type poisoning schemaVersion string', operation: 'create', path: '/users/u1/study/state', auth: { uid: 'u1', emailVerified: true }, payload: { ownerId: 'u1', schemaVersion: 'one' }, expected: 'DENY' },
  { name: '12. Cross-user list scrape', operation: 'list', path: '/users/u1/study', auth: { uid: 'u2', emailVerified: true }, expected: 'DENY' },
  { name: '13. Unauthenticated visual_catalog write', operation: 'create', path: '/visual_catalog/atlas_test', auth: null, payload: { visualId: 'atlas_test' }, expected: 'DENY' },
  { name: '14. Visual catalog delete blocked', operation: 'delete', path: '/visual_catalog/atlas_test', auth: { uid: 'u1', emailVerified: true }, expected: 'DENY' },
];
