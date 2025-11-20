import {Component, OnInit, OnDestroy} from '@angular/core';
import {AuthService} from "../../../core/auth/auth.service";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router, NavigationEnd} from "@angular/router";
import {UserInfoResponseType} from "../../../../types/user-info-response.type";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {filter, takeUntil} from 'rxjs/operators';
import {Subject} from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {

  isLogged: boolean = false;
  user: UserInfoResponseType | null = null;
  activeFragment: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private _snackBar: MatSnackBar,
    private router: Router
  ) {
    this.isLogged = this.authService.getIsLoggedIn();
  }

  ngOnInit(): void {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.updateActiveFragment();
        this.scrollToFragment();
      });

    this.updateActiveFragment();

    this.authService.isLogged$
      .pipe(takeUntil(this.destroy$))
      .subscribe((isLoggedIn: boolean) => {
        this.isLogged = isLoggedIn;

        if (isLoggedIn) {
          this.loadUserInfo();
        } else {
          this.user = null;
        }
      });

    if (this.isLogged) {
      this.loadUserInfo();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private scrollToElement(fragment: string): void {
    const element = document.getElementById(fragment);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });
    }
  }

  private scrollToFragment(): void {
    const tree = this.router.parseUrl(this.router.url);
    const fragment = tree.fragment;

    if (fragment) {
      setTimeout(() => {
        this.scrollToElement(fragment);
      }, 100);
    }
  }

  private loadUserInfo(): void {
    this.authService.getUserInfo()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: UserInfoResponseType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }

          const userDataResponse = data as UserInfoResponseType;
          if (userDataResponse) {
            this.user = userDataResponse;
          }
        },
        error: (error) => {
          this._snackBar.open("Ошибка получения данных пользователя");
        }
      });
  }

  private updateActiveFragment(): void {
    const tree = this.router.parseUrl(this.router.url);
    this.activeFragment = tree.fragment || '';
  }

  isFragmentActive(fragment: string): boolean {
    return this.activeFragment === fragment;
  }

  isRouteActive(route: string): boolean {
    return this.router.url.includes(route);
  }

  logout(): void {
    this.authService.logout()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.doLogout();
        },
        error: () => {
          this.doLogout();
        }
      });
  }

  doLogout(): void {
    this.authService.removeTokens();
    this.authService.userId = null;
    this.user = null;
    this._snackBar.open("Вы вышли из системы");
    this.router.navigate(['/']);
  }
}
