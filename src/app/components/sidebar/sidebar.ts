import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FlexyButton, FlexyIcon } from 'flexy';
import { SharedService } from '../../services/shared-service';

@Component({
  imports: [FlexyButton, FlexyIcon, RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly shared = inject(SharedService);
  readonly isCollapsed = computed(() => this.shared.isCollapsed());

  readonly routes = [
    {
      path: '/overview',
      icon: 'dashboard',
      label: 'Overview',
    },
    {
      path: '/transactions',
      icon: 'change_circle',
      label: 'Transactions',
    },
  ];

  toggleSidebar() {
    this.shared.isCollapsed.update((isCollapsed) => !isCollapsed);
  }

  openTransactionForm() {
    this.shared.openNewTransaction();
  }

  openLoginForm() {
    this.shared.openLoginForm();
  }
}
