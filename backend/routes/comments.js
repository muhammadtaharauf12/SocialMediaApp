
const express = require("express");
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ADD COMMENT
router.post("/:postId", authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    const { postId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Post ID"
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty"
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters"
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const comment = await Comment.create({
      post: postId,
      user: req.userId,
      content: content.trim()
    });

    const savedComment = await Comment.findById(comment._id)
      .populate("user", "username profilePicture");

    res.status(201).json({
      success: true,
      message: "Comment added successfully!",
      comment: savedComment
    });

  } catch (error) {
    console.error("ADD COMMENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add comment"
    });
  }
});


// GET POST COMMENTS
router.get("/:postId", async (req, res) => {
  try {
    const { postId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Post ID"
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const comments = await Comment.find({
      post: postId
    })
      .populate("user", "username profilePicture")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      totalComments: comments.length,
      comments
    });

  } catch (error) {
    console.error("GET COMMENTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get comments"
    });
  }
});


// UPDATE COMMENT
router.put("/:commentId", authMiddleware, async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;

    if (!/^[0-9a-fA-F]{24}$/.test(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Comment ID"
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty"
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters"
      });
    }

    const comment = await Comment.findOne({
      _id: commentId,
      user: req.userId
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or not authorized"
      });
    }

    comment.content = content.trim();

    await comment.save();

    const updatedComment = await Comment.findById(commentId)
      .populate("user", "username profilePicture");

    res.json({
      success: true,
      message: "Comment updated successfully!",
      comment: updatedComment
    });

  } catch (error) {
    console.error("UPDATE COMMENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update comment"
    });
  }
});


// DELETE COMMENT
router.delete("/:commentId", authMiddleware, async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Comment ID"
      });
    }

    const comment = await Comment.findOneAndDelete({
      _id: commentId,
      user: req.userId
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or not authorized"
      });
    }

    res.json({
      success: true,
      message: "Comment deleted successfully!"
    });

  } catch (error) {
    console.error("DELETE COMMENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete comment"
    });
  }
});

module.exports = router;
