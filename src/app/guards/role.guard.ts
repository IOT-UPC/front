
export const roleGuard = (roles: string[]) => {
  return (route) => roles.includes(auth.getUser().role);
};

