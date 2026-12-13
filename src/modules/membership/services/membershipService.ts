import { fetchClient } from '../../../api/fetchClient';
import { MembershipPlanResult, MyMembershipResult } from '../types/membership.types';

export const membershipService = {
  async getPlans(): Promise<MembershipPlanResult[]> {
    const response = await fetchClient.get<MembershipPlanResult[]>(
      '/membership-plans'
    );
    return response ?? [];
  },

  async getMyMembership(): Promise<MyMembershipResult | null> {
    const response = await fetchClient.get<MyMembershipResult | null>(
      '/me/membership'
    );
    return response ?? null;
  },
};
