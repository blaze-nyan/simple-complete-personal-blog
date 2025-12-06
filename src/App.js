import React, { useEffect, useState } from "react";
import axios from "axios";

const getCategoryColor = (category) => {
  switch (category) {
    case "Tech":
      return "bg-blue-100 text-blue-800";
    case "Academic":
      return "bg-purple-100 text-purple-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};
function App() {
  const [posts, setPosts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("All");

  // 1. State for the form inputs
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");

  useEffect(() => {
    axios
      .get(
        filter === "All"
          ? "http://localhost:8081/posts"
          : `http://localhost:8081/posts?cat=${filter}`
      )
      .then((res) => setPosts(res.data))
      .catch((err) => console.log(err));
  }, [filter]);

  // CHALLENGE: Complete this function
  const handleSubmit = (event) => {
    event.preventDefault();
    if (editId) {
      axios
        .put(`http://localhost:8081/posts/${editId}`, {
          title,
          content,
          category,
        })
        .then((res) => {
          const updatedPosts = posts.map((p) => {
            if (p.id === editId) {
              return {
                ...p,
                title: title,
                content: content,
                category: category,
              };
            }
            return p;
          });
          setPosts(updatedPosts);
          setEditId(null);
          setTitle("");
          setContent("");
          setCategory("General");
        })
        .catch((err) => console.log(err));
    } else {
      axios
        .post("http://localhost:8081/create", { title, content, category })
        .then((res) => {
          const newPost = {
            id: res.data.insertId,
            title: title,
            content: content,
            category: category,
            created_at: new Date().toISOString(),
          };
          setPosts([...posts, newPost]);
          setTitle("");
          setContent("");
          setCategory("General");
        })
        .catch((err) => console.log(err));
    }
  };
  const handleDelete = (id) => {
    axios
      .delete(`http://localhost:8081/posts/${id}`)
      .then((res) => {
        setPosts(posts.filter((p) => p.id !== id));
      })
      .catch((err) => console.log(err));
  };
  const handleEdit = (post) => {
    setEditId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setCategory(post.category);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto shadow-md bg-white rounded-lg p-6">
        {/* <h1>My Personal Blog</h1> */}

        <div>
          <div className="mb-8 p-6 border-2 border-blue-100 rounded-xl bg-blue-50">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              {editId ? "Edit Post" : "Add a New Post"}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Title"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <textarea
                  placeholder="Content"
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                ></textarea>
              </div>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                onChange={(e) => setCategory(e.target.value)}
                value={category}
              >
                <option value="General">General</option>
                <option value="Tech">Tech</option>
                <option value="Academic">Academic</option>
              </select>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-300"
              >
                {editId ? "Update Post" : "Submit Post"}
              </button>
            </form>
          </div>
        </div>
        <div className="flex gap-4 mb-6 border-b border-gray-200 pb-2">
          <button
            onClick={() => setFilter("All")}
            className={`pb-2 ${
              filter === "All"
                ? "text-blue-600 border-b-2 border-blue-600 font-bold"
                : "text-gray-500"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("Tech")}
            className={`pb-2 ${
              filter === "Tech"
                ? "text-blue-600 border-b-2 border-blue-600 font-bold"
                : "text-gray-500"
            }`}
          >
            Tech
          </button>
          <button
            onClick={() => setFilter("Academic")}
            className={`pb-2 ${
              filter === "Academic"
                ? "text-blue-600 border-b-2 border-blue-600 font-bold"
                : "text-gray-500"
            }`}
          >
            Academic
          </button>
        </div>

        {/* THE POST LIST */}
        <div className="space-y-4">
          {" "}
          {/* Adds space between every post automatically */}
          {posts.map((p, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300"
            >
              {/* HEADER: Title & Date */}
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {p.title}{" "}
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full mr-2 ${getCategoryColor(
                      p.category
                    )}`}
                  >
                    {p.category}
                  </span>
                </h3>

                <small className="text-xs text-gray-400 font-medium">
                  {/* Format the date nicely if it's a timestamp string */}
                  {new Date(p.created_at).toLocaleDateString()}
                </small>
              </div>

              {/* BODY: Content */}
              <p className="text-gray-600 leading-relaxed mb-6">{p.content}</p>

              {/* FOOTER: Actions */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                  onClick={() => handleEdit(p)}
                >
                  Edit
                </button>
                <button
                  className="text-sm font-semibold text-red-600 hover:text-red-800 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
                  onClick={() => handleDelete(p.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
