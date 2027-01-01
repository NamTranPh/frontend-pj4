import { fetchClient } from "../../../api/fetchClient";
import {
  MembershipPlanResult,
  MyMembershipResult,
} from "../types/membership.types";

export const membershipService = {
  async getPlans(): Promise<MembershipPlanResult[]> {
    const response = await fetchClient.get<
      | MembershipPlanResult[]
      | {
          items?: MembershipPlanResult[];
          data?: MembershipPlanResult[];
        }
    >("/membership-plans", {
      page: 1,
      limit: 50,
      sortBy: "price",
      sortDir: "asc",
    });
    if (Array.isArray(response))
      return response.filter((plan) => plan.isActive);
    const plans = response?.items ?? response?.data ?? [];
    return plans.filter((plan) => plan.isActive);
  },

  async getMyMembership(): Promise<MyMembershipResult | null> {
    const response = await fetchClient.get<MyMembershipResult | null>(
      "/me/membership",
    );
    return response ?? null;
  },
};
