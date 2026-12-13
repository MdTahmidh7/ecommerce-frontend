import {Component, ElementRef, inject, OnInit, QueryList, ViewChildren} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {environment} from '../../../environments/environment';
import {AlertService} from '../../common-service/alert.service';
import {AuthService} from '../../auth/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class AdminLoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  otp: string = '';
  resendDisabled = true;
  countdown = environment.otpExpiryTimeInMin * 60;
  maxCountdown = environment.otpExpiryTimeInMin * 60;
  private countdownInterval: any;

  private authService = inject(AuthService);
  private router = inject(Router);
  private modalService = inject(NgbModal);
  private alertService = inject(AlertService);

  // @ViewChildren('otp1, otp2, otp3, otp4, otp5, otp6') otpInputs!: ElementRef[];
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;


  ngOnInit(): void {
    this.loginForm = new FormGroup({
      name: new FormControl('', Validators.required),
      phoneNumber: new FormControl('', Validators.required)
    });
  }

  onSubmit(modal: any): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.valid) {
      this.loading = true;
      const { name, phoneNumber } = this.loginForm.value;

      this.authService.login(name, phoneNumber).subscribe({
        next: () => {
          this.otp = '';
          this.countdown = this.maxCountdown;
          this.resendDisabled = true;
          this.errorMessage = null;
          this.startCountdown();
          this.modalService.open(modal, {
            backdrop: 'static',
            centered: true,
            keyboard: false,
            windowClass: 'otp-modal-window'
          });
        },
        error: (error) => {
          this.errorMessage = this.alertService.extractErrorMessage(error, 'Login failed. Please try again.');
          this.alertService.error('Login Failed', this.errorMessage);
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
        }
      });
    }
  }

  verifyOTP(): void {
    const phoneNumber = this.loginForm.value.phoneNumber;
    if (this.otp.length === 6) {
      this.authService.verifyOtp(phoneNumber, this.otp).subscribe({
        next: (response: any) => {
          localStorage.setItem('authToken', response.token);
          this.alertService.success('Login Successful', `Welcome ${response.name}`);
          this.modalService.dismissAll();
          this.router.navigate(['/admin/create-product']);
        },
        error: (error) => {
          this.errorMessage = this.alertService.extractErrorMessage(error, 'OTP verification failed.');
          this.alertService.error('Verification Failed', this.errorMessage);
        },
        complete: () => {
          this.loading = false;
        }
      });
    }
  }

  onOtpChange(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const numeric = input.value.replace(/\D/g, '');
    input.value = numeric ? numeric.slice(-1) : '';
    const inputsArray = this.otpInputs.toArray();
    inputsArray[index].nativeElement.value = input.value;

    this.otp = inputsArray.map(el => el.nativeElement.value).join('');

    const nextInput = inputsArray[index + 1];
    if (input.value && nextInput) {
      nextInput.nativeElement.focus();
      nextInput.nativeElement.select();
    }
  }

  onOtpKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;
    const inputsArray = this.otpInputs.toArray();
    if (event.key === 'Backspace' && (!input.value || input.value === '') && index > 0) {
      inputsArray[index - 1].nativeElement.focus();
      inputsArray[index - 1].nativeElement.select();
    }
  }

  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const digits = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (digits && this.otpInputs) {
      const inputsArray = this.otpInputs.toArray();
      digits.split('').forEach((digit, idx) => {
        if (inputsArray[idx]) {
          inputsArray[idx].nativeElement.value = digit;
        }
      });
      this.otp = inputsArray.map(el => el.nativeElement.value).join('');
      const lastIdx = Math.min(digits.length, 5);
      if (inputsArray[lastIdx]) {
        inputsArray[lastIdx].nativeElement.focus();
      }
    }
  }

  getCountdownOffset(): number {
    const circumference = 113.1;
    if (!this.maxCountdown) return 0;
    return circumference * (1 - Math.max(0, this.countdown) / this.maxCountdown);
  }


  resendOTP(): void {
    this.resendDisabled = true;
    this.countdown = this.maxCountdown;
    this.startCountdown();
    // Optionally re-trigger loginAdmin to resend OTP
    const { name, phoneNumber } = this.loginForm.value;
    this.authService.login(name, phoneNumber).subscribe();
  }

  startCountdown(): void {
    clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
        this.resendDisabled = false;
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.countdownInterval);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || field.dirty));
  }

  isFieldValid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.valid && (field.touched || field.dirty));
  }

}
