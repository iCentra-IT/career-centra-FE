// lib/api/types/user.ts
// marketer: new role, added for blog access — has its own dashboard at /marketer/crm (CRM + blog tools
// only), distinct from the full admin console at /admin.
export type UserRole = 'student' | 'facilitator' | 'staff-admin' | 'admin' | 'marketer';

// Roles that land on /admin rather than /students (dashboard/profile links, post-login redirect).
export function isAdminDashboardRole(role: UserRole) {
  return role === 'admin' || role === 'staff-admin';
}

// Home of a role's dashboard area — post-login redirect and the header's "Dashboard" link.
export function dashboardHomeFor(role: UserRole): string {
  if (isAdminDashboardRole(role)) return '/admin';
  if (role === 'facilitator') return '/facilitators';
  if (role === 'marketer') return '/marketer/crm';
  return '/students';
}

// Where a role's "Profile"/account settings live.
export function profilePathFor(role: UserRole): string {
  if (isAdminDashboardRole(role)) return '/admin/profile';
  if (role === 'facilitator') return '/facilitators/settings/profile';
  if (role === 'marketer') return '/marketer/profile';
  return '/students/profile';
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  facilitator: 'Facilitator',
  'staff-admin': 'Staff Admin',
  admin: 'Admin',
  marketer: 'Marketer',
};

// CSS `capitalize` mangles hyphenated roles like "staff-admin" → "Staff-admin", so display roles
// through this instead of relying on text-transform.
export function roleLabel(role: UserRole): string {
  return ROLE_LABELS[role] ?? role;
}

// Locked to the backend's UserStatus (apps.users.enums). "deactivated" and
// "inactive" are NOT the same thing: "deactivated" is the reversible,
// self-service (or admin "Deactivate") state — ReactivateUserView only
// accepts exactly this status — while "inactive" is set only by the
// permanent-delete endpoint and is irreversible; permanently-deleted users
// are excluded from every admin list query server-side, so "inactive" is
// never actually seen in these UIs in practice. "suspended" exists on the
// enum but isn't wired to any dedicated backend flow yet.
export type UserStatus = 'pending_verification' | 'active' | 'suspended' | 'inactive' | 'deactivated';

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  is_active: boolean;
  date_joined: string; // ISO 8601
  // true = opted OUT of marketing email. Writable via PATCH /api/auth/me/ —
  // the account-settings "Marketing emails" toggle's durable unsubscribe path.
  is_opted_out: boolean;
  // UNCONFIRMED — no backend sample for this field yet. Added on the same convention as every
  // other file-upload field in this app (cover_image_url, facilitator avatar_url): the write side
  // is `avatar` (a File, see UpdateProfileRequest in types/auth.ts), the read side comes back as
  // `avatar_url`. Needs a real PATCH /api/auth/me/ response to confirm this is really the field name.
  avatar_url?: string;
}

// GET/POST/PATCH /api/auth/admin/users/ — confirmed real shape, same fields as User plus is_staff.
export interface AdminUser extends User {
  is_staff: boolean;
}

export interface CreateAdminUserRequest {
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  password: string;
}

export interface PatchAdminUserRequest {
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: UserRole;
  status?: UserStatus;
  is_staff?: boolean;
  is_active?: boolean;
}