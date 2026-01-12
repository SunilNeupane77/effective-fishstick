'use client';

import { useState, useEffect } from 'react';
import Modal from './components/Modal';
import Toast from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';
import LoadingSpinner from './components/LoadingSpinner';
import StatsCard from './components/StatsCard';
import Sidebar from './components/Sidebar';
import {
  Users,
  FileText,
  BarChart2,
  Eye,
  MessageSquare,
  CheckCircle,
  Trash2,
  Edit,
  Download,
  Search,
  PlusCircle,
} from 'lucide-react';

// ... (interface definitions remain the same)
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
  like_count: number;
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

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}


export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Modal states
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });
  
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
  
  // Bulk operations
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [selectedPosts, setSelectedPosts] = useState<number[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchUsers(),
        fetchPosts(),
        fetchCategories(),
        fetchAnalytics()
      ]);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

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
    setLoading(true);
    try {
      const method = editingUserId ? 'PUT' : 'POST';
      const url = editingUserId ? `/api/users/${editingUserId}` : '/api/users';
      
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      
      resetUserForm();
      setUserModalOpen(false);
      await fetchUsers();
      showToast(`User ${editingUserId ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
      showToast('Failed to save user', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const method = editingPostId ? 'PUT' : 'POST';
      const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
      
      const tags = postTags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle,
          content: postContent,
          user_id: 1,
          category_id: parseInt(postCategoryId),
          status: postStatus,
          tags
        }),
      });
      
      resetPostForm();
      setPostModalOpen(false);
      await Promise.all([fetchPosts(), fetchAnalytics()]);
      showToast(`Post ${editingPostId ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
      showToast('Failed to save post', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetUserForm = () => {
    setName('');
    setEmail('');
    setEditingUserId(null);
  };

  const resetPostForm = () => {
    setPostTitle('');
    setPostContent('');
    setPostCategoryId('');
    setPostStatus('draft');
    setPostTags('');
    setEditingPostId(null);
  };

  const handleEditUser = (user: User) => {
    setName(user.name);
    setEmail(user.email);
    setEditingUserId(user.id);
    setUserModalOpen(true);
  };

  const handleEditPost = (post: Post) => {
    setPostTitle(post.title);
    setPostContent(post.content);
    setPostCategoryId(post.category_id.toString());
    setPostStatus(post.status);
    setPostTags(post.tags?.filter(tag => tag).join(', ') || '');
    setEditingPostId(post.id);
    setPostModalOpen(true);
  };

  const confirmDelete = (type: 'user' | 'post', id: number, name: string) => {
    setConfirmDialog({
      isOpen: true,
      title: `Delete ${type}`,
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      onConfirm: () => type === 'user' ? handleDeleteUser(id) : handleDeletePost(id)
    });
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
      await fetchUsers();
      showToast('User deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete user', 'error');
    }
  };

  const handleDeletePost = async (id: number) => {
    try {
      await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      await Promise.all([fetchPosts(), fetchAnalytics()]);
      showToast('Post deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete post', 'error');
    }
  };

  const handleBulkDelete = async (type: 'users' | 'posts') => {
    const ids = type === 'users' ? selectedUsers : selectedPosts;
    if (ids.length === 0) return;

    setConfirmDialog({
      isOpen: true,
      title: `Delete ${ids.length} ${type}`,
      message: `Are you sure you want to delete ${ids.length} ${type}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await Promise.all(ids.map(id => 
            fetch(`/api/${type}/${id}`, { method: 'DELETE' })
          ));
          if (type === 'users') {
            setSelectedUsers([]);
            await fetchUsers();
          } else {
            setSelectedPosts([]);
            await Promise.all([fetchPosts(), fetchAnalytics()]);
          }
          showToast(`${ids.length} ${type} deleted successfully`, 'success');
        } catch (error) {
          showToast(`Failed to delete ${type}`, 'error');
        }
      }
    });
  };

  const exportData = (type: 'users' | 'posts') => {
    const data = type === 'users' ? users : posts;
    const csv = [
      Object.keys(data[0] || {}).join(','),
      ...data.map(item => Object.values(item).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${type} exported successfully`, 'success');
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || post.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const sortedUsers = [...users].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'email') return a.email.localeCompare(b.email);
    return a.id - b.id;
  });

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-full">
          <LoadingSpinner size="lg" />
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return analytics && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard title="Total Users" value={analytics.total_users} icon={<Users />} color="bg-blue-500" />
              <StatsCard title="Total Posts" value={analytics.total_posts} icon={<FileText />} color="bg-green-500" />
              <StatsCard title="Published Posts" value={analytics.published_posts} icon={<CheckCircle />} color="bg-purple-500" />
              <StatsCard title="Avg Views" value={Math.round(analytics.avg_views)} icon={<Eye />} color="bg-orange-500" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
                <div className="space-y-3">
                  {users.slice(0, 5).map(user => (
                    <div key={user.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">{user.name[0]}</span>
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Recent Posts</h3>
                <div className="space-y-3">
                  {posts.slice(0, 5).map(post => (
                    <div key={post.id} className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium truncate">{post.title}</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        By {post.author_name} • {post.view_count} views
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-6">
              <h2 className="text-xl font-semibold">Users Management</h2>
              <div className="flex space-x-2">
                {selectedUsers.length > 0 && (
                  <button
                    onClick={() => handleBulkDelete('users')}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete ({selectedUsers.length})</span>
                  </button>
                )}
                <button
                  onClick={() => exportData('users')}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="email">Sort by Email</option>
                <option value="id">Sort by ID</option>
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === users.length && users.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers(users.map(u => u.id));
                          } else {
                            setSelectedUsers([]);
                          }
                        }}
                        className="rounded"
                      />
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedUsers.map(user => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([...selectedUsers, user.id]);
                            } else {
                              setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                            }
                          }}
                          className="rounded"
                        />
                      </td>
                      <td className="py-3 px-4 font-medium">{user.name}</td>
                      <td className="py-3 px-4 text-gray-600">{user.email}</td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDelete('user', user.id, user.name)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'posts':
        return (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-6">
              <h2 className="text-xl font-semibold">Posts Management</h2>
              <div className="flex space-x-2">
                {selectedPosts.length > 0 && (
                  <button
                    onClick={() => handleBulkDelete('posts')}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete ({selectedPosts.length})</span>
                  </button>
                )}
                <button
                  onClick={() => exportData('posts')}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="grid gap-4">
              {filteredPosts.map(post => (
                <div key={post.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedPosts.includes(post.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPosts([...selectedPosts, post.id]);
                          } else {
                            setSelectedPosts(selectedPosts.filter(id => id !== post.id));
                          }
                        }}
                        className="mt-1 rounded"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
                        <p className="text-gray-600 mb-3 line-clamp-2">{post.content}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          <span>By {post.author_name}</span>
                          <span>•</span>
                          <span>{post.category_name}</span>
                          <span>•</span>
                          <span className="flex items-center"><Eye className="w-4 h-4 mr-1" /> {post.view_count}</span>
                          <span>•</span>
                          <span className="flex items-center"><MessageSquare className="w-4 h-4 mr-1" /> {post.comment_count}</span>
                        </div>
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {post.tags.filter(tag => tag).map((tag, idx) => (
                              <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        post.status === 'published' ? 'bg-green-100 text-green-800' :
                        post.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {post.status}
                      </span>
                      <button
                        onClick={() => handleEditPost(post)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => confirmDelete('post', post.id, post.title)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onAddUser={() => setUserModalOpen(true)}
        onAddPost={() => setPostModalOpen(true)}
      />
      <main className="flex-1">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab}</h1>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </div>
      </main>

      {/* Modals, Toasts, etc. */}
      <Modal
        isOpen={userModalOpen}
        onClose={() => {
          setUserModalOpen(false);
          resetUserForm();
        }}
        title={editingUserId ? 'Edit User' : 'Create User'}
      >
        <form onSubmit={handleUserSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <div className="flex space-x-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? <LoadingSpinner size="sm" /> : (editingUserId ? 'Update' : 'Create')}
            </button>
            <button
              type="button"
              onClick={() => {
                setUserModalOpen(false);
                resetUserForm();
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={postModalOpen}
        onClose={() => {
          setPostModalOpen(false);
          resetPostForm();
        }}
        title={editingPostId ? 'Edit Post' : 'Create Post'}
      >
        <form onSubmit={handlePostSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Post Title"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <textarea
            placeholder="Post Content"
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <select
            value={postCategoryId}
            onChange={(e) => setPostCategoryId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select Category</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={postStatus}
            onChange={(e) => setPostStatus(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="flex space-x-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? <LoadingSpinner size="sm" /> : (editingPostId ? 'Update' : 'Create')}
            </button>
            <button
              type="button"
              onClick={() => {
                setPostModalOpen(false);
                resetPostForm();
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
      />

      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}