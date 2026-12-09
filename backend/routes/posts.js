
const express = require("express");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");
const postUpload = require("../middleware/postUpload");
const mongoose = require("mongoose");
const router = express.Router();


// CREATE POST

// CREATE POST WITH OPTIONAL IMAGE
router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    postUpload.single("image")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message || "Image upload failed"
        });
      }

      next();
    });
  },
  async (req, res) => {
    try {
      const { content } = req.body;

      if (!content || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Post content is required"
        });
      }

      if (content.length > 2000) {
        return res.status(400).json({
          success: false,
          message: "Post cannot exceed 2000 characters"
        });
      }

      const imagePath = req.file
        ? `/uploads/posts/${req.file.filename}`
        : "";

      const post = await Post.create({
        user: req.userId,
        content: content.trim(),
        image: imagePath
      });

      const savedPost = await Post.findById(post._id)
        .populate("user", "username profilePicture");

      res.status(201).json({
        success: true,
        message: "Post created successfully!",
        post: savedPost
      });

    } catch (error) {
      console.error("CREATE POST ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Failed to create post"
      });
    }
  }
);



// GET ALL POSTS
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const posts = await Post.find()
      .populate("user", "username profilePicture")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const totalPosts = await Post.countDocuments();

    res.json({
      success: true,
      totalPosts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      posts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get posts"
    });
  }
});


// GET MY POSTS
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({
      user: req.userId
    })
      .populate("user", "username profilePicture")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      totalPosts: posts.length,
      posts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get your posts"
    });
  }
});


// UPDATE POST
router.put("/:postId", authMiddleware, async (req, res) => {
  try {
    const { content, image } = req.body;

    if (content === undefined && image === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide content or image to update"
      });
    }

    const post = await Post.findOne({
      _id: req.params.postId,
      user: req.userId
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found or you are not authorized"
      });
    }

    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Post content cannot be empty"
        });
      }

      if (content.length > 2000) {
        return res.status(400).json({
          success: false,
          message: "Post cannot exceed 2000 characters"
        });
      }

      post.content = content.trim();
    }

    if (image !== undefined) {
      if (typeof image !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid image URL"
        });
      }

      post.image = image.trim();
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("user", "username profilePicture");

    res.json({
      success: true,
      message: "Post updated successfully!",
      post: updatedPost
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update post"
    });
  }
});


// DELETE POST
router.delete("/:postId", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findOneAndDelete({
      _id: req.params.postId,
      user: req.userId
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found or you are not authorized"
      });
    }

    res.json({
      success: true,
      message: "Post deleted successfully!"
    });

  } catch (error) {
    console.error("UPDATE POST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update post",
      error: error.message
    });
}

});


// LIKE A POST
router.post("/:postId/like", authMiddleware, async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID"
      });
    }

    const post = await Post.findByIdAndUpdate(
      postId,
      { $addToSet: { likes: req.userId } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Post liked successfully",
      likesCount: post.likes.length
    });

  } catch (error) {
    console.error("LIKE POST ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to like post"
    });
  }
});


// UNLIKE A POST
router.delete("/:postId/like", authMiddleware, async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID"
      });
    }

    const post = await Post.findByIdAndUpdate(
      postId,
      { $pull: { likes: req.userId } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Post unliked successfully",
      likesCount: post.likes.length
    });

  } catch (error) {
    console.error("UNLIKE POST ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unlike post"
    });
  }
});


// GET POST LIKES
router.get("/:postId/likes", async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID"
      });
    }

    const post = await Post.findById(postId)
      .populate("likes", "username profilePicture");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    res.status(200).json({
      success: true,
      likesCount: post.likes.length,
      likes: post.likes
    });

  } catch (error) {
    console.error("GET POST LIKES ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get post likes"
    });
  }
});


// CHECK LIKE STATUS
router.get("/:postId/like-status", authMiddleware, async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID"
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const liked = post.likes.some(
      (userId) => userId.toString() === req.userId
    );

    res.status(200).json({
      success: true,
      liked,
      likesCount: post.likes.length
    });

  } catch (error) {
    console.error("LIKE STATUS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to check like status"
    });
  }
});



module.exports = router;
