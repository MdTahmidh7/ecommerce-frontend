export interface ProductReviewItem {
  id: number;
  rating: number;
  reviewText: string;
  reviewerName: string;
  approved: boolean;
  createdAt: string;
}

export interface RatingDistributionItem {
  stars: number;
  count: number;
  percentage: number;
}

export interface ProductReviewPage {
  productId: number;
  totalReviews: number;
  averageRating: number;
  ratingDistribution: RatingDistributionItem[];
  page: number;
  size: number;
  totalPages: number;
  hasNext: boolean;
  reviews: ProductReviewItem[];
}

export interface ProductReviewSubmitRequest {
  rating: number;
  reviewText: string;
}

export interface AdminReviewItem {
  id: number;
  productId: number;
  productName: string;
  rating: number;
  reviewText: string;
  reviewerName: string;
  approved: boolean;
  createdAt: string;
}

export interface AdminReviewPage {
  content: AdminReviewItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}

export interface AdminReviewSettings {
  approvalRequired: boolean;
}
