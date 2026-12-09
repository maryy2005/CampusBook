import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function UserMenu() {
  const { user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const initial = user.lastName?.charAt(0) || '';
  return (
    <div className="user" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="user__button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="user__avatar">{user.firstName.charAt(0) + initial}</span>
        <span className="user__text">
          <strong>{user.firstName}{initial && ` ${initial}.`}</strong>
          <small>{user.role}</small>
        </span>
      </button>
      {open && (
        <button type="button" className="user__logout" onClick={logout}>
          <LogOut size={15} aria-hidden="true" /> Se déconnecter
        </button>
      )}
    </div>
  );
}
