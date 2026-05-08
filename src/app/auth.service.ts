
export class AuthService {
  private isLoggedIn = false;
  login(credentials: any) {
    console.log('Logging in...', credentials);
    this.isLoggedIn = true;
  }
  logout() {
    this.isLoggedIn = false;
  }
  getStatus() {
    return this.isLoggedIn;
  }
}


export class AuthService {
  private isLoggedIn = false;
  login(credentials: any) {
    console.log('Logging in...', credentials);
    this.isLoggedIn = true;
  }
  logout() {
    this.isLoggedIn = false;
  }
  getStatus() {
    return this.isLoggedIn;
  }
}


private destroy$ = new Subject<void>();
ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }


// Fixed session persistence
localStorage.setItem('lastActive', Date.now().toString());


googleLogin() { window.location.href = '/api/auth/google'; }


this.token = null;

