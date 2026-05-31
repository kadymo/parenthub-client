import api from '../api/api.service';
import type {ListingResponse, PaginatedResponse} from "@services/listing/listing.service";

export interface AdminMetrics {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellerRequests: number;
}

export interface SellerApplicationResponse {
  id: string;
  storeName: string;
  description: string;
  phoneNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
}

class AdminService {
  async getMetrics(token: string): Promise<AdminMetrics> {
    return api.get<AdminMetrics>('/admin/metrics', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  async getAllDraftListings(token: string, page = 0, size = 10): Promise<PaginatedResponse<ListingResponse>> {
    return api.get('/admin/seller-listings', {
      params: { page: String(page), size: String(size) },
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
  async getPendingSellerApplications(token: string): Promise<SellerApplicationResponse[]> {
    return api.get<SellerApplicationResponse[]>('/admin/seller-applications', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  async approveSellerApplication(applicationId: string, token: string): Promise<void> {
    await api.put(`/admin/seller-applications/${applicationId}/approve`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  async rejectSellerApplication(applicationId: string, rejectionReason: string, token: string): Promise<void> {
    await api.put(`/admin/seller-applications/${applicationId}/reject`, { rejectionReason }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}

export const adminService = new AdminService();
export default adminService;
