import { useState, useEffect, useCallback } from 'react';
import {
  Header,
  FeedPage,
  LeaderboardPage,
  PostDetailModal,
  CreatePostModal,
  ReportModal,
  ToastContainer,
  OnboardingModal
} from './components';

// ─── Utilities ────────────────────────────────────────────────────────────────

export function timeAgo(timestamp) {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function computeRizzScore(likes, dislikes) {
  return Math.round((likes / Math.max(1, likes + dislikes)) * 100);
}

export function rizzEmoji(score) {
  if (score <= 30) return '🧊';
  if (score <= 60) return '😬';
  if (score <= 85) return '🔥';
  return '☢️';
}

const BAN_DURATIONS = {
  '1h': 3600000,
  '24h': 86400000,
  '7d': 604800000,
  permanent: Infinity
};

// ─── Seed Data ────────────────────────────────────────────────────────────────

const NOW = Date.now();

const SEED_POSTS = [
  {
    id: 'p1',
    author: 'SmoothOperator99',
    avatar: '🕺',
    content: 'Are you French? Because Eiffel for you.',
    category: 'Classic',
    likes: 312,
    dislikes: 38,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c1', author: 'WingmanWade', avatar: '😎', text: 'Actually used this at the Eiffel Tower itself. She laughed and gave me her number 💀', likes: 89, likedBy: [], createdAt: NOW - 86400000 },
      { id: 'c2', author: 'RizzKing47', avatar: '🦁', text: 'Classic never dies bro', likes: 44, likedBy: [], createdAt: NOW - 43200000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 57,
    createdAt: NOW - 172800000,
    rizzScore: 89
  },
  {
    id: 'p2',
    author: 'DocRizz',
    avatar: '🩺',
    content: 'My doctor told me I\'m lacking Vitamin U. Know where I can get some?',
    category: 'Classic',
    likes: 278,
    dislikes: 42,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c3', author: 'LadiesManLarry', avatar: '🎸', text: 'Pulled this at the pharmacy. Pharmacist gave me her Instagram 😂', likes: 102, likedBy: [], createdAt: NOW - 54000000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 34,
    createdAt: NOW - 259200000,
    rizzScore: 82
  },
  {
    id: 'p3',
    author: 'ScenarioSam',
    avatar: '🎭',
    content: 'Scenario: You\'re at a coffee shop. She orders an oat latte. You say: \'Bold choice for someone with such a sweet face.\' Then immediately turn back to your laptop. Let the curiosity do the work.',
    category: 'Scenario',
    likes: 445,
    dislikes: 33,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c4', author: 'CafeConquistador', avatar: '☕', text: 'The turning back to the laptop is the key move. Underrated psychological play.', likes: 156, likedBy: [], createdAt: NOW - 21600000 },
      { id: 'c5', author: 'JustADesperate', avatar: '😩', text: 'I tried this and she just said thanks... then nothing', likes: 78, likedBy: [], createdAt: NOW - 10800000 },
      { id: 'c6', author: 'ScenarioSam', avatar: '🎭', text: 'You gotta have the right energy bro. Confidence is the real line.', likes: 91, likedBy: [], createdAt: NOW - 3600000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 112,
    createdAt: NOW - 86400000,
    rizzScore: 91
  },
  {
    id: 'p4',
    author: 'JokesMcGee',
    avatar: '🃏',
    content: 'Why don\'t scientists trust atoms? Because they make up everything — like the story I told her about being a pilot. She still thinks I fly 747s.',
    category: 'Joke',
    likes: 134,
    dislikes: 112,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c7', author: 'HonestyHank', avatar: '🤷', text: 'Bro you\'re going to jail for this one 😭', likes: 201, likedBy: [], createdAt: NOW - 36000000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 22,
    createdAt: NOW - 432000000,
    rizzScore: 55
  },
  {
    id: 'p5',
    author: 'CringeMaster3000',
    avatar: '🤡',
    content: 'I must be a snowflake, because I\'ve fallen for you. ❄️ (She walked away before I finished the sentence.)',
    category: 'Cringe',
    likes: 67,
    dislikes: 243,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c8', author: 'SecondHandEmbarrassment', avatar: '😖', text: 'The self-report in the parentheses is sending me 💀💀💀', likes: 312, likedBy: [], createdAt: NOW - 7200000 },
      { id: 'c9', author: 'CringeMaster3000', avatar: '🤡', text: 'At least I\'m honest about my failures unlike you lot', likes: 45, likedBy: [], createdAt: NOW - 1800000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 89,
    createdAt: NOW - 518400000,
    rizzScore: 22
  },
  {
    id: 'p6',
    author: 'FinanceRomeo',
    avatar: '💼',
    content: 'Are you a bank loan? Because you\'ve got my interest. And unlike my portfolio, you\'re looking up today.',
    category: 'Classic',
    likes: 221,
    dislikes: 41,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c10', author: 'WallStreetWendy', avatar: '📈', text: 'As a finance girlie I appreciate the extended metaphor', likes: 77, likedBy: [], createdAt: NOW - 14400000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 31,
    createdAt: NOW - 345600000,
    rizzScore: 78
  },
  {
    id: 'p7',
    author: 'NuclearNick',
    avatar: '⚡',
    content: 'Nuclear option: Walk up, make eye contact for exactly 3 seconds — not 2, not 4, exactly 3. Say absolutely nothing. Smile slowly. Turn and walk away. If she doesn\'t follow or approach within 60 seconds, you played it perfectly and she\'s thinking about you for the next 3 days. If she does approach — congratulations, you\'ve achieved critical mass.',
    category: 'Nuclear',
    likes: 512,
    dislikes: 21,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c11', author: 'QuantumCasanova', avatar: '🔬', text: 'The specificity of exactly 3 seconds is what makes this science not art', likes: 234, likedBy: [], createdAt: NOW - 5400000 },
      { id: 'c12', author: 'SkepticalSteve', avatar: '🧐', text: 'Tried it. Walked away. She never looked up from her phone.', likes: 167, likedBy: [], createdAt: NOW - 2700000 },
      { id: 'c13', author: 'NuclearNick', avatar: '⚡', text: '@SkepticalSteve you clearly did 2.5 seconds. Execution is everything.', likes: 445, likedBy: [], createdAt: NOW - 900000 }
    ],
    reports: [],
    reportCount: 0,
    banned: false,
    banExpiry: null,
    shares: 203,
    createdAt: NOW - 43200000,
    rizzScore: 96
  },
  {
    id: 'p8',
    author: 'BibleBro',
    avatar: '📖',
    content: 'I was reading the book of Numbers last night and I realized something terrible — I don\'t have yours.',
    category: 'Classic',
    likes: 198,
    dislikes: 29,
    likedBy: [],
    dislikedBy: [],
    comments: [
      { id: 'c14', author: 'ChurchGirlCharlotte', avatar: '🙏', text: 'My pastor used this on my mom in 1987. I am living proof it works.', likes: 521, likedBy: [], createdAt: NOW - 28800000 }
    ],
    reports: [{ reporterId: 'Plagiarist_Patrol', reason: 'Plagiarism', timestamp: NOW - 100000 }, { reporterId: 'OriginalOliver', reason: 'Plagiarism', timestamp: NOW - 50000 }, { reporterId: 'CopyrightCop', reason: 'Plagiarism', timestamp: NOW - 10000 }],
    reportCount: 3,
    banned: true,
    banExpiry: NOW + 86400000,
    shares: 44,
    createdAt: NOW - 604800000,
    rizzScore: 74
  }
];

const SEED_USERS = {
  SmoothOperator99: { username: 'SmoothOperator99', avatar: '🕺', postCount: 3, banned: false, banExpiry: null, banHistory: [] },
  DocRizz: { username: 'DocRizz', avatar: '🩺', postCount: 2, banned: false, banExpiry: null, banHistory: [] },
  ScenarioSam: { username: 'ScenarioSam', avatar: '🎭', postCount: 4, banned: false, banExpiry: null, banHistory: [] },
  JokesMcGee: { username: 'JokesMcGee', avatar: '🃏', postCount: 2, banned: false, banExpiry: null, banHistory: [] },
  CringeMaster3000: { username: 'CringeMaster3000', avatar: '🤡', postCount: 1, banned: false, banExpiry: null, banHistory: [] },
  FinanceRomeo: { username: 'FinanceRomeo', avatar: '💼', postCount: 2, banned: false, banExpiry: null, banHistory: [] },
  NuclearNick: { username: 'NuclearNick', avatar: '⚡', postCount: 5, banned: false, banExpiry: null, banHistory: [] },
  BibleBro: { username: 'BibleBro', avatar: '📖', postCount: 1, banned: true, banExpiry: NOW + 86400000, banHistory: [{ reason: 'Plagiarism (3 reports)', duration: '24h', bannedAt: NOW - 10000 }] }
};

function getDefaultUser() {
  try {
    const stored = localStorage.getItem('rizzometer_user');
    if (stored) return JSON.parse(stored);
  } catch (_) {}
  return null;
}

function saveUser(user) {
  try {
    localStorage.setItem('rizzometer_user', JSON.stringify(user));
  } catch (_) {}
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [posts, setPosts] = useState(() =>
    SEED_POSTS.map(p => ({ ...p, rizzScore: computeRizzScore(p.likes, p.dislikes) }))
  );
  const [users, setUsers] = useState(SEED_USERS);
  const [currentUser, setCurrentUser] = useState(getDefaultUser);
  const [activePage, setActivePage] = useState('feed'); // 'feed' | 'leaderboard'
  const [activeSort, setActiveSort] = useState('hot');   // 'hot' | 'new' | 'top'
  const [activeCategory, setActiveCategory] = useState('All');
  const [modalState, setModalState] = useState({ type: null, data: null });
  const [toasts, setToasts] = useState([]);

  // Show onboarding if no user on mount
  useEffect(() => {
    if (!currentUser) {
      setModalState({ type: 'onboarding', data: null });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Auto-unban check on every render cycle ─────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setPosts(prev =>
        prev.map(p => {
          if (p.banned && p.banExpiry && now > p.banExpiry) {
            return { ...p, banned: false, banExpiry: null };
          }
          return p;
        })
      );
      setUsers(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(u => {
          if (updated[u].banned && updated[u].banExpiry && now > updated[u].banExpiry) {
            updated[u] = { ...updated[u], banned: false, banExpiry: null };
          }
        });
        return updated;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // ── Toast helpers ──────────────────────────────────────────────────────────
  const addToast = useCallback((message, type = 'info') => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  // FIX: renamed dismissToast — prop passed to ToastContainer must be `onDismiss`
  // to match components.jsx ToastContainer's expected prop name.
  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Onboarding ─────────────────────────────────────────────────────────────
  // FIX: components.jsx OnboardingModal calls onComplete(username, avatar) as
  // positional args, NOT as an object. Updated signature accordingly.
  const handleOnboarding = useCallback((username, avatar) => {
    const user = { username, avatar };
    setCurrentUser(user);
    saveUser(user);
    setUsers(prev => ({
      ...prev,
      [username]: prev[username] || { username, avatar, postCount: 0, banned: false, banExpiry: null, banHistory: [] }
    }));
    setModalState({ type: null, data: null });
    addToast('🔥 Welcome to Rizzometer! Drop your first line.', 'success');
  }, [addToast]);

  // ── Check if current user is banned ────────────────────────────────────────
  const isCurrentUserBanned = useCallback(() => {
    if (!currentUser) return false;
    const u = users[currentUser.username];
    if (!u) return false;
    if (u.banned && u.banExpiry && Date.now() > u.banExpiry) return false;
    return u.banned;
  }, [currentUser, users]);

  // ── Handle Like ────────────────────────────────────────────────────────────
  const handleLike = useCallback((postId) => {
    if (!currentUser) { setModalState({ type: 'onboarding', data: null }); return; }
    const uid = currentUser.username;
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      let { likes, dislikes, likedBy, dislikedBy } = p;
      if (likedBy.includes(uid)) {
        likes = likes - 1;
        likedBy = likedBy.filter(u => u !== uid);
      } else {
        likes = likes + 1;
        likedBy = [...likedBy, uid];
        if (dislikedBy.includes(uid)) {
          dislikes = dislikes - 1;
          dislikedBy = dislikedBy.filter(u => u !== uid);
        }
      }
      return { ...p, likes, dislikes, likedBy, dislikedBy, rizzScore: computeRizzScore(likes, dislikes) };
    }));
    addToast('👍 Rizz acknowledged!', 'success');
  }, [currentUser, addToast]);

  // ── Handle Dislike ─────────────────────────────────────────────────────────
  const handleDislike = useCallback((postId) => {
    if (!currentUser) { setModalState({ type: 'onboarding', data: null }); return; }
    const uid = currentUser.username;
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      let { likes, dislikes, likedBy, dislikedBy } = p;
      if (dislikedBy.includes(uid)) {
        dislikes = dislikes - 1;
        dislikedBy = dislikedBy.filter(u => u !== uid);
      } else {
        dislikes = dislikes + 1;
        dislikedBy = [...dislikedBy, uid];
        if (likedBy.includes(uid)) {
          likes = likes - 1;
          likedBy = likedBy.filter(u => u !== uid);
        }
      }
      return { ...p, likes, dislikes, likedBy, dislikedBy, rizzScore: computeRizzScore(likes, dislikes) };
    }));
  }, [currentUser]);

  // ── Handle Comment ─────────────────────────────────────────────────────────
  const handleComment = useCallback((postId, text) => {
    if (!currentUser) { setModalState({ type: 'onboarding', data: null }); return; }
    if (!text || !text.trim()) return;
    const newComment = {
      id: crypto.randomUUID(),
      author: currentUser.username,
      avatar: currentUser.avatar,
      text: text.trim(),
      likes: 0,
      likedBy: [],
      createdAt: Date.now()
    };
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      return { ...p, comments: [...p.comments, newComment] };
    }));
    addToast('💬 Comment dropped!', 'success');
  }, [currentUser, addToast]);

  // ── Handle Comment Like ────────────────────────────────────────────────────
  // FIX: PostDetailModal in components.jsx expects this prop as `onCommentLike`.
  // Renamed handler to handleCommentLike and prop passed below is `onCommentLike`.
  const handleCommentLike = useCallback((postId, commentId) => {
    if (!currentUser) { setModalState({ type: 'onboarding', data: null }); return; }
    const uid = currentUser.username;
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const updatedComments = p.comments.map(c => {
        if (c.id !== commentId) return c;
        if (c.likedBy && c.likedBy.includes(uid)) {
          return { ...c, likes: c.likes - 1, likedBy: c.likedBy.filter(u => u !== uid) };
        }
        return { ...c, likes: c.likes + 1, likedBy: [...(c.likedBy || []), uid] };
      });
      return { ...p, comments: updatedComments };
    }));
  }, [currentUser]);

  // ── Handle Share ───────────────────────────────────────────────────────────
  const handleShare = useCallback((postId) => {
    const url = `${window.location.origin}/?post=${postId}`;
    try {
      navigator.clipboard.writeText(url);
    } catch (_) {}
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, shares: p.shares + 1 } : p));
    addToast('🔗 Link copied to clipboard!', 'info');
  }, [addToast]);

  // ── Handle Report ──────────────────────────────────────────────────────────
  const handleReport = useCallback((postId, reason, note) => {
    if (!currentUser) { setModalState({ type: 'onboarding', data: null }); return; }
    const uid = currentUser.username;

    let autoBanned = false;
    let bannedAuthor = null;
    let banExpiry = null;

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;

      if (p.reports.some(r => r.reporterId === uid)) return p;

      const newReport = { reporterId: uid, reason, note: note || '', timestamp: Date.now() };
      const newReports = [...p.reports, newReport];
      const newCount = newReports.length;

      let banned = p.banned;
      let newBanExpiry = p.banExpiry;

      if (newCount >= 3 && !p.banned) {
        banned = true;
        newBanExpiry = Date.now() + BAN_DURATIONS['24h'];
        autoBanned = true;
        bannedAuthor = p.author;
        banExpiry = newBanExpiry;
      }

      return { ...p, reports: newReports, reportCount: newCount, banned, banExpiry: newBanExpiry };
    }));

    if (autoBanned && bannedAuthor) {
      setUsers(prev => {
        const existing = prev[bannedAuthor] || { username: bannedAuthor, avatar: '❓', postCount: 0, banned: false, banExpiry: null, banHistory: [] };
        return {
          ...prev,
          [bannedAuthor]: {
            ...existing,
            banned: true,
            banExpiry,
            banHistory: [
              ...existing.banHistory,
              { reason: `${reason} (3 reports)`, duration: '24h', bannedAt: Date.now() }
            ]
          }
        };
      });
      addToast('⚖️ Report filed! Author has been penalized.', 'warning');
    } else {
      addToast('🚩 Report filed! Mods will review.', 'warning');
    }

    setModalState({ type: null, data: null });
  }, [currentUser, addToast]);

  // ── Handle Create Post ─────────────────────────────────────────────────────
  // FIX: components.jsx CreatePostModal calls onSubmit(content, category, username, avatar)
  // as positional args. Updated signature from object destructure to positional params.
  const handleCreatePost = useCallback((content, category, username, avatar) => {
    if (isCurrentUserBanned()) {
      const u = users[currentUser.username];
      const expiry = u?.banExpiry ? new Date(u.banExpiry).toLocaleTimeString() : 'unknown';
      addToast(`⛔ You're banned until ${expiry}. Sit this one out.`, 'error');
      return;
    }

    if (!content || !content.trim()) return;

    if (currentUser.username !== username || currentUser.avatar !== avatar) {
      const updated = { username, avatar };
      setCurrentUser(updated);
      saveUser(updated);
    }

    const newPost = {
      id: crypto.randomUUID(),
      author: username,
      avatar,
      content: content.trim(),
      category,
      likes: 0,
      dislikes: 0,
      likedBy: [],
      dislikedBy: [],
      comments: [],
      reports: [],
      reportCount: 0,
      banned: false,
      banExpiry: null,
      shares: 0,
      createdAt: Date.now(),
      rizzScore: 0
    };

    setPosts(prev => [newPost, ...prev]);
    setUsers(prev => {
      const existing = prev[username] || { username, avatar, postCount: 0, banned: false, banExpiry: null, banHistory: [] };
      return { ...prev, [username]: { ...existing, avatar, postCount: existing.postCount + 1 } };
    });

    setModalState({ type: null, data: null });
    addToast('🔥 Line dropped! The world is not ready.', 'success');
  }, [isCurrentUserBanned, currentUser, users, addToast]);

  // ── Open modals ────────────────────────────────────────────────────────────
  const openPost = useCallback((postId) => {
    setModalState({ type: 'post', data: postId });
  }, []);

  const openCreate = useCallback(() => {
    if (!currentUser) {
      setModalState({ type: 'onboarding', data: null });
      return;
    }
    setModalState({ type: 'create', data: null });
  }, [currentUser]);

  const openReport = useCallback((postId) => {
    if (!currentUser) {
      setModalState({ type: 'onboarding', data: null });
      return;
    }
    setModalState({ type: 'report', data: postId });
  }, [currentUser]);

  const closeModal = useCallback(() => {
    setModalState({ type: null, data: null });
  }, []);

  // ── Derived data for modals ────────────────────────────────────────────────
  const activePost = modalState.data ? posts.find(p => p.id === modalState.data) : null;

  // ── Already-reported check ─────────────────────────────────────────────────
  const hasUserReported = useCallback((postId) => {
    if (!currentUser) return false;
    const post = posts.find(p => p.id === postId);
    if (!post) return false;
    return post.reports.some(r => r.reporterId === currentUser.username);
  }, [currentUser, posts]);

  return (
    <div className="app">
      {/* Always render Header; guard null access inside Header via currentUser prop */}
      <Header
        currentUser={currentUser}
        activePage={activePage}
        // FIX: components.jsx Header expects `onNavChange`, not `onNavigate`
        onNavChange={setActivePage}
        onCreatePost={openCreate}
        onOpenOnboarding={() => setModalState({ type: 'onboarding', data: null })}
      />

      <main className="main-content">
        {activePage === 'feed' ? (
          <FeedPage
            posts={posts}
            users={users}
            currentUser={currentUser}
            activeSort={activeSort}
            // FIX: components.jsx FeedPage expects `onSortChange`, not `setActiveSort`
            onSortChange={setActiveSort}
            activeCategory={activeCategory}
            // FIX: components.jsx FeedPage expects `onCategoryChange`, not `setActiveCategory`
            onCategoryChange={setActiveCategory}
            onOpenPost={openPost}
            onLike={handleLike}
            onDislike={handleDislike}
            onShare={handleShare}
            onReport={(postId) => {
              if (hasUserReported(postId)) {
                addToast('🚩 You already reported this post.', 'warning');
                return;
              }
              openReport(postId);
            }}
          />
        ) : (
          <LeaderboardPage posts={posts} users={users} />
        )}
      </main>

      {/* Modals */}
      {modalState.type === 'onboarding' && (
        <OnboardingModal onComplete={handleOnboarding} onClose={closeModal} />
      )}

      {modalState.type === 'create' && currentUser && (
        <CreatePostModal
          currentUser={currentUser}
          onSubmit={handleCreatePost}
          onClose={closeModal}
        />
      )}

      {modalState.type === 'post' && activePost && (
        <PostDetailModal
          post={activePost}
          currentUser={currentUser}
          users={users}
          onClose={closeModal}
          onLike={handleLike}
          onDislike={handleDislike}
          onComment={handleComment}
          // FIX: components.jsx PostDetailModal expects `onCommentLike`, not `onLikeComment`
          onCommentLike={handleCommentLike}
          onShare={handleShare}
          onReport={(postId) => {
            if (hasUserReported(postId)) {
              addToast('🚩 You already reported this post.', 'warning');
              return;
            }
            openReport(postId);
          }}
        />
      )}

      {modalState.type === 'report' && activePost && (
        <ReportModal
          post={activePost}
          currentUser={currentUser}
          onSubmit={handleReport}
          onClose={closeModal}
        />
      )}

      {/* FIX: components.jsx ToastContainer expects `onDismiss`, not `onRemove` */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
