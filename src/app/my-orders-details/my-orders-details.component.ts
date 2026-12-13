import { Component, OnInit } from '@angular/core';
import { DatePipe, NgClass, NgForOf, NgIf } from '@angular/common';
import { OrderDetailsDTO } from '../model/OrderDetails.model';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from '../order.service';
import { environment } from '../../environments/environment';
import { AlertService } from '../common-service/alert.service';

export interface TrackingStep {
  key: string;
  label: string;
  subtitle: string;
  icon: string;
}

@Component({
  selector: 'app-my-orders-details',
  standalone: true,
  imports: [
    DatePipe,
    NgIf,
    NgClass,
    NgForOf
  ],
  templateUrl: './my-orders-details.component.html',
  styleUrl: './my-orders-details.component.css'
})
export class MyOrdersDetailsComponent implements OnInit {

  environment = environment;
  public orderDetails: OrderDetailsDTO | null = null;
  private orderId: number | null = null;
  shippingCost: number = environment.shippingCost;

  readonly trackingSteps: TrackingStep[] = [
    {
      key: 'PENDING',
      label: 'Order Placed',
      subtitle: 'Pending confirmation',
      icon: 'fa-solid fa-clock'
    },
    {
      key: 'CONFIRMED',
      label: 'Confirmed',
      subtitle: 'Preparing your item',
      icon: 'fa-solid fa-circle-check'
    },
    {
      key: 'SHIPPED',
      label: 'On the Way',
      subtitle: 'Out for delivery',
      icon: 'fa-solid fa-truck-fast'
    },
    {
      key: 'DELIVERED',
      label: 'Delivered',
      subtitle: 'Completed',
      icon: 'fa-solid fa-box-open'
    }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.orderId = Number(params.get('id'));
      this.loadOrderDetails();
    });
  }

  loadOrderDetails(): void {
    if (this.orderId !== null && !isNaN(this.orderId)) {
      this.orderService.getOrderDetailsByOrderId(this.orderId).subscribe({
        next: value => {
          this.orderDetails = value;
        },
        error: error => {
          let errorMessage = 'An unexpected error occurred.';
          if (error && error.error) {
            if (typeof error.error === 'object' && error.error.message) {
              errorMessage = error.error.message;
            } else if (typeof error.error === 'string') {
              try {
                const parsedError = JSON.parse(error.error);
                if (parsedError.message) {
                  errorMessage = parsedError.message;
                }
              } catch (e) {
                console.error('Failed to parse error response:', e);
              }
            }
          }
          this.alertService.error('Error', errorMessage);
        }
      });
    }
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/images/empty-box.png';
    }
  }

  getProductPrice(): number {
    if (this.orderDetails && this.orderDetails.productCount > 0) {
      return this.orderDetails.productCount * this.orderDetails.productPrice;
    }
    return 0;
  }

  getTotalPrice(): number {
    return this.getProductPrice() + this.shippingCost;
  }

  getCurrentStepIndex(): number {
    const status = this.orderDetails?.status;
    return this.trackingSteps.findIndex(step => step.key === status);
  }

  isStepCompleted(index: number): boolean {
    const current = this.getCurrentStepIndex();
    return current >= 0 && index < current;
  }

  isStepActive(index: number): boolean {
    return index === this.getCurrentStepIndex();
  }

  getTrackingSummary(): { currentText: string; nextText: string } {
    switch (this.orderDetails?.status) {
      case 'PENDING':
        return {
          currentText: 'Order Received (Pending)',
          nextText: 'Our team will call you shortly to confirm your order.'
        };
      case 'CONFIRMED':
        return {
          currentText: 'Order Confirmed',
          nextText: 'Your product is being packed and will be handed over for delivery.'
        };
      case 'SHIPPED':
        return {
          currentText: 'On the Way to Deliver',
          nextText: 'Our delivery partner is on the way to your address.'
        };
      case 'DELIVERED':
        return {
          currentText: 'Delivered',
          nextText: 'Your order has been delivered. Thank you for shopping with us!'
        };
      case 'CANCELLED':
        return {
          currentText: 'Order Cancelled',
          nextText: 'This order was cancelled. Contact support if you need help.'
        };
      default:
        return {
          currentText: this.orderDetails?.status || 'Processing',
          nextText: 'We will update your order status soon.'
        };
    }
  }

  goBackToOrders(): void {
    this.router.navigate(['/my-orders']);
  }
}
