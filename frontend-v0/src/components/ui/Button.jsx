import { Link } from 'react-router-dom';

export default function Button({ variant = 'primary', to, className = '', ...props }) {
  const classes = `btn btn--${variant} ${className}`;
  return to ? <Link to={to} className={classes} {...props} /> : <button type="button" className={classes} {...props} />;
}
