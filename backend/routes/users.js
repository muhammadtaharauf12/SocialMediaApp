
const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();
const mongoose = require("mongoose");
const upload = require("../middleware/upload");
const path = require("path");
const fs = require("fs");

// GET MY PROFILE
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get profile"
    });
  }
});



// UPDATE MY PROFILE
router.put(
  "/profile",
  authMiddleware,
  upload.single("profilePicture"),
  async (req, res) => {
     console.log("PROFILE UPDATE ROUTE HIT");
    console.log("REQ FILE:", req.file);
    console.log("REQ BODY:", req.body);
    try {
      const { username, bio } = req.body;

      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      if (username !== undefined) {
        const cleanUsername = username.trim();

        if (cleanUsername.length < 3 || cleanUsername.length > 30) {
          return res.status(400).json({
            success: false,
            message: "Username must be 3-30 characters"
          });
        }

        const existingUser = await User.findOne({
          username: cleanUsername,
          _id: { $ne: req.userId }
        });

        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: "Username already taken"
          });
        }

        user.username = cleanUsername;
      }

      if (bio !== undefined) {
        if (typeof bio !== "string" || bio.length > 200) {
          return res.status(400).json({
            success: false,
            message: "Bio must be a maximum of 200 characters"
          });
        }

        user.bio = bio.trim();
      }

      // Upload new profile picture
if (req.file) {
  console.log("Uploaded file:", req.file);
  console.log("Saved file path:", req.file.path);

  const oldPicture = user.profilePicture;

  user.profilePicture = `/uploads/profiles/${req.file.filename}`;

  await user.save();

  console.log("Saved in MongoDB:", user.profilePicture);

  // Delete old uploaded picture
  if (oldPicture && oldPicture.startsWith("/uploads/profiles/")) {
    const oldPath = path.join(
      __dirname,
      "..",
      oldPicture.replace(/^\/+/, "")
    );

    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }
} else {
  await user.save();
  console.log("No new profile picture received");
}

      res.status(200).json({
        success: true,
        message: "Profile updated successfully!",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          bio: user.bio,
          profilePicture: user.profilePicture
        }
      });

    } catch (error) {
      console.error("UPDATE PROFILE ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Profile update failed"
      });
    }
  }
);



// GET OTHER USER PROFILE
router.get("/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select("-password -email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid user ID"
    });
  }
});



// FOLLOW USER
router.post("/:userId/follow", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    if (userId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself"
      });
    }

    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(req.userId, {
        $addToSet: { following: userId }
      }),
      User.findByIdAndUpdate(userId, {
        $addToSet: { followers: req.userId }
      })
    ]);

    res.status(200).json({
      success: true,
      message: "User followed successfully"
    });

  } catch (error) {
    console.error("FOLLOW USER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to follow user"
    });
  }
});


// UNFOLLOW USER
router.delete("/:userId/follow", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    if (userId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid operation"
      });
    }

    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(req.userId, {
        $pull: { following: userId }
      }),
      User.findByIdAndUpdate(userId, {
        $pull: { followers: req.userId }
      })
    ]);

    res.status(200).json({
      success: true,
      message: "User unfollowed successfully"
    });

  } catch (error) {
    console.error("UNFOLLOW USER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unfollow user"
    });
  }
});


// GET FOLLOWERS
router.get("/:userId/followers", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(userId)
      .populate("followers", "username profilePicture bio");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      followersCount: user.followers.length,
      followers: user.followers
    });

  } catch (error) {
    console.error("GET FOLLOWERS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get followers"
    });
  }
});


// GET FOLLOWING
router.get("/:userId/following", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(userId)
      .populate("following", "username profilePicture bio");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      followingCount: user.following.length,
      following: user.following
    });

  } catch (error) {
    console.error("GET FOLLOWING ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get following"
    });
  }
});


module.exports = router;
