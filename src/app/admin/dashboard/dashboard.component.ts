import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminReviewService } from '../admin-review.service';
import { AlertService } from '../../common-service/alert.service';
import { AdminReviewItem } from '../../model/product-review.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private adminReviewService = inject(AdminReviewService);
  private alertService = inject(AlertService);

  reviewApprovalRequired = false;
  savingReviewSetting = false;
  reviewsFilter: 'ALL' | 'PENDING' | 'APPROVED' = 'ALL';
  adminReviews: AdminReviewItem[] = [];
  reviewsLoading = false;
  reviewsPage = 0;
  reviewsTotalPages = 0;

  ngOnInit(): void {
    this.loadReviewSettings();
    this.loadAdminReviews();
  }

  loadReviewSettings(): void {
    this.adminReviewService.getSettings().subscribe({
      next: (res) => {
        this.reviewApprovalRequired = res.approvalRequired;
      }
    });
  }

  toggleApprovalRequired(): void {
    if (this.savingReviewSetting) return;
    const nextValue = !this.reviewApprovalRequired;
    this.savingReviewSetting = true;
    this.adminReviewService.updateApprovalSetting(nextValue).subscribe({
      next: (res) => {
        this.reviewApprovalRequired = res.approvalRequired;
        this.savingReviewSetting = false;
        this.alertService.success(
          'Setting Updated',
          res.approvalRequired
            ? 'New customer reviews now require admin approval.'
            : 'New customer reviews will now appear immediately.'
        );
      },
      error: (err) => {
        this.savingReviewSetting = false;
        this.alertService.error(
          'Update Failed',
          this.alertService.extractErrorMessage(err, 'Could not update review approval setting.')
        );
      }
    });
  }

  onReviewsFilterChange(filter: 'ALL' | 'PENDING' | 'APPROVED'): void {
    this.reviewsFilter = filter;
    this.reviewsPage = 0;
    this.loadAdminReviews();
  }

  loadAdminReviews(): void {
    this.reviewsLoading = true;
    const approvedParam =
      this.reviewsFilter === 'ALL' ? undefined : this.reviewsFilter === 'APPROVED';

    this.adminReviewService.getReviews(approvedParam, this.reviewsPage, 8).subscribe({
      next: (page) => {
        this.adminReviews = page.content || [];
        this.reviewsTotalPages = page.totalPages;
        this.reviewsLoading = false;
      },
      error: () => {
        this.reviewsLoading = false;
      }
    });
  }

  approveReview(review: AdminReviewItem): void {
    this.adminReviewService.approveReview(review.id).subscribe({
      next: () => {
        this.alertService.success('Approved', 'Review is now publicly visible.');
        this.loadAdminReviews();
      },
      error: (err) => {
        this.alertService.error(
          'Error',
          this.alertService.extractErrorMessage(err, 'Failed to approve review.')
        );
      }
    });
  }

  deleteReview(review: AdminReviewItem): void {
    this.alertService
      .confirm(
        'Delete Review?',
        `Are you sure you want to permanently delete this review by ${review.reviewerName}?`,
        'Yes, Delete',
        'Cancel',
        'warning'
      )
      .then((result) => {
        if (!result.isConfirmed) {
          return;
        }
        this.adminReviewService.deleteReview(review.id).subscribe({
          next: () => {
            this.alertService.success('Deleted', 'Review removed successfully.');
            this.loadAdminReviews();
          },
          error: (err) => {
            this.alertService.error(
              'Error',
              this.alertService.extractErrorMessage(err, 'Failed to delete review.')
            );
          }
        });
      });
  }

  changeReviewsPage(nextPage: number): void {
    if (nextPage < 0 || nextPage >= this.reviewsTotalPages) return;
    this.reviewsPage = nextPage;
    this.loadAdminReviews();
  }
}
