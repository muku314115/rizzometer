import { useState, useEffect, useRef } from 'react';

// ─── Constants ───────────────────────────────────────────────────────────────
const CATEGORIES = ['Classic', 'Cringe', 'Scenario', 'Joke', 'Nuclear'];
const CATEGORY_ICONS = { Classic: '🎩', Cringe: '🤦', Scenario: '🎭', Joke: '😂', Nuclear: '☢️' };
const AVATAR_OPTIONS = ['😏', '🕺', '😎', '🤙', '💪', '🦁', '🐺', '👑', '🎯', '🔥', '💀', '🤴', '🧠', '⚡', '🎭', '🌊', '🦅', '🎪', '🤠', '🥷'];
const REPORT_REASONS = ['Plagiarism', 'Spam', 'Offensive Content', 'Fake/Bot'];

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function timeAgo(timestamp) {
  const diff = Date.now() - timestamp;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return `${Math.floor(diff / 604800000)}w ago`;
}

export function computeRizzScore(likes, dislikes) {
  return Math.round((likes / Math.max(1, likes + dislikes)) * 100);
}

function getRizzLabel(score) {
  if (score <= 30) return { emoji: '🧊', label: 'Ice Cold' };
  if (score <= 60) return { emoji: '😬', label: 'Needs Work' };
  if (score <= 85) return { emoji: '🔥', label: 'Fire' };
  return { emoji: '☢️', label: 'NUCLEAR' };
}

function getRizzBarColor(score) {
  if (score <= 30) return '#60a5fa';
  if (score <= 60) return '#f59e0b';
  if (score <= 85) return '#ff3d71';
  return '#a855f7';
}

function getBanTimeLeft(banExpiry) {
  if (!banExpiry || banExpiry === Infinity) return 'permanently';
  const diff = banExpiry - Date.now();
  if (diff <= 0) return 'expired';
  if (diff < 3600000) return `${Math.ceil(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.ceil(diff / 3600000)}h`;
  return `${Math.ceil(diff / 86400000)}d`;
}

