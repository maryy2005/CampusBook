// Accepts @uiz.ac.ma and its subdomains (e.g. @edu.uiz.ac.ma).
const UNIVERSITY_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*uiz\.ac\.ma$/i;

export function validate(values, register) {
  const errors = {};
  if (register && !values.firstName.trim()) errors.firstName = 'Indiquez votre prénom.';
  if (register && !values.lastName.trim()) errors.lastName = 'Indiquez votre nom.';
  if (!values.email.trim()) errors.email = 'Indiquez votre email universitaire.';
  else if (!UNIVERSITY_EMAIL.test(values.email.trim())) errors.email = 'Utilisez votre adresse universitaire (…@edu.uiz.ac.ma).';
  if (!values.password) errors.password = 'Indiquez votre mot de passe.';
  else if (register && values.password.length < 8) errors.password = '8 caractères minimum.';
  return errors;
}
