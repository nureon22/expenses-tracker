import { Component, computed, inject } from '@angular/core';
import { FlexyButton, FlexyIcon } from 'flexy';
import { SharedService } from '../../services/shared-service';
import { FirebaseService } from '../../services/firebase-service';

@Component({
  imports: [FlexyButton, FlexyIcon],
  selector: 'app-topbar',
  styleUrl: './topbar.css',
  templateUrl: './topbar.html',
})
export class Topbar {
  readonly shared = inject(SharedService);
  readonly firebase = inject(FirebaseService);
  readonly isSidebarCollapsed = computed(() => this.shared.isSidebarCollapsed());

  readonly themeButtonIcon = computed(() => {
    switch (this.shared.preferredTheme()) {
      case 'auto':
        return 'routine';
      case 'dark':
        return 'dark_mode';
      case 'light':
        return 'light_mode';
    }
  });

  toggleSidebar() {
    this.shared.isSidebarCollapsed.update((isCollapsed) => !isCollapsed);
  }

  togglePreferredTheme() {
    this.shared.preferredTheme.update((theme) => {
      switch (theme) {
        case 'auto':
          return 'dark';
        case 'dark':
          return 'light';
        case 'light':
          return 'dark';
      }
    });
  }

  login() {
    this.shared.openLoginForm();
  }

  logout() {
    const user = this.firebase.user();
    if (user) {
      const isPrompted = window.confirm('Are you sure to logout of ' + user.email);

      if (isPrompted) {
        this.firebase.logout();
      }
    }
  }
}
