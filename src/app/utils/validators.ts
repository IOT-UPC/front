
export const emailValidator = (control) => {
  const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$/;
  return regex.test(control.value) ? null : { invalidEmail: true };
};


export const emailValidator = (control) => {
  const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$/;
  return regex.test(control.value) ? null : { invalidEmail: true };
};

