import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { AlertService } from '../../common-service/alert.service';
import { ProductReviewService } from '../service/product-review.service';
import {
  ProductReviewItem,
  RatingDistributionItem
} from '../../model/product-review.model';

@Component({
  selector: 'app-product-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-reviews.component.html',
  styleUrls: ['./product-reviews.component.css']
})
export class ProductReviewsComponent implements OnChanges {
  @Input({ required: true }) productId!: number;

  private reviewService = inject(ProductReviewService);
  private authService = inject(AuthService);
  private alertService = inject(AlertService);
  private router = inject(Router);

  readonly maxReviewLength = 1000;
  readonly pageSize = 10;
  readonly starLevels = [1, 2, 3, 4, 5];
  protected readonly Math = Math;

  reviews: ProductReviewItem[] = [];
  ratingDistribution: RatingDistributionItem[] = [];
  totalProductReviewCount = 0;
  averageProductRating = 0;

  currentPage = 0;
  hasMoreProductReviews = false;
  isLoadingProductReviews = false;
  isLoadingMoreProductReviews = false;
  reviewsErrorMessage: string | null = null;
  loadMoreErrorMessage: string | null = null;

  // Write Review Form State
  showReviewForm = false;
  selectedRating = 0;
  hoveredRating = 0;
  reviewText = '';
  isSubmittingReview = false;
  submitAttempted = false;
  submitErrorMessage: string | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && this.productId) {
      this.resetAndLoadReviews();
    }
  }

  get isAuthenticated(): boolean {
    return this.authService.isUserAuthenticated();
  }

  get reviewCharacterCount(): number {
    return this.reviewText.length;
  }

  get remainingCharacters(): number {
    return this.maxReviewLength - this.reviewCharacterCount;
  }

  get isReviewOverLimit(): boolean {
    return this.reviewCharacterCount > this.maxReviewLength;
  }

  get isReviewBlank(): boolean {
    return this.reviewText.trim().length === 0;
  }

  get canSubmitReview(): boolean {
    return (
      this.selectedRating >= 1 &&
      this.selectedRating <= 5 &&
      !this.isReviewBlank &&
      !this.isReviewOverLimit &&
      !this.isSubmittingReview
    );
  }

  resetAndLoadReviews(): void {
    this.reviews = [];
    this.currentPage = 0;
    this.hasMoreProductReviews = false;
    this.reviewsErrorMessage = null;
    this.loadMoreErrorMessage = null;
    this.showReviewForm = false;
    this.getProductReviews(0, false);
  }

  getProductReviews(page: number = 0, append: boolean = false): void {
    if (!this.productId) return;

    if (append) {
      if (this.isLoadingMoreProductReviews || !this.hasMoreProductReviews) return;
      this.isLoadingMoreProductReviews = true;
      this.loadMoreErrorMessage = null;
    } else {
      this.isLoadingProductReviews = true;
      this.reviewsErrorMessage = null;
    }

    this.reviewService.getProductReviews(this.productId, page, this.pageSize).subscribe({
      next: (res) => {
        this.totalProductReviewCount = res.totalReviews;
        this.averageProductRating = res.averageRating;
        this.ratingDistribution = res.ratingDistribution || [];
        this.currentPage = res.page;
        this.hasMoreProductReviews = res.hasNext;

        if (append) {
          const existingIds = new Set(this.reviews.map((r) => r.id));
          const uniqueNew = res.reviews.filter((r) => !existingIds.has(r.id));
          this.reviews = [...this.reviews, ...uniqueNew];
          this.isLoadingMoreProductReviews = false;
        } else {
          this.reviews = res.reviews || [];
          this.isLoadingProductReviews = false;
        }
      },
      error: (err) => {
        const message = this.alertService.extractErrorMessage(
          err,
          'Could not load customer reviews. Please try again.'
        );
        if (append) {
          this.loadMoreErrorMessage = message;
          this.isLoadingMoreProductReviews = false;
        } else {
          this.reviewsErrorMessage = message;
          this.isLoadingProductReviews = false;
        }
      }
    });
  }

  loadMoreProductReviews(): void {
    if (this.isLoadingMoreProductReviews || !this.hasMoreProductReviews) {
      return;
    }
    this.getProductReviews(this.currentPage + 1, true);
  }

  handleWriteReviewClick(): void {
    if (!this.isAuthenticated) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }
    this.showReviewForm = !this.showReviewForm;
    this.submitAttempted = false;
    this.submitErrorMessage = null;
  }

  selectRating(star: number): void {
    this.selectedRating = star;
  }

  cancelReviewForm(): void {
    this.showReviewForm = false;
    this.selectedRating = 0;
    this.hoveredRating = 0;
    this.reviewText = '';
    this.submitAttempted = false;
    this.submitErrorMessage = null;
  }

  submitProductReview(): void {
    this.submitAttempted = true;
    this.submitErrorMessage = null;

    if (!this.isAuthenticated) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    if (!this.canSubmitReview) {
      return;
    }

    this.isSubmittingReview = true;
    this.reviewService
      .submitProductReview(this.productId, {
        rating: this.selectedRating,
        reviewText: this.reviewText.trim()
      })
      .subscribe({
        next: (created) => {
          this.isSubmittingReview = false;
          this.cancelReviewForm();

          if (created.approved) {
            this.alertService.success('Review Submitted', 'Thank you for sharing your feedback!');
            // Refresh page 0 so count, average rating, distribution, and newest review stay exact
            this.getProductReviews(0, false);
          } else {
            this.alertService.success(
              'Review Received',
              'Your review has been submitted and is awaiting admin approval.'
            );
          }
        },
        error: (err) => {
          this.isSubmittingReview = false;
          this.submitErrorMessage = this.alertService.extractErrorMessage(
            err,
            'Failed to submit review. Please try again.'
          );
          this.alertService.error('Submission Failed', this.submitErrorMessage);
        }
      });
  }
}
