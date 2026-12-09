
import { FILE_BASE } from "./client";

const id = (x) => x?._id ?? x?.id;

export const fileUrl = (u) => {
  if (!u || typeof u !== "string" || !u.trim()) return null;

  const url = u.trim();

  if (/^(https?:|data:|blob:)/i.test(url)) {
    return url;
  }

  return `${FILE_BASE.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

/* Backend user mapping */
export const mapPerson = (u = {}) => ({
  id: id(u),
  name: u.username || u.name || "Unknown",
  avatar: fileUrl(u.profilePicture || u.avatar),
  bio: u.bio || "",
});

/* Backend post mapping */
export const mapPost = (p, meId) => ({
  id: id(p),
  author: mapPerson(p.user),
  text: p.content ?? "",
  image: fileUrl(p.image),
  createdAt: p.createdAt,
  likes: p.likes?.length ?? 0,
  liked: !!meId && (p.likes ?? []).some(
    (x) => String(x?._id ?? x) === String(meId)
  ),
});

/* Backend comment mapping */
export const mapComment = (c) => ({
  id: id(c),
  author: mapPerson(c.user),
  text: c.content,
  createdAt: c.createdAt,
});

export const mapEvent = (e) => ({
  id: id(e),
  title: e.title ?? e.name,
  date: e.date,
  place: e.place ?? e.location ?? "",
  kind: e.type ?? e.category ?? ""
});

export const mapBirthday = (b) => ({
  ...mapPerson(b.user ?? b),
  date: b.date ?? b.birthday,
  age: b.age
});

export const mapGroup = (g) => ({
  id: id(g),
  name: g.name ?? g.title,
  avatar: fileUrl(g.avatar ?? g.image)
});

export const mapChats = (c = {}) => ({
  community: (c.community ?? []).map(mapGroup),
  groups: (c.groups ?? []).map(mapGroup),
  online: (c.online ?? []).map(mapPerson),
});

/* Date helpers */
export const fullDate = (d) =>
  new Date(d).toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit"
  });

export const dayLabel = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long"
  });

export const eventDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long"
  });

export function timeAgo(d) {
  const m = Math.floor((Date.now() - new Date(d)) / 60000);

  if (m < 1) return "just now";
  if (m < 60) return `${m} min. ago`;

  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ago` : fullDate(d);
}