// ─── Header ──────────────────────────────────────────────────────────────────
// Matches App.jsx props: onNavigate, activePage, currentUser, onCreatePost, onOpenOnboarding
export function Header({ currentUser, onCreatePost, onNavigate, activePage }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(13,13,13,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #2a2a2a',
      padding: '0 24px',
      height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 2px 20px rgba(0,0,0,0.5)'
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => onNavigate('feed')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '24px' }}>🔥</span>
          <span style={{ fontSize: '22px', fontWeight: 800, color: '#ff3d71', letterSpacing: '-0.5px' }}>Rizzometer</span>
        </div>
        <span style={{ fontSize: '11px', fontStyle: 'italic', color: '#f5a623', marginTop: '-2px', marginLeft: '32px' }}>How to Pick Up Girls 101</span>
      </div>

      {/* Nav Links */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={() => onNavigate('feed')}
          style={{
            background: activePage === 'feed' ? 'rgba(255,61,113,0.15)' : 'transparent',
            color: activePage === 'feed' ? '#ff3d71' : '#a1a1aa',
            border: activePage === 'feed' ? '1px solid rgba(255,61,113,0.3)' : '1px solid transparent',
            borderRadius: '8px', padding: '6px 14px', cursor: 'pointer',
            fontSize: '14px', fontWeight: 500, transition: 'all 0.2s'
          }}
        >📜 Feed</button>
        <button
          onClick={() => onNavigate('leaderboard')}
          style={{
            background: activePage === 'leaderboard' ? 'rgba(245,166,35,0.15)' : 'transparent',
            color: activePage === 'leaderboard' ? '#f5a623' : '#a1a1aa',
            border: activePage === 'leaderboard' ? '1px solid rgba(245,166,35,0.3)' : '1px solid transparent',
            borderRadius: '8px', padding: '6px 14px', cursor: 'pointer',
            fontSize: '14px', fontWeight: 500, transition: 'all 0.2s'
          }}
        >🏆 Leaderboard</button>
      </nav>

      {/* Right: User + CTA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onCreatePost}
          style={{
            background: 'linear-gradient(135deg, #ff3d71, #ff6b9d)',
            color: '#fff', border: 'none', borderRadius: '8px',
            padding: '8px 16px', cursor: 'pointer', fontWeight: 700,
            fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px',
            boxShadow: '0 0 20px rgba(255,61,113,0.4)',
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <span style={{ fontSize: '16px' }}>+</span> Drop a Line
        </button>
        {currentUser && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: '#1a1a1a', borderRadius: '20px',
            padding: '6px 12px', border: '1px solid #2a2a2a'
          }}>
            <span style={{ fontSize: '20px' }}>{currentUser.avatar}</span>
            <span style={{ fontSize: '13px', color: '#e4e4e7', fontWeight: 500, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.username}</span>
          </div>
        )}
      </div>
    </header>
  );
}

// ─── RizzScoreBar ─────────────────────────────────────────────────────────────
function RizzScoreBar({ score }) {
  const { emoji } = getRizzLabel(score);
  const color = getRizzBarColor(score);
  return (
    <div style={{ margin: '10px 0 6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <span style={{ fontSize: '11px', color: '#71717a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rizz Score</span>
        <span style={{ fontSize: '13px', fontWeight: 700, color }}>{emoji} {score}%</span>
      </div>
      <div style={{ background: '#2a2a2a', borderRadius: '100px', height: '6px', overflow: 'hidden' }}>
        <div style={{
          width: `${score}%`, height: '100%',
          background: `linear-gradient(90deg, #60a5fa, ${color})`,
          borderRadius: '100px',
          transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: `0 0 8px ${color}60`
        }} />
      </div>
    </div>
  );
}

// ─── PostCard ─────────────────────────────────────────────────────────────────
export function PostCard({ post, currentUser, onLike, onDislike, onOpenPost, onReport, onShare, users }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = post.content.length > 200;
  const displayContent = expanded || !isLong ? post.content : post.content.slice(0, 200) + '...';

  const uid = currentUser?.username;
  const hasLiked = uid ? post.likedBy.includes(uid) : false;
  const hasDisliked = uid ? post.dislikedBy.includes(uid) : false;
  const hasReported = uid ? post.reports.some(r => r.reporterId === uid) : false;

  const authorUser = users?.[post.author];
  const isBanned = authorUser?.banned && (!authorUser.banExpiry || authorUser.banExpiry === Infinity || Date.now() < authorUser.banExpiry);

  const catIcon = CATEGORY_ICONS[post.category] || '📝';

  return (
    <div
      style={{
        background: '#1a1a1a',
        border: `1px solid ${isBanned ? 'rgba(239,68,68,0.3)' : '#2a2a2a'}`,
        borderRadius: '16px',
        padding: '20px',
        position: 'relative',
        transition: 'all 0.25s',
        cursor: 'pointer',
        overflow: 'hidden'
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = isBanned ? 'rgba(239,68,68,0.5)' : '#3a3a3a'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.4)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = isBanned ? 'rgba(239,68,68,0.3)' : '#2a2a2a'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Ban Overlay */}
      {isBanned && (
        <div style={{
          position: 'absolute', top: '12px', right: '12px', zIndex: 5,
          background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.5)',
          borderRadius: '8px', padding: '4px 10px',
          fontSize: '12px', fontWeight: 700, color: '#ef4444',
          animation: 'pulse 2s infinite'
        }}>
          ⛔ BANNED · {getBanTimeLeft(authorUser.banExpiry)} left
        </div>
      )}

      {/* Author Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <span
          style={{ fontSize: '28px', lineHeight: 1, cursor: 'pointer' }}
          onClick={(e) => { e.stopPropagation(); onOpenPost(post.id); }}
        >{post.avatar}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: '#e4e4e7', fontSize: '14px' }}>{post.author}</span>
            <span style={{
              background: 'rgba(255,61,113,0.15)', color: '#ff3d71',
              border: '1px solid rgba(255,61,113,0.3)',
              borderRadius: '20px', padding: '1px 8px', fontSize: '11px', fontWeight: 600
            }}>{catIcon} {post.category}</span>
            <span style={{ fontSize: '12px', color: '#71717a' }}>{timeAgo(post.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div
        style={{ color: '#d4d4d8', fontSize: '15px', lineHeight: '1.65', marginBottom: '4px' }}
        onClick={() => onOpenPost(post.id)}
      >
        {displayContent}
      </div>
      {isLong && (
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          style={{ background: 'none', border: 'none', color: '#ff3d71', cursor: 'pointer', fontSize: '13px', fontWeight: 600, padding: '2px 0', marginBottom: '4px' }}
        >{expanded ? 'Show less' : 'Read more'}</button>
      )}

      {/* Rizz Score */}
      <RizzScoreBar score={post.rizzScore} />

      {/* Action Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '12px', flexWrap: 'wrap' }}>
        <ActionBtn
          icon="👍" count={post.likes} active={hasLiked}
          activeColor="#22c55e"
          onClick={(e) => { e.stopPropagation(); onLike(post.id); }}
          title="Like"
        />
        <ActionBtn
          icon="👎" count={post.dislikes} active={hasDisliked}
          activeColor="#ef4444"
          onClick={(e) => { e.stopPropagation(); onDislike(post.id); }}
          title="Dislike"
        />
        <ActionBtn
          icon="💬" count={post.comments.length}
          onClick={(e) => { e.stopPropagation(); onOpenPost(post.id); }}
          title="Comment"
        />
        <ActionBtn
          icon="🔗" count={post.shares}
          onClick={(e) => { e.stopPropagation(); onShare(post.id); }}
          title="Share"
        />
        <ActionBtn
          icon="🚩" count={post.reportCount}
          active={hasReported} activeColor="#f59e0b"
          onClick={(e) => { e.stopPropagation(); onReport(post.id); }}
          title="Report"
          style={{ marginLeft: 'auto' }}
        />
      </div>
    </div>
  );
}

function ActionBtn({ icon, count, active, activeColor, onClick, title, style: extraStyle }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        display: 'flex', alignItems: 'center', gap: '5px',
        background: active ? `${activeColor}18` : 'transparent',
        color: active ? activeColor : '#71717a',
        border: `1px solid ${active ? activeColor + '50' : '#2a2a2a'}`,
        borderRadius: '8px', padding: '5px 10px',
        cursor: 'pointer', fontSize: '13px', fontWeight: 500,
        transition: 'all 0.15s',
        ...(extraStyle || {})
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.color = '#e4e4e7'; e.currentTarget.style.borderColor = '#3a3a3a'; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.color = '#71717a'; e.currentTarget.style.borderColor = '#2a2a2a'; } }}
    >
      <span>{icon}</span>
      <span>{count}</span>
    </button>
  );
}

// ─── FeedPage ────────────────────────────────────────────────────────────────
// Matches App.jsx props: setActiveSort, setActiveCategory (passed directly as setState setters)
export function FeedPage({ posts, users, currentUser, activeSort, setActiveSort, activeCategory, setActiveCategory, onLike, onDislike, onOpenPost, onReport, onShare }) {
  const sortedFiltered = [...posts]
    .filter(p => activeCategory === 'All' || p.category === activeCategory)
    .sort((a, b) => {
      if (activeSort === 'hot') return b.rizzScore - a.rizzScore;
      if (activeSort === 'new') return b.createdAt - a.createdAt;
      if (activeSort === 'top') return b.likes - a.likes;
      return 0;
    });

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Sort Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[{ key: 'hot', label: '🔥 Hottest' }, { key: 'new', label: '🆕 Newest' }, { key: 'top', label: '⭐ Top Liked' }].map(s => (
            <button
              key={s.key}
              onClick={() => setActiveSort(s.key)}
              style={{
                background: activeSort === s.key ? 'rgba(255,61,113,0.2)' : '#1a1a1a',
                color: activeSort === s.key ? '#ff3d71' : '#a1a1aa',
                border: `1px solid ${activeSort === s.key ? 'rgba(255,61,113,0.5)' : '#2a2a2a'}`,
                borderRadius: '8px', padding: '7px 14px',
                cursor: 'pointer', fontSize: '13px', fontWeight: 600,
                transition: 'all 0.2s'
              }}
            >{s.label}</button>
          ))}
        </div>
        <span style={{ fontSize: '13px', color: '#52525b' }}>{sortedFiltered.length} lines</span>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['All', ...CATEGORIES].map(cat => {
          const icon = cat === 'All' ? '📋' : CATEGORY_ICONS[cat];
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                background: isActive ? 'rgba(245,166,35,0.2)' : '#1a1a1a',
                color: isActive ? '#f5a623' : '#71717a',
                border: `1px solid ${isActive ? 'rgba(245,166,35,0.5)' : '#2a2a2a'}`,
                borderRadius: '20px', padding: '5px 14px',
                cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                transition: 'all 0.2s'
              }}
            >{icon} {cat}</button>
          );
        })}
      </div>

      {/* Feed */}
      {sortedFiltered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: '#52525b' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>😢</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#71717a' }}>No lines dropped yet</div>
          <div style={{ fontSize: '14px', marginTop: '8px' }}>Be the first legend. Drop a line above. 👆</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sortedFiltered.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              users={users}
              onLike={onLike}
              onDislike={onDislike}
              onOpenPost={onOpenPost}
              onReport={onReport}
              onShare={onShare}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PostDetailModal ──────────────────────────────────────────────────────────
// Matches App.jsx props: onLikeComment={handleCommentLike}
export function PostDetailModal({ post, currentUser, users, onClose, onLike, onDislike, onComment, onLikeComment, onReport, onShare }) {
  const [commentText, setCommentText] = useState('');
  const commentRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!post) return null;

  const uid = currentUser?.username;
  const hasLiked = uid ? post.likedBy.includes(uid) : false;
  const hasDisliked = uid ? post.dislikedBy.includes(uid) : false;
  const hasReported = uid ? post.reports.some(r => r.reporterId === uid) : false;
  const { emoji, label } = getRizzLabel(post.rizzScore);
  const authorUser = users?.[post.author];
  const isBanned = authorUser?.banned && (!authorUser.banExpiry || authorUser.banExpiry === Infinity || Date.now() < authorUser.banExpiry);

  const handleSubmitComment = () => {
    if (commentText.trim()) {
      onComment(post.id, commentText.trim());
      setCommentText('');
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#1a1a1a', border: '1px solid #2a2a2a',
        borderRadius: '20px', width: '100%', maxWidth: '620px',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
      }}>
        {/* Modal Header */}
        <div style={{ padding: '20px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '32px' }}>{post.avatar}</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 700, color: '#e4e4e7' }}>{post.author}</span>
                {isBanned && <span style={{ fontSize: '11px', color: '#ef4444', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', padding: '1px 7px' }}>⛔ BANNED</span>}
              </div>
              <span style={{ fontSize: '12px', color: '#52525b' }}>{timeAgo(post.createdAt)} · {CATEGORY_ICONS[post.category]} {post.category}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', fontSize: '20px', padding: '4px 8px', borderRadius: '8px' }}>✕</button>
        </div>

        <div style={{ padding: '16px 24px' }}>
          {/* Content */}
          <p style={{ color: '#d4d4d8', fontSize: '16px', lineHeight: '1.7', margin: '0 0 16px' }}>{post.content}</p>

          {/* Rizz Score Big Display */}
          <div style={{ background: '#121212', borderRadius: '12px', padding: '16px', marginBottom: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '36px', marginBottom: '4px' }}>{emoji}</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: getRizzBarColor(post.rizzScore) }}>{post.rizzScore}%</div>
            <div style={{ fontSize: '12px', color: '#71717a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>{label} RIZZ</div>
            <div style={{ marginTop: '12px' }}><RizzScoreBar score={post.rizzScore} /></div>
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <ActionBtn icon="👍" count={post.likes} active={hasLiked} activeColor="#22c55e" onClick={() => onLike(post.id)} title="Like" />
            <ActionBtn icon="👎" count={post.dislikes} active={hasDisliked} activeColor="#ef4444" onClick={() => onDislike(post.id)} title="Dislike" />
            <ActionBtn icon="🔗" count={post.shares} onClick={() => onShare(post.id)} title="Share" />
            <ActionBtn icon="🚩" count={post.reportCount} active={hasReported} activeColor="#f59e0b" onClick={() => onReport(post.id)} title="Report" style={{ marginLeft: 'auto' }} />
          </div>

          {/* Comments */}
          <div style={{ borderTop: '1px solid #2a2a2a', paddingTop: '20px' }}>
            <h3 style={{ color: '#e4e4e7', fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>💬 Comments ({post.comments.length})</h3>

            {post.comments.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px', color: '#52525b', fontSize: '14px' }}>No comments yet. Be the first to react! 🗣️</div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              {post.comments.map(comment => (
                <div key={comment.id} style={{
                  background: '#121212', borderRadius: '12px', padding: '12px 14px',
                  border: '1px solid #2a2a2a'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '18px' }}>{comment.avatar}</span>
                        <span style={{ fontWeight: 600, color: '#e4e4e7', fontSize: '13px' }}>{comment.author}</span>
                        <span style={{ fontSize: '11px', color: '#52525b' }}>{timeAgo(comment.createdAt)}</span>
                      </div>
                      <p style={{ color: '#a1a1aa', fontSize: '14px', lineHeight: '1.5', margin: 0 }}>{comment.text}</p>
                    </div>
                    <button
                      onClick={() => onLikeComment(post.id, comment.id)}
                      style={{
                        background: comment.likedBy?.includes(uid) ? 'rgba(34,197,94,0.15)' : 'transparent',
                        color: comment.likedBy?.includes(uid) ? '#22c55e' : '#71717a',
                        border: `1px solid ${comment.likedBy?.includes(uid) ? 'rgba(34,197,94,0.4)' : '#2a2a2a'}`,
                        borderRadius: '8px', padding: '4px 10px',
                        cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px',
                        marginLeft: '12px', whiteSpace: 'nowrap'
                      }}
                    >👍 {comment.likes}</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                ref={commentRef}
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmitComment(); } }}
                placeholder="Drop your reaction..."
                style={{
                  flex: 1, background: '#121212', border: '1px solid #2a2a2a',
                  borderRadius: '10px', padding: '10px 14px',
                  color: '#e4e4e7', fontSize: '14px', outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={e => e.target.style.borderColor = '#ff3d71'}
                onBlur={e => e.target.style.borderColor = '#2a2a2a'}
              />
              <button
                onClick={handleSubmitComment}
                disabled={!commentText.trim()}
                style={{
                  background: commentText.trim() ? 'linear-gradient(135deg,#ff3d71,#ff6b9d)' : '#2a2a2a',
                  color: commentText.trim() ? '#fff' : '#52525b',
                  border: 'none', borderRadius: '10px',
                  padding: '10px 18px', cursor: commentText.trim() ? 'pointer' : 'not-allowed',
                  fontSize: '14px', fontWeight: 700, transition: 'all 0.2s'
                }}
              >Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CreatePostModal ──────────────────────────────────────────────────────────
// Matches App.jsx handleCreatePost({ content, category, username, avatar })
export function CreatePostModal({ currentUser, onClose, onSubmit }) {
  const [username, setUsername] = useState(currentUser.username);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [category, setCategory] = useState('Classic');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const validate = () => {
    const errs = {};
    if (!username.trim()) errs.username = 'Username is required';
    if (username.trim().length < 3) errs.username = 'Username must be at least 3 characters';
    if (!content.trim()) errs.content = 'Content is required';
    if (content.trim().length < 10) errs.content = 'Line must be at least 10 characters';
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    // Pass object to match App.jsx handleCreatePost({ content, category, username, avatar })
    onSubmit({ content: content.trim(), category, username: username.trim(), avatar });
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#1a1a1a', border: '1px solid #2a2a2a',
        borderRadius: '20px', width: '100%', maxWidth: '540px',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
      }}>
        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ color: '#e4e4e7', margin: 0, fontSize: '20px', fontWeight: 800 }}>🔥 Drop a Line</h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', fontSize: '20px', padding: '4px 8px' }}>✕</button>
          </div>

          {/* Username */}
          <div style={{ marginBottom: '18px' }}>
            <label style={labelStyle}>Username</label>
            <input
              value={username}
              onChange={e => { setUsername(e.target.value); setErrors(prev => ({ ...prev, username: '' })); }}
              placeholder="Your rizz name..."
              style={{ ...inputStyle, borderColor: errors.username ? '#ef4444' : '#2a2a2a' }}
              onFocus={e => e.target.style.borderColor = '#ff3d71'}
              onBlur={e => e.target.style.borderColor = errors.username ? '#ef4444' : '#2a2a2a'}
            />
            {errors.username && <span style={errorStyle}>{errors.username}</span>}
          </div>

          {/* Avatar Picker */}
          <div style={{ marginBottom: '18px' }}>
            <label style={labelStyle}>Pick Your Avatar</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              {AVATAR_OPTIONS.map(em => (
                <button
                  key={em}
                  onClick={() => setAvatar(em)}
                  style={{
                    fontSize: '22px', width: '44px', height: '44px',
                    background: avatar === em ? 'rgba(255,61,113,0.2)' : '#121212',
                    border: `2px solid ${avatar === em ? '#ff3d71' : '#2a2a2a'}`,
                    borderRadius: '10px', cursor: 'pointer',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >{em}</button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div style={{ marginBottom: '18px' }}>
            <label style={labelStyle}>Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={{
                ...inputStyle,
                cursor: 'pointer',
                backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' stroke=\'%2371717a\' stroke-width=\'2\' fill=\'none\'/%3E%3C/svg%3E")',
                backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
                appearance: 'none', paddingRight: '36px'
              }}
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat} style={{ background: '#1a1a1a' }}>{CATEGORY_ICONS[cat]} {cat}</option>
              ))}
            </select>
          </div>

          {/* Content */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ ...labelStyle, display: 'flex', justifyContent: 'space-between' }}>
              <span>Your Line</span>
              <span style={{ color: content.length > 480 ? '#ef4444' : '#52525b', fontWeight: 400 }}>{content.length}/500</span>
            </label>
            <textarea
              value={content}
              onChange={e => { if (e.target.value.length <= 500) { setContent(e.target.value); setErrors(prev => ({ ...prev, content: '' })); } }}
              placeholder="Drop your best pickup line, scenario, or joke... 🎯"
              rows={4}
              style={{
                ...inputStyle, resize: 'vertical', minHeight: '100px',
                borderColor: errors.content ? '#ef4444' : '#2a2a2a',
                fontFamily: 'inherit'
              }}
              onFocus={e => e.target.style.borderColor = '#ff3d71'}
              onBlur={e => e.target.style.borderColor = errors.content ? '#ef4444' : '#2a2a2a'}
            />
            {errors.content && <span style={errorStyle}>{errors.content}</span>}
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #ff3d71, #ff6b9d)',
              color: '#fff', border: 'none', borderRadius: '12px',
              padding: '14px', cursor: 'pointer',
              fontSize: '16px', fontWeight: 700,
              boxShadow: '0 0 24px rgba(255,61,113,0.4)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >🚀 Launch This Line</button>
        </div>
      </div>
    </div>
  );
}

// ─── ReportModal ─────────────────────────────────────────────────────────────
export function ReportModal({ post, currentUser, onClose, onSubmit }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!post) return null;

  const alreadyReported = currentUser ? post.reports.some(r => r.reporterId === currentUser.username) : false;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#1a1a1a', border: '1px solid #2a2a2a',
        borderRadius: '20px', width: '100%', maxWidth: '460px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
      }}>
        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: '#e4e4e7', margin: 0, fontSize: '18px', fontWeight: 800 }}>🚩 File a Report</h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', fontSize: '20px' }}>✕</button>
          </div>

          {/* Post Preview */}
          <div style={{
            background: '#121212', borderRadius: '10px',
            padding: '12px 14px', marginBottom: '20px',
            border: '1px solid #2a2a2a'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span>{post.avatar}</span>
              <span style={{ color: '#a1a1aa', fontSize: '13px', fontWeight: 600 }}>{post.author}</span>
            </div>
            <p style={{ color: '#71717a', fontSize: '13px', margin: 0, lineHeight: '1.5' }}>
              {post.content.length > 120 ? post.content.slice(0, 120) + '...' : post.content}
            </p>
          </div>

          {alreadyReported ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#f59e0b' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚠️</div>
              <div style={{ fontWeight: 600 }}>You already reported this post</div>
              <div style={{ fontSize: '13px', color: '#71717a', marginTop: '4px' }}>Your report has been filed.</div>
            </div>
          ) : (
            <>
              {/* Reason */}
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Reason</label>
                <select
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  style={{
                    ...inputStyle, cursor: 'pointer',
                    backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' stroke=\'%2371717a\' stroke-width=\'2\' fill=\'none\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
                    appearance: 'none', paddingRight: '36px'
                  }}
                >
                  {REPORT_REASONS.map(r => (
                    <option key={r} value={r} style={{ background: '#1a1a1a' }}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Note */}
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Additional Note <span style={{ color: '#52525b', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Any additional context..."
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = '#ff3d71'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'}
                />
              </div>

              {post.reportCount >= 2 && (
                <div style={{
                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: '10px', padding: '10px 14px', marginBottom: '16px',
                  fontSize: '13px', color: '#ef4444'
                }}>
                  ⚠️ This post has {post.reportCount} reports. One more will trigger an auto-ban.
                </div>
              )}

              <button
                onClick={() => onSubmit(post.id, reason, note)}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #ef4444, #f87171)',
                  color: '#fff', border: 'none', borderRadius: '12px',
                  padding: '13px', cursor: 'pointer',
                  fontSize: '15px', fontWeight: 700,
                  transition: 'all 0.2s'
                }}
              >🚩 Submit Report</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── LeaderboardPage ──────────────────────────────────────────────────────────
export function LeaderboardPage({ posts, users }) {
  const [tab, setTab] = useState('posts');

  const topPosts = [...posts]
    .sort((a, b) => b.rizzScore - a.rizzScore)
    .slice(0, 10);

  const rizzlerMap = {};
  posts.forEach(p => {
    if (!rizzlerMap[p.author]) {
      rizzlerMap[p.author] = { username: p.author, avatar: p.avatar, totalLikes: 0, totalPosts: 0, bestRizz: 0 };
    }
    rizzlerMap[p.author].totalLikes += p.likes;
    rizzlerMap[p.author].totalPosts += 1;
    rizzlerMap[p.author].bestRizz = Math.max(rizzlerMap[p.author].bestRizz, p.rizzScore);
  });

  const topRizzlers = Object.values(rizzlerMap)
    .sort((a, b) => b.totalLikes - a.totalLikes)
    .slice(0, 10);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#f5a623', margin: '0 0 8px' }}>🏆 Rizz Leaderboard</h1>
        <p style={{ color: '#71717a', fontSize: '15px', margin: 0 }}>The hall of fame for smooth operators</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: '#1a1a1a', borderRadius: '12px', padding: '4px', border: '1px solid #2a2a2a' }}>
        {[{ key: 'posts', label: '🔥 Top Lines' }, { key: 'rizzlers', label: '👑 Top Rizzlers' }].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              flex: 1, padding: '10px',
              background: tab === t.key ? '#ff3d71' : 'transparent',
              color: tab === t.key ? '#fff' : '#71717a',
              border: 'none', borderRadius: '8px',
              cursor: 'pointer', fontSize: '14px', fontWeight: 700,
              transition: 'all 0.2s'
            }}
          >{t.label}</button>
        ))}
      </div>

      {tab === 'posts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {topPosts.map((post, idx) => (
            <div key={post.id} style={{
              background: idx < 3 ? `rgba(245,166,35,${0.08 - idx * 0.02})` : '#1a1a1a',
              border: `1px solid ${idx < 3 ? 'rgba(245,166,35,0.3)' : '#2a2a2a'}`,
              borderRadius: '14px', padding: '16px',
              display: 'flex', alignItems: 'center', gap: '14px'
            }}>
              <div style={{ fontSize: '28px', minWidth: '40px', textAlign: 'center' }}>
                {idx < 3
                  ? medals[idx]
                  : <span style={{ color: '#52525b', fontWeight: 700, fontSize: '16px' }}>#{idx + 1}</span>
                }
              </div>
              <span style={{ fontSize: '28px' }}>{post.avatar}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: '#e4e4e7', fontSize: '14px' }}>{post.author}</span>
                  <span style={{ fontSize: '11px', color: '#ff3d71', background: 'rgba(255,61,113,0.1)', border: '1px solid rgba(255,61,113,0.2)', borderRadius: '6px', padding: '1px 6px' }}>{CATEGORY_ICONS[post.category]} {post.category}</span>
                </div>
                <p style={{ color: '#71717a', fontSize: '13px', margin: '0 0 6px', lineHeight: '1.4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.content}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ flex: 1, background: '#2a2a2a', borderRadius: '100px', height: '4px', overflow: 'hidden', maxWidth: '120px' }}>
                    <div style={{ width: `${post.rizzScore}%`, height: '100%', background: getRizzBarColor(post.rizzScore), borderRadius: '100px' }} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: getRizzBarColor(post.rizzScore) }}>{getRizzLabel(post.rizzScore).emoji} {post.rizzScore}%</span>
                </div>
              </div>
              <div style={{ textAlign: 'center', minWidth: '60px' }}>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#f5a623' }}>{post.likes.toLocaleString()}</div>
                <div style={{ fontSize: '11px', color: '#52525b' }}>likes</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'rizzlers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {topRizzlers.map((rizzler, idx) => {
            const user = users[rizzler.username];
            const isBanned = user?.banned && (!user.banExpiry || user.banExpiry === Infinity || Date.now() < user.banExpiry);
            return (
              <div key={rizzler.username} style={{
                background: idx < 3 ? `rgba(245,166,35,${0.08 - idx * 0.02})` : '#1a1a1a',
                border: `1px solid ${idx < 3 ? 'rgba(245,166,35,0.3)' : '#2a2a2a'}`,
                borderRadius: '14px', padding: '16px',
                display: 'flex', alignItems: 'center', gap: '14px'
              }}>
                <div style={{ fontSize: '28px', minWidth: '40px', textAlign: 'center' }}>
                  {idx < 3
                    ? medals[idx]
                    : <span style={{ color: '#52525b', fontWeight: 700, fontSize: '16px' }}>#{idx + 1}</span>
                  }
                </div>
                <span style={{ fontSize: '32px' }}>{rizzler.avatar}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 700, color: '#e4e4e7', fontSize: '15px' }}>{rizzler.username}</span>
                    {isBanned && <span style={{ fontSize: '10px', color: '#ef4444', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', padding: '1px 6px' }}>⛔ BANNED</span>}
                  </div>
                  <div style={{ fontSize: '12px', color: '#52525b' }}>{rizzler.totalPosts} lines · Best rizz: {rizzler.bestRizz}%</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#f5a623' }}>{rizzler.totalLikes.toLocaleString()}</div>
                  <div style={{ fontSize: '11px', color: '#52525b' }}>total likes</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── ToastContainer ───────────────────────────────────────────────────────────
// Matches App.jsx: <ToastContainer toasts={toasts} onRemove={dismissToast} />
export function ToastContainer({ toasts, onRemove }) {
  return (
    <div style={{
      position: 'fixed', bottom: '24px', right: '24px',
      zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '10px',
      alignItems: 'flex-end', pointerEvents: 'none'
    }}>
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function Toast({ toast, onRemove }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation on mount
    const frame = requestAnimationFrame(() => setVisible(true));
    // Auto-hide animation slightly before parent removes the toast
    const timer = setTimeout(() => {
      setVisible(false);
    }, 3200);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [toast.id]);

  const colors = {
    success: { bg: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.4)', text: '#22c55e' },
    error: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#ef4444' },
    warning: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', text: '#f59e0b' },
    info: { bg: 'rgba(6,182,212,0.15)', border: 'rgba(6,182,212,0.4)', text: '#06b6d4' },
  };
  const style = colors[toast.type] || colors.info;

  return (
    <div
      style={{
        background: '#1a1a1a',
        border: `1px solid ${style.border}`,
        borderRadius: '12px',
        padding: '12px 16px',
        fontSize: '14px', fontWeight: 600,
        color: style.text,
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        pointerEvents: 'auto',
        cursor: 'pointer',
        maxWidth: '320px',
        transform: visible ? 'translateX(0) translateY(0)' : 'translateX(100px)',
        opacity: visible ? 1 : 0,
        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
        backdropFilter: 'blur(8px)'
      }}
      onClick={() => { setVisible(false); setTimeout(() => onRemove(toast.id), 300); }}
    >
      {toast.message}
    </div>
  );
}

// ─── OnboardingModal ──────────────────────────────────────────────────────────
// Matches App.jsx handleOnboarding({ username, avatar }) — passes object
export function OnboardingModal({ onComplete, onClose }) {
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState('😏');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!username.trim()) { setError('Pick a name, legend.'); return; }
    if (username.trim().length < 3) { setError('At least 3 characters.'); return; }
    if (username.trim().length > 30) { setError('Max 30 characters.'); return; }
    // Pass object to match App.jsx handleOnboarding({ username, avatar })
    onComplete({ username: username.trim(), avatar });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(16px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px'
    }}>
      <div style={{
        background: '#1a1a1a', border: '1px solid #2a2a2a',
        borderRadius: '24px', width: '100%', maxWidth: '480px',
        boxShadow: '0 30px 80px rgba(0,0,0,0.9)',
        overflow: 'hidden'
      }}>
        {/* Top accent bar */}
        <div style={{ height: '4px', background: 'linear-gradient(90deg, #ff3d71, #f5a623, #ff3d71)' }} />

        <div style={{ padding: '36px 32px' }}>
          {onClose && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '-20px' }}>
              <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', fontSize: '20px', padding: '4px 8px' }}>✕</button>
            </div>
          )}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔥</div>
            <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#ff3d71', margin: '0 0 8px' }}>Welcome to Rizzometer</h1>
            <p style={{ color: '#71717a', fontSize: '15px', fontStyle: 'italic', margin: 0 }}>"How to Pick Up Girls 101"</p>
            <p style={{ color: '#52525b', fontSize: '13px', margin: '8px 0 0' }}>Pick your identity and join the art form</p>
          </div>

          {/* Avatar Picker */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ ...labelStyle, textAlign: 'center', display: 'block', marginBottom: '12px' }}>Choose Your Avatar</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {AVATAR_OPTIONS.map(em => (
                <button
                  key={em}
                  onClick={() => setAvatar(em)}
                  style={{
                    fontSize: '24px', width: '48px', height: '48px',
                    background: avatar === em ? 'rgba(255,61,113,0.2)' : '#121212',
                    border: `2px solid ${avatar === em ? '#ff3d71' : '#2a2a2a'}`,
                    borderRadius: '12px', cursor: 'pointer',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transform: avatar === em ? 'scale(1.1)' : 'scale(1)'
                  }}
                >{em}</button>
              ))}
            </div>
          </div>

          {/* Username */}
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Your Rizz Name</label>
            <input
              value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
              placeholder="e.g. SmoothOperator99..."
              style={{ ...inputStyle, fontSize: '16px', padding: '12px 16px', borderColor: error ? '#ef4444' : '#2a2a2a' }}
              onFocus={e => e.target.style.borderColor = '#ff3d71'}
              onBlur={e => e.target.style.borderColor = error ? '#ef4444' : '#2a2a2a'}
              autoFocus
            />
            {error && <span style={errorStyle}>{error}</span>}
          </div>

          <button
            onClick={handleSubmit}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #ff3d71, #f5a623)',
              color: '#fff', border: 'none', borderRadius: '14px',
              padding: '16px', cursor: 'pointer',
              fontSize: '16px', fontWeight: 900, letterSpacing: '0.5px',
              boxShadow: '0 0 30px rgba(255,61,113,0.5)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >🚀 Enter the Rizzosphere</button>
        </div>
      </div>
    </div>
  );
}

// ─── Shared Styles ────────────────────────────────────────────────────────────
const labelStyle = {
  display: 'block', fontSize: '13px', fontWeight: 600,
  color: '#a1a1aa', marginBottom: '6px', letterSpacing: '0.3px'
};

const inputStyle = {
  width: '100%', background: '#121212',
  border: '1px solid #2a2a2a', borderRadius: '10px',
  padding: '10px 14px', color: '#e4e4e7',
  fontSize: '14px', outline: 'none',
  transition: 'border-color 0.2s', boxSizing: 'border-box',
  display: 'block'
};

const errorStyle = {
  display: 'block', color: '#ef4444',
  fontSize: '12px', marginTop: '4px', fontWeight: 500
};
