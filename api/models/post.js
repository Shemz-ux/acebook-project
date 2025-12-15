const mongoose = require("mongoose");

// A Schema defines the "shape" of entries in a collection. This is similar to
// defining the columns of an SQL Database.
const PostSchema = new mongoose.Schema({
  caption: {type: String, required: true},
  image: {type: String, required: true},
  likes: {type: Number, default: 0},
  likedBy: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
  comments: { type: Number, required: true, default: 0},
  created_at: {type: Date, default: Date.now},
  createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}
});

// We use the Schema to create the Post model. Models are classes which we can
// use to construct entries in our Database.
const Post = mongoose.model("Post", PostSchema);

// These lines will create a test post every time the server starts.
// You can delete this once you are creating your own posts.
// const exampleUserId = '692ee682a4cbfa647ea7dce9' // ID for Jane Doe
// async function seedPosts() {
//   mongoose.connection.dropCollection("posts");
//   await Post.insertMany([
//     { caption: "Post 1", image: "https://img3.stockfresh.com/files/n/nyul/m/16/623420_stock-photo-portrait-of-happy-old-man.jpg", likes: 5, likedBy: [], comments: 1, created_at: Date.now(), createdBy: exampleUserId  },
//     { caption: "Post 2", image: "https://img3.stockfresh.com/files/n/nyul/m/16/623420_stock-photo-portrait-of-happy-old-man.jpg", likes: 8, likedBy: [], comments: 2, created_at: Date.now(), createdBy: exampleUserId  },
//     { caption: "Post 3", image: "https://img3.stockfresh.com/files/n/nyul/m/16/623420_stock-photo-portrait-of-happy-old-man.jpg", likes: 1, likedBy: [], comments: 3, created_at: Date.now(), createdBy: exampleUserId  },
//     { caption: "Post 4 ", image: "https://img3.stockfresh.com/files/n/nyul/m/16/623420_stock-photo-portrait-of-happy-old-man.jpg", likes: 9, likedBy: [], comments: 4, created_at: Date.now(), createdBy: exampleUserId  }
//   ]);
// }
// if (process.env.NODE_ENV !== 'test') {
//   mongoose.connection.once("open", async () => {
//     await seedPosts();
//   })
// }

module.exports = Post;
