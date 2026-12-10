import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {
  private router = inject(Router);

  teamMembers = [
    {
      name: 'Ivan Marchenko',
      role: 'CEO & Founder',
      image: 'https://media.licdn.com/dms/image/v2/D4E03AQEcBHFUDfAM9g/profile-displayphoto-scale_400_400/B4EZkLIoTaIoAk-/0/1756828436998?e=1766016000&v=beta&t=9s2tlbQobVzj8fPlJGJBLbujpMx24tcZElo_v22pT0E',
      bio: 'Visionary leader with 8+ years in tech industry'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=400&fit=crop',
      bio: 'Expert in computer architecture and custom builds'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Customer Success',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop',
      bio: 'Passionate about delivering exceptional service'
    },
    {
      name: 'David Park',
      role: 'Lead Hardware Engineer',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop',
      bio: 'Specialist in high-performance computing solutions'
    }
  ];

  values = [
    {
      icon: 'track_changes',
      title: 'Our Mission',
      description: 'To provide high-quality, custom-built computers that empower individuals and businesses to achieve their goals through cutting-edge technology.'
    },
    {
      icon: 'workspace_premium',
      title: 'Quality First',
      description: 'We source only premium components from trusted manufacturers and subject every build to rigorous testing before delivery.'
    },
    {
      icon: 'group',
      title: 'Customer Focused',
      description: 'Your success is our success. We offer personalized consultations and ongoing support to ensure you get the perfect system.'
    },
    {
      icon: 'bolt',
      title: 'Innovation',
      description: 'We stay ahead of technology trends to offer the latest and most powerful computing solutions on the market.'
    }
  ];

  onNavigate(path: string) {
    this.router.navigate([path]);
  }
}
