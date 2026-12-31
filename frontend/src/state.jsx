import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthCtx = createContext(null);
const CartCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
export const useCart = () => useContext(CartCtx);
const WishCtx = createContext({ ids: [], count: 0, has: () => false, toggle: () => {} });
export const useWishlist = () => useContext(WishCtx);

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('snt_user', null));
  const save = (res) => {
    localStorage.setItem('snt_token', res.token);
    localStorage.setItem('snt_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };
  const logout = useCallback(() => {
    localStorage.removeItem('snt_token');
    localStorage.removeItem('snt_user');
    setUser(null);
  }, []);
  const login = async (email, password) => save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (body) => save(await api('/auth/register', { method: 'POST', body }));
  const updateProfile = async (body) => {
    const u = await api('/auth/me', { method: 'PATCH', body });
    localStorage.setItem('snt_user', JSON.stringify(u));
    setUser(u);
  };

  useEffect(() => {
    if (!localStorage.getItem('snt_token')) return;
    api('/auth/me').then((u) => { localStorage.setItem('snt_user', JSON.stringify(u)); setUser(u); })
      .catch((e) => { if (e.status === 401) logout(); });
  }, [logout]);

  const value = useMemo(() => ({ user, login, register, logout, updateProfile }), [user, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

// Giỏ hàng lưu ở localStorage nên khách chưa đăng nhập vẫn giữ được giỏ.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => read('snt_cart', []));
  useEffect(() => { localStorage.setItem('snt_cart', JSON.stringify(items)); }, [items]);

  const add = (item, qty = 1) => setItems((cur) => {
    const max = item.stock ?? 99;
    const found = cur.find((x) => x.variantId === item.variantId);
    if (found) return cur.map((x) => (x.variantId === item.variantId ? { ...x, stock: max, price: item.price, qty: Math.min(x.qty + qty, max) } : x));
    return [...cur, { ...item, qty: Math.min(qty, max) }];
  });
  const setQty = (id, qty) => setItems((cur) => cur.map((x) => (x.variantId === id ? { ...x, qty: Math.max(1, Math.min(qty, x.stock ?? 99)) } : x)));
  const remove = (id) => setItems((cur) => cur.filter((x) => x.variantId !== id));
  const clear = () => setItems([]);
  const count = items.reduce((s, x) => s + x.qty, 0);
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);

  const value = useMemo(() => ({ items, add, setQty, remove, clear, count, subtotal }), [items]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

// Danh sách yêu thích lưu ở trình duyệt (không cần đăng nhập).
export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => read('snt_wish', []));
  useEffect(() => { localStorage.setItem('snt_wish', JSON.stringify(ids)); }, [ids]);
  const value = useMemo(() => ({
    ids, count: ids.length, has: (id) => ids.includes(id),
    toggle: (id) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])),
  }), [ids]);
  return <WishCtx.Provider value={value}>{children}</WishCtx.Provider>;
}
