import api from '../api/api.service';
import type { PaginatedResponse } from '../listing/listing.service';

export interface Review {
  id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  buyerId: string;
  buyerName: string;
  buyerPicture?: string;
  sellerId: string;
  sellerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SellerRating {
  averageRating: number;
  reviewCount: number;
}

class ReviewsService {
  async createReview(
    orderId: string,
    rating: number,
    comment: string,
    token: string
  ): Promise<Review> {
    return api.post<Review>(
      `/orders/${orderId}/reviews`,
      { rating, comment },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async getListingReviews(
    listingId: string,
    page = 0,
    size = 10
  ): Promise<PaginatedResponse<Review>> {
    return api.get<PaginatedResponse<Review>>(
      `/listings/${listingId}/reviews?page=${page}&size=${size}`
    );
  }

  async getSellerReviews(
    sellerId: string,
    page = 0,
    size = 10
  ): Promise<PaginatedResponse<Review>> {
    return api.get<PaginatedResponse<Review>>(
      `/sellers/${sellerId}/reviews?page=${page}&size=${size}`
    );
  }

  async getMyReviews(
    token: string,
    page = 0,
    size = 10
  ): Promise<PaginatedResponse<Review>> {
    return api.get<PaginatedResponse<Review>>(
      `/reviews/me?page=${page}&size=${size}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async getSellerRating(sellerId: string): Promise<SellerRating> {
    return api.get<SellerRating>(`/sellers/${sellerId}/rating`);
  }
}

export const reviewsService = new ReviewsService();
export default reviewsService;
