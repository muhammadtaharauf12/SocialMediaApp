
import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Paperclip, MapPin, Smile, X } from "lucide-react";
import SafeImg from "./SafeImg";
import { api, PATH } from "../api/client";
import { useMe } from "../hooks/useFetch";

function CreatePost({ onCreated }) {
  const me = useMe();

  const [postText, setPostText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  // Image preview URL cleanup
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Select image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Remove selected image
  const removeImage = () => {
    setSelectedImage(null);
    setPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Create post
  const handlePost = async () => {
    if (!postText.trim() || busy) return;

    setBusy(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("content", postText.trim());

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      await api(PATH.posts, {
        method: "POST",
        body: formData
      });

      setPostText("");
      setSelectedImage(null);
      setPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      onCreated?.();

    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl bg-white p-3">

      {/* Avatar + input */}
      <div className="flex items-center gap-3">
        <SafeImg
          src={me?.avatar}
          alt={me?.name ?? "Profile"}
          fallback="bg-[#1f1f24]"
          className="h-[28px] w-[28px] rounded-full object-cover"
        />

        <input
          type="text"
          placeholder="What's on your mind?"
          aria-label="What's on your mind?"
          value={postText}
          maxLength={2000}
          onChange={(e) => setPostText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handlePost()}
          className="h-[33px] flex-1 rounded-full bg-[#efeff0] px-4 text-[12px] outline-none placeholder:text-[#8a8a90]"
        />
      </div>

      {/* Image preview */}
      {preview && (
        <div className="relative mt-3 overflow-hidden rounded-xl border border-[#eeeeef]">
          <img
            src={preview}
            alt="Selected post"
            className="max-h-[350px] w-full object-contain"
          />

          <button
            type="button"
            onClick={removeImage}
            aria-label="Remove image"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Hidden image input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleImageChange}
        className="hidden"
      />

      {/* Actions */}
      <div className="mt-3 flex items-center justify-between pl-1">
        <div className="flex items-center gap-3 text-[#9a9aa0]">

          <button
            type="button"
            aria-label="Add photo"
            onClick={() => fileInputRef.current?.click()}
            className="hover:text-[#5062bd]"
          >
            <ImageIcon size={17} />
          </button>

          <button
            type="button"
            aria-label="Attach file"
            className="hover:text-[#5062bd]"
          >
            <Paperclip size={17} />
          </button>

          <button
            type="button"
            aria-label="Add location"
            className="hover:text-[#5062bd]"
          >
            <MapPin size={17} />
          </button>

          <button
            type="button"
            aria-label="Add emoji"
            className="hover:text-[#5062bd]"
          >
            <Smile size={17} />
          </button>
        </div>

        <button
          onClick={handlePost}
          disabled={!postText.trim() || busy}
          className="rounded-full border border-[#bbb] bg-white px-5 py-1 text-[12px] text-[#555] hover:bg-[#f5f5f5] disabled:opacity-60"
        >
          {busy ? "Posting…" : "Post"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-[11px] text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
}

export default CreatePost;
