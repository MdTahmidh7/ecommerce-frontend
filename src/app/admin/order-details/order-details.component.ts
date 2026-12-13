import {Component, OnInit} from '@angular/core';
import {OrderDetailsDTO} from '../../model/OrderDetails.model';
import {ActivatedRoute, Router} from '@angular/router';
import {OrderService} from '../../order.service';
import {CurrencyPipe, DatePipe, JsonPipe, NgClass, NgIf} from '@angular/common';
import {environment} from '../../../environments/environment';
import {AlertService} from '../../common-service/alert.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [
    DatePipe,
    CurrencyPipe,
    NgIf,
    NgClass
  ],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit{

  public orderDetails: OrderDetailsDTO | null = null;
  private orderId: number | null = null;
  protected readonly environment = environment;
  shippingCost: number = environment.shippingCost;
  copiedField: string | null = null;
  private copyTimer: any;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private router: Router,
    private alertService: AlertService
  ) {

  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.orderId = Number(params.get('id'));
    });
    this.loadOrderDetails();
  }

  //take order id from url
  loadOrderDetails(): void {
    if (this.orderId !== null) {
      this.orderService.getOrderDetailsByOrderId(this.orderId).subscribe({
        next: value => {
          this.orderDetails = value;
          console.log("Order Details = ", this.orderDetails);
        },
        error: err => {
          console.error("Failed to load order details", err);
        }
      });
    }
  }

  onImageError($event: ErrorEvent) {}

  getProductPrice() {
    if (this.orderDetails && this.orderDetails.productCount > 0) {
      return this.orderDetails.productCount * this.orderDetails.productPrice
    }
    return 0;
  }

  getTotalPrice() {
    return this.getProductPrice() + this.shippingCost;
  }

  updateOrderStatus(orderStatus: string) {
    //call api to update order status
    this.alertService.confirm(
      'Confirm Status Update',
      `Are you sure you want to update the order status to "${orderStatus}"?`,
      `${orderStatus}`,
      'Cancel',
      'question'
    ).then(result => {
        if (result.isConfirmed && this.orderId !== null) {
          this.orderService.updateOrderStatus(this.orderId, orderStatus).subscribe({
            next: value => {
              this.alertService.success('Success', 'Order status updated successfully.');
              //reload order details
              this.loadOrderDetails();
            },
            error: err => {
              console.error("Failed to update order status", err);
            }
          });
        }
      }
    ).catch(err => {
      console.error("Error showing confirmation dialog", err);
    });
  }

  redirectToAdminOrderListPage() {
    this.router.navigate(['/admin/orders']);
  }

  copyField(value: string | null | undefined, fieldKey: string): void {
    if (!value) return;
    this.writeToClipboard(value, fieldKey);
  }

  private writeToClipboard(text: string, fieldKey: string): void {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        this.markCopied(fieldKey);
      }).catch(() => {
        this.fallbackCopy(text, fieldKey);
      });
    } else {
      this.fallbackCopy(text, fieldKey);
    }
  }

  private fallbackCopy(text: string, fieldKey: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      this.markCopied(fieldKey);
    } finally {
      document.body.removeChild(textarea);
    }
  }

  private markCopied(fieldKey: string): void {
    clearTimeout(this.copyTimer);
    this.copiedField = fieldKey;
    this.copyTimer = setTimeout(() => {
      this.copiedField = null;
    }, 1500);
  }
}
