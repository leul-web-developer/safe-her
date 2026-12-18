export type AuthContext = {
  userId: string;
  status: string;
  roleCodes: string[];
  permissionCodes: string[];
};

export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  registrationCategory: string;
  status: string;
  emailVerifiedAt: string | null;
  university: { id: string; name: string };
  department: { id: string; name: string };
  roles: string[];
  permissions: string[];
};

declare global {
  namespace Express {
    interface Locals {
      auth?: AuthContext;
      validatedBody?: unknown;
    }
  }
}
