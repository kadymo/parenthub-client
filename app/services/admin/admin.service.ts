import api from '../api/api.service';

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
}

export const adminService = new AdminService();
export default adminService;
