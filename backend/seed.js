
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Post = require("./models/Post");


const demoUsers = [
  {
    username: "alex_morgan",
    email: "alex@connectly.demo",
    password: "Demo123",
    bio: "Travel lover and photographer.",
    profilePicture: "https://i.pravatar.cc/150?img=12"
  },
  {
    username: "sarah_jones",
    email: "sarah@connectly.demo",
    password: "Demo123",
    bio: "Lifestyle blogger and coffee lover.",
    profilePicture: "https://i.pravatar.cc/150?img=47"
  },
  {
    username: "david_wilson",
    email: "david@connectly.demo",
    password: "Demo123",
    bio: "Technology enthusiast.",
    profilePicture: "https://i.pravatar.cc/150?img=13"
  },
  {
    username: "emma_watson",
    email: "emma@connectly.demo",
    password: "Demo123",
    bio: "Sharing little moments of life.",
    profilePicture: "https://i.pravatar.cc/150?img=44"
  },
  {
    username: "james_lee",
    email: "james@connectly.demo",
    password: "Demo123",
    bio: "Food, fitness and adventures.",
    profilePicture: "https://i.pravatar.cc/150?img=60"
  }
];



const demoPosts = [
  {
    username: "alex_morgan",
    content: "Just visited the beautiful mountains! Nature always makes me feel refreshed. 🏔️",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900"
  },
  {
    username: "alex_morgan",
    content: "A new adventure, new memories and a lot of beautiful moments. ❤️",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900"
  },
  {
    username: "sarah_jones",
    content: "Nothing feels better than a peaceful morning with a cup of coffee. ☕",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900"
  },
  {
    username: "sarah_jones",
    content: "Spent the weekend exploring new places. Life is beautiful! 🌸",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900"
  },
  {
    username: "david_wilson",
    content: "Working on some exciting technology projects. Learning something new every day! 💻",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900"
  },
  {
    username: "david_wilson",
    content: "What is one technology you think everyone should learn in 2026?",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900"
  },
  {
    username: "emma_watson",
    content: "Today was full of smiles, happiness and unforgettable memories. 😊",
    image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=900"
  },
  {
    username: "emma_watson",
    content: "A little reminder: Believe in yourself and keep moving forward.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"
  },
  {
    username: "james_lee",
    content: "Good food, good friends and good vibes. That's all we need! 🍕",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900"
  },
  {
    username: "james_lee",
    content: "Started my fitness journey today. Consistency is the key! 💪",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900"
  }
];


async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const createdUsers = {};

    
for (const item of demoUsers) {
  let user = await User.findOne({ email: item.email });

  if (!user) {
    const hashedPassword = await bcrypt.hash(item.password, 12);

    user = await User.create({
      username: item.username,
      email: item.email,
      password: hashedPassword,
      bio: item.bio,
      profilePicture: item.profilePicture
    });

    console.log("User created:", item.username);
  } else {
    user.profilePicture = item.profilePicture;
    user.bio = item.bio;

    await user.save();

    console.log("User updated:", item.username);
  }

  createdUsers[item.username] = user;
}


    
for (const item of demoPosts) {
  const user = createdUsers[item.username];

  const existingPost = await Post.findOne({
    user: user._id,
    content: item.content
  });

  if (!existingPost) {
    await Post.create({
      user: user._id,
      content: item.content,
      image: item.image
    });

    console.log("Post created for:", item.username);
  } else {
    existingPost.image = item.image;

    await existingPost.save();

    console.log("Post updated for:", item.username);
  }
}


    console.log("Demo users and posts added successfully!");
  } catch (error) {
    console.error("SEED ERROR:", error);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
