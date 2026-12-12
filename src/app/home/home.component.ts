import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  readonly youtubeChannelUrl = 'https://www.youtube.com/@Plumberwork2040';
  readonly facebookPageUrl = 'https://www.facebook.com/profile.php?id=61562644745398';

  highlights = [
    {
      icon: 'fa-solid fa-shield-halved',
      title: 'Genuine Quality',
      desc: 'Durable sanitary fittings and tested plumbing hardware.'
    },
    {
      icon: 'fa-solid fa-tags',
      title: 'Transparent Pricing',
      desc: 'Fair market prices in ৳ with zero hidden charges.'
    },
    {
      icon: 'fa-solid fa-truck-fast',
      title: 'Fast Delivery',
      desc: 'Reliable home delivery across Bangladesh.'
    },
    {
      icon: 'fa-brands fa-whatsapp',
      title: 'Expert Support',
      desc: 'Direct guidance via call or WhatsApp anytime.'
    }
  ];

  constructor(private authService: AuthService) {}

  isAuthenticated(): boolean {
    return this.authService.isUserAuthenticated();
  }
}
