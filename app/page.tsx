'use client';

import { useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

interface Post {
  id: number;
  title: string;
  content: string;
  author_name: string;
  category_name: string;
  category_id: number;
  status: string;
  view_count: number;
  tags: string[];
  comment_count: number;
}

interface Category {
  id: number;
  name: string;
}

interface Analytics {
  total_users: number;
  total_posts: number;
  published_posts: number;
  total_comments: number;
  avg_views: number;
  popular_category: string;
}

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [activeTab, setActiveTab] = useState('users');
  
  // User form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  
  // Post form states
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategoryId, setPostCategoryId] = useState('');
  const [postStatus, setPostStatus] = useState('draft');
  const [postTags, setPostTags] = useState('');
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchPosts();
    fetchCategories();
    fetchAnalytics();
  }, []);

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    const data = await res.json();
    setUsers(data);
  };

  const fetchPosts = async () => {
    const res = await fetch('/api/posts');
    const data = await res.json();
    setPosts(data);
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  };

  const fetchAnalytics = async () => {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    setAnalytics(data);
  };

  const searchPosts = async () => {
    const res = await fetch(`/api/search?q=${searchQuery}`);
    const data = await res.json();
    setPosts(data.posts);
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingUserId ? 'PUT' : 'POST';
    const url = editingUserId ? `/api/users/${editingUserId}` : '/api/users';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });
    
    setName('');
    setEmail('');
    setEditingUserId(null);
    fetchUsers();
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingPostId ? 'PUT' : 'POST';
    const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
    
    const tags = postTags.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: postTitle,
        content: postContent,
        user_id: 1, // Default to first user
        category_id: parseInt(postCategoryId),
        status: postStatus,
        tags
      }),
    });
    
    setPostTitle('');
    setPostContent('');
    setPostCategoryId('');
    setPostStatus('draft');
    setPostTags('');
    setEditingPostId(null);
    fetchPosts();
    fetchAnalytics();
  };

  const handleEditUser = (user: User) => {
    setName(user.name);
    setEmail(user.email);
    setEditingUserId(user.id);
  };

  const handleEditPost = (post: Post) => {
    setPostTitle(post.title);
    setPostContent(post.content);
    setPostCategoryId(post.category_id.toString());
    setPostStatus(post.status);
    setPostTags(post.tags?.filter(tag => tag).join(', ') || '');
    setEditingPostId(post.id);
  };

  const handleDeleteUser = async (id: number) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  const handleDeletePost = async (id: number) => {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    fetchPosts();
    fetchAnalytics();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-6">Advanced CRUD Operations</h1>
      
      {/* Analytics Dashboard */}
      {analytics && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-100 p-4 rounded">
            <h3 className="font-bold">Total Users</h3>
            <p className="text-2xl">{analytics.total_users}</p>
          </div>
          <div className="bg-green-100 p-4 rounded">
            <h3 className="font-bold">Published Posts</h3>
            <p className="text-2xl">{analytics.published_posts}</p>
          </div>
          <div className="bg-yellow-100 p-4 rounded">
            <h3 className="font-bold">Total Comments</h3>
            <p className="text-2xl">{analytics.total_comments}</p>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded ${activeTab === 'users' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Users
        </button>
        <button
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2 rounded ${activeTab === 'posts' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Posts
        </button>
      </div>

      {activeTab === 'users' && (
        <div>
          <form onSubmit={handleUserSubmit} className="mb-8 space-y-4">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-2 rounded w-full"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border p-2 rounded w-full"
              required
            />
            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
              {editingUserId ? 'Update' : 'Create'} User
            </button>
            {editingUserId && (
              <button
                type="button"
                onClick={() => {
                  setEditingUserId(null);
                  setName('');
                  setEmail('');
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded ml-2"
              >
                Cancel
              </button>
            )}
          </form>

          <div className="space-y-2">
            {users.map((user) => (
              <div key={user.id} className="border p-4 rounded flex justify-between items-center">
                <div>
                  <h3 className="font-bold">{user.name}</h3>
                  <p>{user.email}</p>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEditUser(user)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'posts' && (
        <div>
          {/* Post Form */}
          <form onSubmit={handlePostSubmit} className="mb-8 space-y-4 border p-4 rounded">
            <h3 className="text-lg font-bold">{editingPostId ? 'Edit' : 'Create'} Post</h3>
            <input
              type="text"
              placeholder="Post Title"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="border p-2 rounded w-full"
              required
            />
            <textarea
              placeholder="Post Content"
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              className="border p-2 rounded w-full h-32"
              required
            />
            <select
              value={postCategoryId}
              onChange={(e) => setPostCategoryId(e.target.value)}
              className="border p-2 rounded w-full"
              required
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              value={postStatus}
              onChange={(e) => setPostStatus(e.target.value)}
              className="border p-2 rounded w-full"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={postTags}
              onChange={(e) => setPostTags(e.target.value)}
              className="border p-2 rounded w-full"
            />
            <div className="flex space-x-2">
              <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
                {editingPostId ? 'Update' : 'Create'} Post
              </button>
              {editingPostId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPostId(null);
                    setPostTitle('');
                    setPostContent('');
                    setPostCategoryId('');
                    setPostStatus('draft');
                    setPostTags('');
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Search */}
          <div className="mb-4 flex space-x-2">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border p-2 rounded flex-1"
            />
            <button
              onClick={searchPosts}
              className="bg-green-500 text-white px-4 py-2 rounded"
            >
              Search
            </button>
          </div>

          {/* Posts List */}
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="border p-4 rounded">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">{post.title}</h3>
                  <div className="flex space-x-2">
                    <span className={`px-2 py-1 rounded text-sm ${
                      post.status === 'published' ? 'bg-green-100' : 
                      post.status === 'draft' ? 'bg-yellow-100' : 'bg-gray-100'
                    }`}>
                      {post.status}
                    </span>
                    <button
                      onClick={() => handleEditPost(post)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 mb-2">{post.content.substring(0, 100)}...</p>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <div>
                    <span>By {post.author_name}</span>
                    <span className="mx-2">•</span>
                    <span>{post.category_name}</span>
                    <span className="mx-2">•</span>
                    <span>{post.view_count} views</span>
                    <span className="mx-2">•</span>
                    <span>{post.comment_count} comments</span>
                  </div>
                  <div className="flex space-x-1">
                    {post.tags?.filter(tag => tag).map((tag, idx) => (
                      <span key={idx} className="bg-blue-100 px-2 py-1 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
