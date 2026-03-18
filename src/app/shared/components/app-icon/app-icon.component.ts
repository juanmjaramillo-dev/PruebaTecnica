import { Component, input } from '@angular/core';

export type AppIconName = 'brand' | 'radar' | 'deck' | 'pulse';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    @switch (name()) {
      @case ('brand') {
        <svg [class]="sizeClass()" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" [attr.aria-hidden]="decorative()">
          <circle cx="48" cy="48" r="46" fill="#FFFDF9"/>
          <circle cx="48" cy="48" r="45" stroke="#E7DED3" stroke-width="2"/>
          <path d="M22 60C22 45.6406 33.6406 34 48 34C62.3594 34 74 45.6406 74 60" stroke="#1C1714" stroke-width="10" stroke-linecap="round"/>
          <path d="M31 60L41.5 49.5L49 56L64.5 40.5" stroke="#C9653D" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="64.5" cy="40.5" r="5" fill="#A85030"/>
          <rect x="43" y="18" width="10" height="18" rx="5" fill="#1C1714"/>
        </svg>
      }
      @case ('radar') {
        <svg [class]="sizeClass()" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" [attr.aria-hidden]="decorative()">
          <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>
          <circle cx="16" cy="16" r="6.5" stroke="currentColor" stroke-width="2"/>
          <path d="M16 7V11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M25 16H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M16 16L21 11" stroke="#C9653D" stroke-width="2.25" stroke-linecap="round"/>
          <circle cx="21" cy="11" r="2" fill="#A85030"/>
        </svg>
      }
      @case ('deck') {
        <svg [class]="sizeClass()" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" [attr.aria-hidden]="decorative()">
          <rect x="4" y="5" width="24" height="22" rx="8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>
          <path d="M10 12.5H22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M10 17H18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M10 21.5H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <rect x="20" y="15" width="4" height="6" rx="2" fill="#C9653D"/>
        </svg>
      }
      @case ('pulse') {
        <svg [class]="sizeClass()" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" [attr.aria-hidden]="decorative()">
          <rect x="5" y="4" width="22" height="24" rx="7" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>
          <path d="M10 20L13 16L16 18.5L20 12L22 14" stroke="#C9653D" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M10 9.5H22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <circle cx="22" cy="14" r="2.25" fill="#A85030"/>
        </svg>
      }
    }
  `,
})
export class AppIconComponent {
  readonly name = input.required<AppIconName>();
  readonly sizeClass = input('h-4 w-4');
  readonly decorative = input(true);
}