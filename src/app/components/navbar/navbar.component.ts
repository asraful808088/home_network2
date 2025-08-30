import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { setUser, setUserStage } from '../../store/user/actions/user.actions';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnChanges {
  currentPath: String;
  @Input() showMenu: boolean;
  @Output() onCloseNav!: EventEmitter<void>;
  constructor(private router: Router, private store: Store) {
    this.currentPath = '/';
    this.router.events.subscribe(() => {
      this.currentPath = this.router.url;
    });
    this.showMenu = true;
    this.onCloseNav = new EventEmitter();
  }
  ngOnChanges(changes: any): void {
    if (changes['showMenu'] != null) {
      this.showMenu = changes['showMenu'].currentValue;
    }
  }
  onChangeNavIndex(path: any): void {
    this.router.navigate([path]);
  }
  ngOnInit(): void {}

  onClose(): void {
    this.onCloseNav.emit();
  }

  checkActivePath(path: any): boolean {
    
    if (path == this.currentPath) {
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.setItem('USER_ID', '');
    localStorage.setItem('USER_EMAIL', '');
    localStorage.setItem('USER_USERNAME', '');
    this.store.dispatch(
      setUser({
        id: null,
        username: null,
        email: null,
        role:null
      })
    );
    this.store.dispatch(
      setUserStage({
        stage: null,
      })
    );

    this.router.navigate(['/auth']);
  }
}
