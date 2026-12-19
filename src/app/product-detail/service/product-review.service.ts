import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ProductReviewItem,
  ProductReviewPage,
  ProductReviewSubmitRequest
} from '../../model/product-review.model';

@Injectable({
  providedIn: 'root'
})
export class ProductReviewService {
  private readonly baseUrl = `${environment.apiBaseUrl}/products`;

  constructor(private http: HttpClient) {}

  getProductReviews(
    productId: number,
    page: number = 0,
    size: number = 10
  ): Observable<ProductReviewPage> {
    const params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));

    return this.http.get<ProductReviewPage>(`${this.baseUrl}/${productId}/reviews`, { params });
  }

  submitProductReview(
    productId: number,
    payload: ProductReviewSubmitRequest
  ): Observable<ProductReviewItem> {
    return this.http.post<ProductReviewItem>(`${this.baseUrl}/${productId}/reviews`, payload);
  }
}
