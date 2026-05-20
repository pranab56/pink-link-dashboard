export const ROLE_OPTIONS = [
  { label: "Support Manager", value: "support_manager" },
  { label: "Content Moderator", value: "content_moderator" },
  { label: "Analytics Specialist", value: "analytics_specialist" },
  { label: "Course Manager", value: "course_manager" },
  { label: "Super Admin", value: "super_admin" },
];

export const PERMISSION_OPTIONS = [
  { label: "Users", value: "users" },
  { label: "Subscriptions", value: "subscriptions" },
  { label: "Courses", value: "courses" },
  { label: "Tournaments", value: "tournaments" },
  { label: "Moderation", value: "moderation" },
  { label: "Employees", value: "employees" },
  { label: "Support", value: "support" },
  { label: "Settings", value: "settings" },
];

const EMPLOYEE_ROLE_VALUES = ROLE_OPTIONS.map((r) => r.value);

export function isEmployeeRole(role) {
  if (!role) return false;
  const normalized = String(role).toLowerCase();
  return normalized !== "user";
}

export function formatRoleLabel(role) {
  if (!role) return "";
  const normalized = String(role).toLowerCase();
  const match = ROLE_OPTIONS.find((r) => r.value === normalized);
  if (match) return match.label;
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function permissionsToLabels(permissions = []) {
  return permissions.map((perm) => {
    const normalized = String(perm).toLowerCase();
    const match = PERMISSION_OPTIONS.find((p) => p.value === normalized);
    return match?.label ?? perm;
  });
}

export function labelsToApiPermissions(labels = []) {
  return labels.map((label) => {
    const match = PERMISSION_OPTIONS.find(
      (p) => p.label.toLowerCase() === String(label).toLowerCase()
    );
    return match?.value ?? String(label).toLowerCase();
  });
}

export function apiPermissionsToLabels(permissions = []) {
  return permissionsToLabels(permissions);
}

export function findRolePermissionByRole(rolePermissions = [], role) {
  if (!role) return null;
  const normalized = String(role).toLowerCase();
  return (
    rolePermissions.find((item) => String(item.role).toLowerCase() === normalized) ??
    null
  );
}
