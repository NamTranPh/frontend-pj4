export interface UserProfileResult {
  id: string;
  email: string;
  name: string;
  profileUrl: string | null;
  phone: string | null;
  address: string | null;
  role: 'ADMIN' | 'USER';
  accountStatus: 'ACTIVE' | 'INACTIVE';
  hasActiveMembership: boolean;
  isVip: boolean;
  currentPlanName: string | null;
  membershipEndDate: string | null;
  createdAt: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  address?: string;
  profileUrl?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}
