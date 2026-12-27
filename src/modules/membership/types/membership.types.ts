export interface MembershipPlanResult {
  id: string;
  name: string;
  slug: string;
  price: number;
  durationDays: number;
  maxDevices: number | null;
  canDownload: boolean;
  videoQuality: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MyMembershipResult {
  planName: string;
  planSlug: string;
  price: number;
  maxDevices: number | null;
  canDownload: boolean;
  videoQuality: string | null;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  isExpired: boolean;
}
