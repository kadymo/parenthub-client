import api from '../api/api.service';

export interface ListingResponse {
  id: string;
  title: string;
  description: string;
  price: number;
  status: string;
  categoryId: string;
  categoryName: string;
  sellerName: string;
  imageUrls: string[];
}

export interface CategoryResponse {
  id: string;
  name: string;
  description: string;
}

class ListingService {
  async createListing(
    formData: FormData,
    token: string
  ): Promise<ListingResponse> {
    return api.post<ListingResponse>('/listings', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getSellerDrafts(token: string): Promise<ListingResponse[]> {
    return api.get<ListingResponse[]>('/listings/drafts', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getListingById(id: string, token?: string): Promise<ListingResponse> {
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};
    return api.get<ListingResponse>(`/listings/${id}`, config);
  }

  async getSellerListings(token: string): Promise<ListingResponse[]> {
    return api.get<ListingResponse[]>('/listings/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async updateListing(
    id: string,
    data: Record<string, unknown>,
    token: string
  ): Promise<ListingResponse> {
    return api.put<ListingResponse>(`/listings/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getCategories(): Promise<CategoryResponse[]> {
    return api.get<CategoryResponse[]>('/categories');
  }
}

export const listingService = new ListingService();
export default listingService;
