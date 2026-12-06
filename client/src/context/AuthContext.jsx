import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api, { API } from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// Subscribe to a socket event for as long as the component is mounted
export function useSocketEvent(event, handler) {
  const { socket } = useAuth();
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!socket) return;
    const fn = (data) => ref.current(data);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [socket, event]);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  // One JWT-authenticated socket per logged-in user
  useEffect(() => {
    if (!user) return;
    const s = io(API, { auth: { token: localStorage.getItem('token') } });
    setSocket(s);
    return () => { s.disconnect(); setSocket(null); };
  }, [user?._id]);

  const save = ({ token, user }) => { localStorage.setItem('token', token); setUser(user); };
  const value = {
    user, loading, socket,
    login: async (d) => save((await api.post('/auth/login', d)).data),
    register: async (d) => save((await api.post('/auth/register', d)).data),
    logout: () => { localStorage.removeItem('token'); setUser(null); },
    refresh: async () => setUser((await api.get('/auth/me')).data.user),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
