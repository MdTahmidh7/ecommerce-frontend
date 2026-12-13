import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon, SweetAlertResult } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  constructor() {}

  /**
   * Extracts a clean, user-friendly error message from any HttpErrorResponse
   * (handles JSON objects, stringified JSON from responseType: 'text', and plain text).
   */
  public extractErrorMessage(error: any, fallback: string = 'An unexpected error occurred. Please try again.'): string {
    if (!error) return fallback;

    const payload = error.error;
    if (payload) {
      if (typeof payload === 'object') {
        if (payload.message) return payload.message;
        if (payload.error) return payload.error;
      } else if (typeof payload === 'string') {
        const trimmed = payload.trim();
        if (trimmed.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed?.message) return parsed.message;
            if (parsed?.error) return parsed.error;
          } catch {
            // Fall through to return raw string
          }
        }
        if (trimmed.length > 0 && trimmed.length < 300) {
          return trimmed;
        }
      }
    }

    if (error.message && !String(error.message).startsWith('Http failure response')) {
      return error.message;
    }

    return fallback;
  }

  public success(title: string, text: string): Promise<SweetAlertResult> {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: title,
      text: text,
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true,
      background: '#F9FBFA',
      color: '#1E2E2D',
      iconColor: '#167956',
      customClass: {
        popup: 'compact-swal-toast'
      }
    });
  }

  public confirm(
    title: string,
    text: string,
    confirmButtonText?: string,
    cancelButtonText?: string,
    icon?: SweetAlertIcon
  ): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: icon ?? 'question',
      title: title,
      text: text,
      showCancelButton: true,
      confirmButtonText: confirmButtonText ?? 'Yes, proceed',
      cancelButtonText: cancelButtonText ?? 'Cancel',
      confirmButtonColor: '#176B62',
      cancelButtonColor: '#475569',
      background: '#F9FBFA',
      color: '#1E2E2D',
      width: '360px',
      padding: '1.15rem',
      customClass: {
        popup: 'compact-swal-modal',
        confirmButton: 'compact-swal-btn',
        cancelButton: 'compact-swal-btn'
      }
    });
  }

  public error(title: string, text: string): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'error',
      title: title,
      text: text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#176B62',
      background: '#F9FBFA',
      color: '#1E2E2D',
      iconColor: '#B83B3B',
      width: '360px',
      padding: '1.15rem',
      customClass: {
        popup: 'compact-swal-modal',
        confirmButton: 'compact-swal-btn'
      }
    });
  }
}
