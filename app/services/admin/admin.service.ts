import api from '../api/api.service';
import type {ListingResponse, PaginatedResponse} from "@services/listing/listing.service";

export interface AdminMetrics {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellerRequests: number;
}

class AdminService {
  async getMetrics(token: string): Promise<AdminMetrics> {
    return api.get<AdminMetrics>('/admin/metrics', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  async getAllDraftListings(token: string): Promise<PaginatedResponse<ListingResponse>> {
    return api.get('/admin/seller-listings', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  }
  async approveListing(listingId: string, token: string) {
     await api.patch(`admin/seller-listings/${listingId}/approve`, {},{
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  }
  async rejectListing(listingId: string, token: string){
    await api.patch(`admin/seller-listings/${listingId}/reject`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  }
}

export const adminService = new AdminService();
export default adminService;
