import { Component, computed, inject } from '@angular/core';
import { FlexyButton, FlexyIcon } from 'flexy';
import { SharedService } from '../../services/shared-service';

@Component({
  imports: [FlexyButton, FlexyIcon],
  selector: 'app-topbar',
  styleUrl: './topbar.css',
  templateUrl: './topbar.html',
})
export class Topbar {
  readonly shared = inject(SharedService);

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
    this.shared.isCollapsed.update((isCollapsed) => !isCollapsed);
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
}
