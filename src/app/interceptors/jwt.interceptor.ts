
<<<<<<< HEAD
export const jwtInterceptor = (req, next) => {
  const token = localStorage.getItem('token');
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', 'Bearer ' + token)
    });
    return next(cloned);
  }
  return next(req);
=======
// Added auto-refresh logic
const refreshToken = () => {
  console.log('Refreshing token...');
>>>>>>> fix/token-refresh
};


export const jwtInterceptor = (req, next) => {
  const token = localStorage.getItem('token');
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', 'Bearer ' + token)
    });
    return next(cloned);
  }
  return next(req);
};


// Added auto-refresh logic
const refreshToken = () => {
  console.log('Refreshing token...');
};


if (err.status === 401) {
  this.auth.logout();
  this.router.navigate(['/login']);
}

