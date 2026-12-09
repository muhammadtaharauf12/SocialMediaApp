import { useCallback, useEffect, useState } from "react";
import { api, PATH } from "../api/client";
import { mapPost } from "../api/mappers";
import { useMe } from "../hooks/useFetch";
import CreatePost from "./CreatePost";
import PostCard from "./PostCard";

function Feed() {
  const me = useMe();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError("");
    try {
      const d = await api(`${PATH.posts}?page=${p}&limit=10`);
      setPosts((prev) => (p === 1 ? d.posts : [...prev, ...d.posts]));
      setPage(p);
      setPages(d.totalPages);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(1);
  }, [load]);

  return (
    <>
      <CreatePost onCreated={() => load(1)} />

      {error && (
        <p className="p-2 text-[12px] text-[#b3261e]">
          {error}{" "}
          <button onClick={() => load(1)} className="underline">
            Try again
          </button>
        </p>
      )}

      {/* me aane ke baad hi posts dikhao, taake "Liked" sahi dikhe */}
      {me && posts.map((p) => <PostCard key={p._id} post={mapPost(p, me.id)} />)}

      {!loading && !error && posts.length === 0 && (
        <p className="p-2 text-[12px] text-[#6f7075]">
          No posts yet. Pehli post aap likhein.
        </p>
      )}

      {loading && <p className="p-2 text-[12px] text-[#6f7075]">Loading…</p>}

      {!loading && page < pages && (
        <button
          onClick={() => load(page + 1)}
          className="self-center rounded-full border border-[#bbb] bg-white px-5 py-1.5 text-[12px] text-[#555] hover:bg-[#f5f5f5]"
        >
          Load more
        </button>
      )}
    </>
  );
}

export default Feed;