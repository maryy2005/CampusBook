import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { USE_MOCKS } from '../config/api';
import { userService } from '../services/userService';
import { notificationService } from '../services/notificationService';
import { isDown, setDown } from '../services/mock/mockServer';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

/** Shared state: the signed-in user and the health of the four services. */
export function AppProvider({ children }) {
  const [user, setUser] = useState(() => userService.getSession()?.user || null);
  const [health, setHealth] = useState([]);
  const [revision, setRevision] = useState(0); // bumps to make pages reload

  const refreshHealth = useCallback(() => notificationService.getServicesHealth().then(setHealth), []);
  useEffect(() => { refreshHealth(); }, [refreshHealth, revision]);

  const retry = useCallback(() => {
    if (USE_MOCKS) setDown('resource', false); // the simulated service "comes back"
    setRevision((r) => r + 1);
  }, []);

  // Demo only: lets you show the outage screen of the prototype.
  const toggleOutage = useCallback(() => {
    if (!USE_MOCKS) return;
    setDown('resource', !isDown('resource'));
    setRevision((r) => r + 1);
  }, []);

  const login = async (credentials) => setUser((await userService.login(credentials)).user);
  const register = async (data) => setUser((await userService.register(data)).user);
  const logout = () => { userService.logout(); setUser(null); };

  const resourcesDown = health.some((s) => s.name === 'resource' && !s.up);

  return (
    <AppContext.Provider
      value={{ user, login, register, logout, health, resourcesDown, revision, retry, toggleOutage }}
    >
      {children}
    </AppContext.Provider>
  );
}
