import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Send, X, Heart, MessageCircle, Share2, BookOpen, AlertTriangle, Users } from 'lucide-react';

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

interface GossipFeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
}

export const GossipFeedModal: React.FC<GossipFeedModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const { theme } = useTheme();
  const [posts, setPosts] = useState<Array<any>>([]);
  const [newContent, setNewContent] = useState('');
  const [newImage, setNewImage] = useState('');
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const borderClr = `${theme.colors.primary}40`;

  useEffect(() => {
    if (isOpen) {
      loadFeed();
    }
  }, [isOpen]);

  const loadFeed = async () => {
    try {
      const data = await apiFetch('/api/gossip/feed');
      setPosts(data.posts || []);
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
    }
  };

  const handleCreatePost = async () => {
    if (!user || !newContent.trim()) return;
    setCreating(true);
    try {
      await apiFetch('/api/gossip/post', {
        method: 'POST',
        body: JSON.stringify({
          author: user.username,
          authorAvatar: getAvatarEmoji(user.avatar),
          content: newContent.trim(),
          image: newImage.trim() || undefined,
        }),
      });
      setNewContent('');
      setNewImage('');
      setCreating(false);
      setMsg('✨ Tea spilled! Your post is live.');
      await loadFeed();
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
      setCreating(false);
    }
    setTimeout(() => setMsg(null), 4000);
  };

  const handleLike = async (postId: string, currentLikes: string[]) => {
    if (!user) return;
    try {
      await apiFetch('/api/gossip/like', {
        method: 'POST',
        body: JSON.stringify({ postId, username: user.username }),
      });
      setPosts((prev) => prev.map((p) =>
        p.id === postId
          ? { ...p, likes: currentLikes.includes(user.username)
              ? p.likes.filter((u: string) => u !== user.username)
              : [...p.likes, user.username] }
          : p
      ));
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const [commentText, setCommentText] = useState('');
  const [commentingOn, setCommentingOn] = useState<string | null>(null);

  const handleAddComment = async (postId: string) => {
    if (!user || !commentText.trim()) return;
    try {
      await apiFetch('/api/gossip/comment', {
        method: 'POST',
        body: JSON.stringify({ postId, author: user.username, content: commentText.trim() }),
      });
      setCommentText('');
      setCommentingOn(null);
      await loadFeed();
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    if (!window.confirm('Delete this gossip?')) return;
    try {
      await apiFetch(`/api/gossip/post/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      } as any);
      await loadFeed();
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
    }
  };

  const getAvatarEmoji = (avatar?: string) => {
    const map: Record<string, string> = {
      gargoyle: '🗿', phantom: '👻', dragon: '🐉', raven: '🐦‍⬛',
      alchemist: '⚗️', vampire: '🧛', wizard: '🧙', cyberpunk: '🤖',
    };
    return avatar ? (map[avatar] || '📜') : '📜';
  };

  if (!isOpen) return null;

  const OVERSEER_USERNAME = 'overseer';
  const isOverseer = user?.username === OVERSEER_USERNAME;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
      <div
        className="relative w-full max-w-md lg:max-w-lg rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
          maxHeight: '92vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <BookOpen className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Tea & Gossip ☕
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Share the latest scoop with scholars
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Create Post */}
          <div className="p-4 rounded-xl border bg-black/30 space-y-3" style={{ borderColor: borderClr }}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full border border-[#8b0000]/30 flex items-center justify-center bg-[#8b0000]/20 text-xl">
                {getAvatarEmoji(user?.avatar)}
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Spill the tea… what's the gossip?"
                  className="w-full px-3 py-2.5 rounded-xl bg-black border border-gray-700 text-sm font-mono text-white placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000]"
                />
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="Image URL (optional)"
                    className="flex-1 px-2 py-1.5 rounded-lg bg-black border border-gray-700 text-[10px] font-mono placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000]"
                  />
                  <button
                    onClick={handleCreatePost}
                    disabled={creating || !newContent.trim()}
                    className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-all disabled:opacity-40 shadow"
                    style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
                  >
                    {creating ? 'Posting…' : 'Post ☕'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {msg && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
              {msg}
            </div>
          )}

          {/* Feed */}
          <div className="space-y-3">
            {posts.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                <Users className="w-8 h-8 text-[#2a1a1a] mx-auto mb-2" />
                <p>No tea spilled yet. Be the first!</p>
              </div>
            ) : (
              posts.map((post: any) => (
                <div key={post.id} className="p-3 rounded-xl border bg-black/40 border-[#2a1a1a] hover:bg-black/60 transition-all group">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="w-7 h-7 rounded-full border border-[#8b0000]/30 flex items-center justify-center bg-[#8b0000]/20 text-sm">
                      {post.authorAvatar || '📜'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-[#e5e5e5] truncate">{post.author}</p>
                        {(post.author === user?.username || isOverseer) && (
                          <button
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1 text-[10px] text-red-500/60 hover:text-red-400 hover:bg-red-950/20 rounded transition"
                            title="Delete post"
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-[#7a7a7a] mt-0.5">
                        {new Date(post.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mb-2">
                    <p className="text-sm font-mono text-[#d1d1d1] leading-relaxed whitespace-pre-wrap break-words">
                      {post.content}
                    </p>
                  </div>

                  {post.image && (
                    <div className="mb-2">
                      <img
                        src={post.image}
                        alt="Gossip image"
                        className="w-full h-48 object-cover rounded-lg border border-[#2a1a1a] bg-black"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300/0a090e/eaddca?text=Image'; }}
                      />
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-4 pt-2 border-t border-[#2a1a1a]/50">
                    <button
                      onClick={() => handleLike(post.id, post.likes || [])}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                        (post.likes || []).includes(user?.username || '')
                          ? 'bg-amber-950/20 border border-amber-700/50 text-amber-400'
                          : 'border-transparent text-[#7a7a7a] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${(post.likes || []).includes(user?.username || '') ? 'fill-amber-400' : 'text-[#7a7a7a]'}`} />
                      <span>{(post.likes || []).length}</span>
                    </button>

                    <button
                      onClick={() => setCommentingOn(commentingOn === post.id ? null : post.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-[#7a7a7a] hover:text-white hover:bg-white/10 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{(post.comments || []).length}</span>
                    </button>

                    <button
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-[#7a7a7a] hover:text-white hover:bg-white/10 transition-all"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>

                  {/* Comment input */}
                  {commentingOn === post.id && (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Add a comment…"
                        className="flex-1 px-3 py-2 rounded-xl bg-black border border-gray-700 text-xs font-mono text-white placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000]"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        disabled={!commentText.trim()}
                        className="px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-40 shadow"
                        style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
                      >
                        Comment
                      </button>
                    </div>
                  )}

                  {/* Comments list */}
                  {(post.comments || []).length > 0 && (
                    <div className="mt-2 space-y-1">
                      {(post.comments || []).map((comment: any) => (
                        <div key={comment.id} className="flex items-start gap-2 px-3 py-1 rounded-lg bg-white/5">
                          <span className="text-[10px] font-mono text-purple-400">{comment.author}:</span>
                          <p className="text-[11px] font-mono text-[#d1d1d1] leading-tight">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
