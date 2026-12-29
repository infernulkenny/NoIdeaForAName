import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import { AvatarGlyph } from './ui/AvatarGlyph';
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
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const borderClr = 'var(--border-hairline)';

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
      setMsg(`${err.message}`);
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
          authorAvatar: user.avatar,
          content: newContent.trim(),
          image: newImage.trim() || undefined,
        }),
      });
      setNewContent('');
      setNewImage('');
      setCreating(false);
      setMsg('Your post is live.');
      await loadFeed();
    } catch (err: any) {
      setMsg(`${err.message}`);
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
      setMsg(`${err.message}`);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    setConfirmDelete(postId);
  };

  const handleConfirmDeletePost = async (postId: string) => {
    try {
      await apiFetch(`/api/gossip/post/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      } as any);
      await loadFeed();
    } catch (err: any) {
      setMsg(`${err.message}`);
    }
    setConfirmDelete(null);
    setTimeout(() => setMsg(null), 4000);
  };

  if (!isOpen) return null;

  const OVERSEER_USERNAME = 'overseer';
  const isOverseer = user?.username === OVERSEER_USERNAME;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tea & Gossip"
      subtitle="Share the latest scoop with scholars"
      maxW="min(94vw, 42rem)"
      showClose
      aria-label="Gossip feed"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">

          {/* Create Post */}
          <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] flex items-center justify-center bg-[var(--accent-primary-soft)] text-[var(--text-on-accent)]">
                <AvatarGlyph kind={user?.avatar} size={16} decorative />
              </div>
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Spill the tea… what's the gossip?"
                  className="w-full px-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="Image URL (optional)"
                    className="flex-1 px-2 py-1.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <button
                    type="button"
                    onClick={handleCreatePost}
                    disabled={creating || !newContent.trim()}
                    className="px-4 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition disabled:opacity-60 disabled:cursor-not-allowed shadow-[var(--shadow-raised)] whitespace-nowrap"
                    style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
                  >
                    {creating ? 'Posting…' : 'Post'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {msg && (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
              {msg}
            </div>
          )}

          {/* Feed */}
          <div className="space-y-3 min-w-0">
            {posts.length === 0 ? (
              <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-8 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-[var(--text-muted)]" aria-hidden="true" />
                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">No tea spilled yet. Be the first!</p>
              </div>
            ) : (
              posts.map((post: any) => (
                <div
                  key={post.id}
                  className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 hover:bg-[var(--bg-recessed)] transition group min-w-0"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <div className="w-7 h-7 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] flex items-center justify-center bg-[var(--accent-primary-soft)]">
                      <AvatarGlyph kind={post.authorAvatar} size={14} decorative />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{post.author}</p>
                        {(post.author === user?.username || isOverseer) && (
                          <>
                            {confirmDelete === post.id ? (
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => { handleConfirmDeletePost(post.id); setConfirmDelete(null); }}
                                  className="p-1 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] hover:bg-[var(--status-error)] hover:text-[var(--text-on-status)] transition whitespace-nowrap"
                                  title="Delete post"
                                >
                                  <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete(null)}
                                  className="p-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] text-[var(--text-meta-size)] hover:bg-[var(--accent-primary-soft)] hover:text-[var(--accent-primary)] transition whitespace-nowrap"
                                >
                                  <X className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(post.id)}
                                className="p-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--status-error)] text-[var(--text-meta-size)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] transition whitespace-nowrap"
                                title="Delete post"
                              >
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                      <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] mt-0.5">
                        {new Date(post.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mb-2">
                    <p className="text-sm font-mono text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap break-words">
                      {post.content}
                    </p>
                  </div>

                  {post.image && (
                    <div className="mb-2">
                      <img
                        src={post.image}
                        alt="Gossip image"
                        className="w-full h-48 object-cover rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300/0a090e/eaddca?text=Image'; }}
                        loading="lazy"
                      />
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-4 pt-2 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => handleLike(post.id, post.likes || [])}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition ${(post.likes || []).includes(user?.username || '')
                        ? 'bg-[var(--accent-secondary-soft)] border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-recessed)]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${(post.likes || []).includes(user?.username || '') ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-secondary)]'}`}
                        aria-hidden="true"
                      />
                      <span>{(post.likes || []).length}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCommentingOn(commentingOn === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold text-[var(--text-secondary)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-recessed)] transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{(post.comments || []).length}</span>
                    </button>

                    <button
                      type="button"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold text-[var(--text-secondary)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-recessed)] transition"
                    >
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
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
                        className="flex-1 px-3 py-2 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddComment(post.id)}
                        disabled={!commentText.trim()}
                        className="px-4 py-2 rounded-[var(--radius-md)] text-[var(--text-meta-size)] font-mono font-bold transition disabled:opacity-60 disabled:cursor-not-allowed shadow-[var(--shadow-raised)] whitespace-nowrap"
                        style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
                      >
                        Comment
                      </button>
                    </div>
                  )}

                  {/* Comments list */}
                  {(post.comments || []).length > 0 && (
                    <div className="mt-2 space-y-1">
                      {(post.comments || []).map((comment: any) => (
                        <div key={comment.id} className="flex items-start gap-2 px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)]">
                          <span className="text-[var(--text-meta-size)] font-mono text-[var(--accent-secondary)]">{comment.author}:</span>
                          <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-primary)] leading-tight">{comment.content}</p>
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
    </Modal>
  );
};
