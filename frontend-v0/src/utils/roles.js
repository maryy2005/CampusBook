export function isAdminRole(role) {
  const normalized = String(role ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .replace(/^ROLE_/, '');
  return normalized === 'ADMIN' || normalized === 'ADMINISTRATEUR';
}
