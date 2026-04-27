
export const errorInterceptor = (req, next) => {
  return next(req).pipe(catchError(err => {
    if (err.status === 401) console.error('Unauthorized');
    return throwError(err);
  }));
};

