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
  sellerPicture: string;
  sellerAverageRating?: number;
  sellerReviewCount?: number;
  modality: 'ONLINE' | 'IN_PERSON';
  imageUrls: string[];
  pricingModel?: 'FIXED' | 'HOURLY';
}

export interface OfferRequest {
  offeredPrice: number;
  message: string;
}

export interface OfferResponse {
  id: string;
  listingId: string;
  listingTitle: string;
  offeredPrice: number;
  status: string;
  message: string;
  createdAt: string;
}

export interface CategoryResponse {
  id: string;
  name: string;
  description: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface SearchListingsParams {
  title?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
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

  async createOffer(
    listingId: string,
    token: string,
    data: OfferRequest
  ): Promise<OfferResponse> {
    return api.post<OfferResponse>(`/listings/${listingId}/offers`, data, {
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

  async getSellerListings(
    token: string
  ): Promise<PaginatedResponse<ListingResponse>> {
    return api.get<PaginatedResponse<ListingResponse>>('/listings/me', {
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
  async deleteListing(id: string, token: string): Promise<ListingResponse> {
    return api.delete(`/listings/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getCategories(): Promise<CategoryResponse[]> {
    return api.get<CategoryResponse[]>('/categories');
  }

  async createCategory(
    data: { name: string; description: string },
    token: string
  ): Promise<void> {
    return api.post('/categories', data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async searchListings(
    params: SearchListingsParams,
    token?: string
  ): Promise<PaginatedResponse<ListingResponse>> {
    const queryParams = new URLSearchParams();
    if (params.title) queryParams.append('title', params.title);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.minPrice)
      queryParams.append('minPrice', params.minPrice.toString());
    if (params.maxPrice)
      queryParams.append('maxPrice', params.maxPrice.toString());
    if (params.page !== undefined)
      queryParams.append('page', params.page.toString());
    if (params.size !== undefined)
      queryParams.append('size', params.size.toString());

    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    return api.get<PaginatedResponse<ListingResponse>>(
      `/listings/search?${queryParams.toString()}`,
      config
    );
  }
}

export const listingService = new ListingService();
export default listingService;
