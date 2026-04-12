import { UserRole } from '../types/enums';

// Permission definitions per role
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
    USER: [
        'profile:read',
        'profile:update',
        'houses:read',
        'houses:search',
        'flatmates:read',
        'flatmates:create',
        'agreements:read',
        'agreements:sign',
        'chat:read',
        'chat:send',
        'bookings:create',
        'bookings:read',
        'payments:create',
        'payments:read',
    ],
    OWNER: [
        'profile:read',
        'profile:update',
        'houses:create',
        'houses:read',
        'houses:update',
        'houses:delete',
        'agreements:create',
        'agreements:read',
        'agreements:sign',
        'chat:read',
        'chat:send',
        'payments:read',
        'payments:receive',
    ],
    PROVIDER: [
        'profile:read',
        'profile:update',
        'services:create',
        'services:read',
        'services:update',
        'services:delete',
        'bookings:read',
        'bookings:manage',
        'payments:read',
        'payments:receive',
    ],
    ADMIN: [
        'admin:access',
        'users:read',
        'users:update',
        'users:delete',
        'users:verify',
        'houses:moderate',
        'agreements:moderate',
        'payments:moderate',
        'disputes:manage',
        'analytics:read',
    ],
};

export const hasPermission = (role: UserRole, permission: string): boolean => {
    return ROLE_PERMISSIONS[role]?.includes(permission) || false;
};

export const hasAnyPermission = (role: UserRole, permissions: string[]): boolean => {
    return permissions.some(p => hasPermission(role, p));
};

export const hasAllPermissions = (role: UserRole, permissions: string[]): boolean => {
    return permissions.every(p => hasPermission(role, p));
};
