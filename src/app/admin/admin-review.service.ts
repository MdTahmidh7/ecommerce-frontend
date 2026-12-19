import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdminReviewItem,
  AdminReviewPage,
  AdminReviewSettings
} from '../model/product-review.model';

@Injectable({
  providedIn: 'root'
})
export class AdminReviewService {
  private readonly apiUrl = `${environment.apiBaseUrl}/admin/reviews`;

  constructor(private http: HttpClient) {}

  getReviews(
    approved?: boolean,
    page: number = 0,
    size: number = 10
  ): Observable<AdminReviewPage> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));

    if (approved !== undefined) {
      params = params.set('approved', String(approved));
    }

    return this.http.get<AdminReviewPage>(this.apiUrl, { params });
  }

  getSettings(): Observable<AdminReviewSettings> {
    return this.http.get<AdminReviewSettings>(`${this.apiUrl}/settings`);
  }

  updateApprovalSetting(approvalRequired: boolean): Observable<AdminReviewSettings> {
    const params = new HttpParams().set('approvalRequired', String(approvalRequired));
    return this.http.put<AdminReviewSettings>(`${this.apiUrl}/settings`, null, { params });
  }

  approveReview(reviewId: number): Observable<AdminReviewItem> {
    return this.http.put<AdminReviewItem>(`${this.apiUrl}/${reviewId}/approve`, null);
  }

  deleteReview(reviewId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${reviewId}`);
  }
}
