
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import SafeImg from "../components/SafeImg";
import { api, PATH } from "../api/client";
import { mapPerson, mapPost, fileUrl } from "../api/mappers";
import { setMe } from "../hooks/useFetch";

const field =
  "w-full rounded-xl bg-[#efeff0] px-4 py-2.5 text-[13px] outline-none placeholder:text-[#8a8a90] focus:ring-2 focus:ring-[#3f51d3]";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    username: "",
    bio: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [p, mine] = await Promise.all([
          api(PATH.me),
          api(`${PATH.posts}/my`),
        ]);

        if (!active) return;

        setUser(mapPerson(p.user));
        setEmail(p.user.email ?? "");

        setCounts({
          followers: p.user.followers?.length ?? 0,
          following: p.user.following?.length ?? 0,
        });

        setPosts(mine.posts || []);
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const startEdit = () => {
    setForm({
      username: user.name,
      bio: user.bio || "",
    });

    setImage(null);
    setPreview(fileUrl(user.avatar) || "");
    setFormError("");
    setSaved(false);
    setEditing(true);
  };

  const set = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setFormError("");
    setImage(file);

    setPreview((oldPreview) => {
      if (oldPreview.startsWith("blob:")) {
        URL.revokeObjectURL(oldPreview);
      }

      return URL.createObjectURL(file);
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");

    const username = form.username.trim();
    const bio = form.bio.trim();

    if (username.length < 3 || username.length > 30) {
      setFormError("Username 3 se 30 characters ka hona chahiye");
      return;
    }

    if (bio.length > 200) {
      setFormError("Bio maximum 200 characters ka ho sakta hai");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("username", username);
      formData.append("bio", bio);

      if (image) {
        formData.append("profilePicture", image);
      }

      const d = await api(PATH.me, {
        method: "PUT",
        body: formData,
      });

      if (!d.success || !d.user) {
        throw new Error(d.message || "Profile update failed");
      }

      const updated = mapPerson(d.user);

      // Refresh image URL after a successful upload
      if (image && updated.avatar) {
        updated.avatar = `${updated.avatar}${
          updated.avatar.includes("?") ? "&" : "?"
        }t=${Date.now()}`;
      }

      console.log("Backend image path:", d.user.profilePicture);
      console.log("Frontend image URL:", updated.avatar);

      setUser(updated);
      setEmail(d.user.email ?? email);
      setMe(updated);

      setImage(null);

      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }

      setPreview("");
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");
    setFormError("");
    setEditing(false);
  };

  return (
    <div className="flex h-screen flex-col bg-white font-['Red_Hat_Display',system-ui,sans-serif] text-[#1f1f24]">
      <Navbar />

      <div className="flex-1 overflow-y-auto bg-[#f5f5f6] [scrollbar-width:thin] [scrollbar-color:#c4c4c9_transparent]">
        <div className="mx-auto flex max-w-[720px] flex-col gap-4 p-4">

          {loading && (
            <p className="p-2 text-[12px] text-[#6f7075]">
              Loading…
            </p>
          )}

          {error && (
            <p role="alert" className="p-2 text-[12px] text-[#b3261e]">
              {error}
            </p>
          )}

          {user && (
            <section className="rounded-xl bg-white p-5">

              {!editing && (
                <div className="flex items-start gap-4">
                  <SafeImg
                    src={user.avatar}
                    alt={user.name}
                    fallback="bg-[#1f1f24]"
                    className="h-[76px] w-[76px] shrink-0 rounded-full object-cover text-[28px]"
                  />

                  <div className="min-w-0 flex-1">
                    <h1 className="text-[22px] font-bold leading-tight">
                      {user.name}
                    </h1>

                    <p className="text-[12px] text-[#6f7075]">
                      {email}
                    </p>

                    <p className="mt-3 whitespace-pre-line text-[13px] leading-[19px]">
                      {user.bio || (
                        <span className="text-[#6f7075]">
                          No Bio Right Now.
                        </span>
                      )}
                    </p>

                    <p className="mt-3 text-[12px] text-[#6f7075]">
                      <b className="text-[#1f1f24]">
                        {counts.followers}
                      </b> followers
                      {"  "}
                      <b className="text-[#1f1f24]">
                        {counts.following}
                      </b> following
                      {"  "}
                      <b className="text-[#1f1f24]">
                        {posts.length}
                      </b> posts
                    </p>

                    {saved && (
                      <p role="status" className="mt-2 text-[12px] text-[#1b7f3b]">
                        Profile save ho gaya.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={startEdit}
                    className="shrink-0 rounded-full border border-[#bbb] bg-white px-4 py-1.5 text-[12px] hover:bg-[#f5f5f5]"
                  >
                    Edit profile
                  </button>
                </div>
              )}

              {editing && (
                <form onSubmit={save} className="space-y-4">
                  <h2 className="text-[18px] font-bold">
                    Edit profile
                  </h2>

                  {/* Profile Picture */}
                  <div className="flex items-center gap-4">
                    <SafeImg
                      src={preview}
                      alt=""
                      className="h-[64px] w-[64px] shrink-0 rounded-full object-cover"
                    />

                    <div className="flex-1">
                      <label
                        htmlFor="pp"
                        className="mb-1 block text-[12px] font-medium"
                      >
                        Profile Picture
                      </label>

                      <label
                        htmlFor="pp"
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#bbb] bg-white px-4 py-2 text-[12px] font-medium text-[#1f1f24] transition hover:bg-[#f5f5f5]"
                      >
                        Choose Image
                      </label>

                      <input
                        id="pp"
                        name="profilePicture"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImage}
                        className="hidden"
                      />

                      <p className="mt-2 text-[11px] text-[#6f7075]">
                        {image
                          ? image.name
                          : "JPG, PNG or WEBP · Max 5MB"}
                      </p>
                    </div>
                  </div>

                  {/* Username */}
                  <div>
                    <label
                      htmlFor="un"
                      className="mb-1 block text-[12px] font-medium"
                    >
                      Username
                    </label>

                    <input
                      id="un"
                      name="username"
                      type="text"
                      className={field}
                      value={form.username}
                      onChange={set("username")}
                      minLength={3}
                      maxLength={30}
                      required
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label
                      htmlFor="bio"
                      className="mb-1 block text-[12px] font-medium"
                    >
                      Bio
                    </label>

                    <textarea
                      id="bio"
                      name="bio"
                      rows={3}
                      className={field}
                      value={form.bio}
                      onChange={set("bio")}
                      maxLength={200}
                      placeholder="Write something about yourself..."
                    />

                    <p className="mt-1 text-right text-[11px] text-[#6f7075]">
                      {form.bio.length}/200
                    </p>
                  </div>

                  {formError && (
                    <p role="alert" className="text-[12px] text-[#b3261e]">
                      {formError}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-full bg-[#3f51d3] px-5 py-2 text-[12px] font-bold text-white hover:bg-[#3544b5] disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Save changes"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className="rounded-full border border-[#bbb] bg-white px-5 py-2 text-[12px] hover:bg-[#f5f5f5]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {user && (
            <>
              <h2 className="px-1 text-[15px] font-bold">
                My posts
              </h2>

              {posts.length === 0 && (
                <p className="px-1 text-[12px] text-[#6f7075]">
                  You haven't made any posts yet.
                </p>
              )}

              {posts.map((p) => (
                <PostCard
                  key={p._id}
                  post={mapPost(p, user.id)}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
