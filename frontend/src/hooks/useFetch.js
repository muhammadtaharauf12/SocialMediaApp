import { useCallback, useEffect, useState } from "react";
import { api, PATH } from "../api/client";
import { mapPerson } from "../api/mappers";

/* fallback: agar backend me wo route nahi hai (error aaye) to demo data dikhao */
export function useFetch(path, map = (d) => d, fallback = null) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    try {
      const raw = await api(path);
      setState({ data: map(raw), loading: false, error: null });
    } catch (e) {
      setState(
        fallback != null
          ? { data: fallback, loading: false, error: null }
          : { data: null, loading: false, error: e.message }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

/* ---- Login hua user: sab components ek hi copy share karte hain ---- */
let meCache = null;
let mePromise = null;
const listeners = new Set();

/* Profile edit ke baad naya user sab jagah bhejne ke liye */
export function setMe(user) {
  meCache = user;
  listeners.forEach((fn) => fn(user));
}

/* Login/logout par purana user saaf karne ke liye */
export function resetMe() {
  meCache = null;
  mePromise = null;
  listeners.forEach((fn) => fn(null));
}

export function useMe() {
  const [me, setLocal] = useState(meCache);

  useEffect(() => {
    listeners.add(setLocal);

    if (!meCache && localStorage.getItem("token")) {
      mePromise ??= api(PATH.me)
        .then((d) => {
          meCache = mapPerson(d.user);
          return meCache;
        })
        .catch(() => {
          mePromise = null;
          return null;
        });
      mePromise.then((u) => u && setLocal(u));
    }

    return () => listeners.delete(setLocal);
  }, []);

  return me;
}