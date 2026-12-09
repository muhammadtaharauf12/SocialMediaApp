
import { useEffect, useState } from "react";
import {
  MoreHorizontal,
  ThumbsUp,
  MessageCircle,
  Send
} from "lucide-react";

import SafeImg from "./SafeImg";
import { api, PATH } from "../api/client";
import { mapComment, timeAgo } from "../api/mappers";

function PostCard({ post }) {
  const [liked, setLiked] = useState(post.liked || false);
  const [likes, setLikes] = useState(post.likes || 0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeError, setLikeError] = useState("");

  const [showComment, setShowComment] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Sync likes when post data changes
  useEffect(() => {
    setLiked(post.liked || false);
    setLikes(post.likes || 0);
  }, [post.id, post.liked, post.likes]);

  // Load comments from MongoDB
  const loadComments = async () => {
    setCommentsLoading(true);
    setCommentError("");

    try {
      const data = await api(`${PATH.comments}/${post.id}`);
      setComments((data.comments || []).map(mapComment));
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Load comments on page refresh too
  useEffect(() => {
    loadComments();
  }, [post.id]);

  // Toggle comments
  const toggleComments = () => {
    setShowComment((prev) => !prev);
  };

  // Add comment
  const handleComment = async (e) => {
    e.preventDefault();

    const content = commentText.trim();

    if (!content || commentLoading) return;

    setCommentLoading(true);
    setCommentError("");

    try {
      const data = await api(`${PATH.comments}/${post.id}`, {
        method: "POST",
        body: { content }
      });

      if (data.comment) {
        setComments((prev) => [
          mapComment(data.comment),
          ...prev
        ]);
      }

      setCommentText("");
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentLoading(false);
    }
  };

  // Like / Unlike post through backend
  const handleLike = async () => {
    if (likeLoading) return;

    setLikeLoading(true);
    setLikeError("");

    const previousLiked = liked;
    const previousLikes = likes;
    const nextLiked = !previousLiked;

    // Optimistic UI update
    setLiked(nextLiked);
    setLikes((prev) => Math.max(0, prev + (nextLiked ? 1 : -1)));

    try {
      const data = await api(
        `${PATH.posts}/${post.id}/like`,
        {
          method: nextLiked ? "POST" : "DELETE"
        }
      );

      if (typeof data.likesCount === "number") {
        setLikes(data.likesCount);
      }
    } catch (error) {
      // Restore previous state if request fails
      setLiked(previousLiked);
      setLikes(previousLikes);
      setLikeError(error.message);
    } finally {
      setLikeLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-white p-4">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <SafeImg
            src={post.author?.avatar}
            alt={post.author?.name}
            fallback="bg-[#c9c9cd]"
            className="h-[34px] w-[34px] rounded-full object-cover"
          />

          <div>
            <h3 className="text-[13px] text-[#252525]">
              {post.author?.name || "Unknown"}
            </h3>

            <p className="mt-0.5 text-[10px] text-[#6f7075]">
              {post.createdAt ? timeAgo(post.createdAt) : ""}
            </p>
          </div>
        </div>

        <button
          aria-label="More"
          className="text-[#999] hover:text-black"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      {/* Post Text */}
      {post.text && (
        <p className="my-3 text-[13px] leading-[19px] text-[#292929]">
          {post.text}
        </p>
      )}

      {/* Post Image */}
      {post.image && (
        <SafeImg
          src={post.image}
          alt="Post"
          fallback="bg-[#e5e5e5]"
          className="mt-3 max-h-[400px] w-full rounded-lg object-cover"
        />
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center justify-between text-[12px]">

        <button
          onClick={handleLike}
          disabled={likeLoading}
          className="flex items-center gap-2 text-[#3f51d3] disabled:opacity-60"
        >
          <ThumbsUp
            size={16}
            fill={liked ? "currentColor" : "none"}
          />

          <span>{liked ? "Liked" : "Like"}</span>

          <span className="rounded-full bg-[#e6eafb] px-2 py-0.5 text-[10px]">
            {likes}
          </span>
        </button>

        <div className="flex items-center gap-4 text-[#6f7075]">

          <button
            onClick={toggleComments}
            className="flex items-center gap-1.5"
          >
            <MessageCircle size={16} />
            Comment

            <span className="rounded-full bg-[#efeff0] px-2 py-0.5 text-[10px]">
              {comments.length}
            </span>
          </button>

          <button className="flex items-center gap-1.5">
            <Send size={15} />
            Share
          </button>

        </div>
      </div>

      {likeError && (
        <p className="mt-2 text-[11px] text-red-600">
          {likeError}
        </p>
      )}

      {/* Comments Section */}
      {showComment && (
        <div className="mt-3 border-t border-[#e9e9ec] pt-3">

          <form
            onSubmit={handleComment}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              name="comment"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              maxLength={1000}
              className="w-full rounded-full bg-[#efeff0] px-4 py-2 text-[12px] outline-none"
            />

            <button
              type="submit"
              disabled={!commentText.trim() || commentLoading}
              className="rounded-full bg-[#303B35] px-4 py-2 text-[12px] text-white disabled:opacity-50"
            >
              {commentLoading ? "..." : "Send"}
            </button>
          </form>

          {commentError && (
            <p className="mt-2 text-[11px] text-red-600">
              {commentError}
            </p>
          )}

          {commentsLoading ? (
            <p className="mt-3 text-[12px] text-[#777]">
              Loading comments...
            </p>
          ) : (
            <div className="mt-3 space-y-3">

              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex items-start gap-2"
                >
                  <SafeImg
                    src={comment.author?.avatar}
                    alt={comment.author?.name}
                    fallback="bg-[#c9c9cd]"
                    className="h-[30px] w-[30px] rounded-full object-cover"
                  />

                  <div className="flex-1 rounded-xl bg-[#f3f3f4] px-3 py-2">
                    <p className="text-[12px] font-semibold text-[#252525]">
                      {comment.author?.name}
                    </p>

                    <p className="mt-1 break-words text-[12px] text-[#444]">
                      {comment.text}
                    </p>

                    <p className="mt-1 text-[10px] text-[#888]">
                      {comment.createdAt
                        ? timeAgo(comment.createdAt)
                        : ""}
                    </p>
                  </div>
                </div>
              ))}

              {!commentsLoading && comments.length === 0 && (
                <p className="text-center text-[12px] text-[#888]">
                  No comments yet. Be the first to comment!
                </p>
              )}

            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default PostCard;
