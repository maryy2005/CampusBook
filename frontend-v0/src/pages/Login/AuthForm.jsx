import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { USE_MOCKS } from '../../config/api';
import { useApp } from '../../context/AppContext';
import { validate } from './validation';

const EMPTY = { firstName: '', lastName: '', role: 'Étudiant', email: '', password: '', confirmPassword: '' };

export default function AuthForm({ register }) {
  const app = useApp();
  const { state } = useLocation();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values, register);
    setErrors(found);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    const { confirmPassword, ...accountValues } = values;
    const data = { ...accountValues, email: values.email.trim() };
    try {
      // On success, LoginPage redirects.
      if (register) await app.register(data);
      else await app.login({ email: data.email, password: data.password });
    } catch (e) {
      setFailure(e.message);
      setBusy(false);
    }
  };

  return (
    <form className="auth__form" onSubmit={submit} noValidate>
      <h2>{register ? 'Créer un compte' : 'Connexion'}</h2>
      <p className="auth__intro">Étudiants et professeurs utilisent leur adresse universitaire.</p>

      {register && (
        <>
          <TextField label="Prénom" autoComplete="given-name" {...bind('firstName')} />
          <TextField label="Nom" autoComplete="family-name" {...bind('lastName')} />
          <div className="field">
            <label htmlFor="role">Profil</label>
            <select id="role" value={values.role} onChange={(e) => setValues({ ...values, role: e.target.value })}>
              <option>Étudiant</option>
              <option>Professeur</option>
            </select>
          </div>
        </>
      )}
      <TextField label="Email universitaire" type="email" autoComplete="email"
        placeholder="prenom.nom@edu.uiz.ac.ma" {...bind('email')} />
      <div className="auth-password-field">
        <TextField label="Mot de passe" type={showPassword ? 'text' : 'password'}
          autoComplete={register ? 'new-password' : 'current-password'} {...bind('password')} />
        <button className="password-visibility" type="button" aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {register && <div className="auth-password-field"><TextField label="Confirmer le mot de passe" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" {...bind('confirmPassword')} /><button className="password-visibility" type="button" aria-label={showConfirmPassword ? 'Masquer la confirmation du mot de passe' : 'Afficher la confirmation du mot de passe'} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)}>{showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>}

      {failure && <p className="field__error" role="alert">{failure}</p>}
      <Button type="submit" className="btn--block auth__submit" disabled={busy}>
        {register ? 'Créer mon compte' : 'Se connecter'}
      </Button>

      <p className="auth__switch">
        {register ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
        <Link to={register ? '/connexion' : '/inscription'} state={state}>
          {register ? 'Se connecter' : 'Créer un compte'}
        </Link>
      </p>
      {USE_MOCKS && <p className="auth__demo">Mode démonstration : aucune authentification réelle.</p>}
    </form>
  );
}
