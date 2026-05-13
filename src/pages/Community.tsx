import { useState } from "react";
import { useTranslation } from "@/lib/translations";
import { useAuthStore } from "@/stores/authStore";
import { Users, MessageSquare, ThumbsUp, CheckCircle2, Plus, Send } from "lucide-react";

interface Post {
  id: string;
  author: string;
  avatar: string;
  title: string;
  body: string;
  subject: string;
  upvotes: number;
  reply_count: number;
  is_solved: boolean;
  created_at: string;
  replies: Reply[];
}

interface Reply {
  id: string;
  author: string;
  body: string;
  upvotes: number;
  is_ai: boolean;
}

const DEMO_POSTS: Post[] = [
  {
    id: "1", author: "Arjun K", avatar: "AK", title: "How to solve recursion problems?",
    body: "I keep getting confused with the base case. Any tips for approaching recursion step by step?",
    subject: "DSA", upvotes: 12, reply_count: 3, is_solved: true, created_at: "2025-12-15",
    replies: [
      { id: "r1", author: "Priya M", body: "Start by identifying the smallest subproblem, then build up. Tree diagrams help a lot!", upvotes: 5, is_ai: false },
      { id: "r2", author: "GradeX AI", body: "Think of recursion as telling a friend to solve a simpler version of your problem. Always define when to stop (base case), and how to reduce the problem (recursive case).", upvotes: 8, is_ai: true },
    ],
  },
  {
    id: "2", author: "Sneha R", avatar: "SR", title: "Best way to prepare for board physics?",
    body: "Boards are in 2 months. Should I focus on NCERT or solve more practice papers?",
    subject: "Physics", upvotes: 18, reply_count: 5, is_solved: false, created_at: "2025-12-14",
    replies: [
      { id: "r3", author: "Rahul D", body: "NCERT first! Make sure every example and exercise is done. Then move to PYQs.", upvotes: 7, is_ai: false },
    ],
  },
  {
    id: "3", author: "Vikram S", avatar: "VS", title: "Tips for maintaining attendance above 90%?",
    body: "I keep falling sick or oversleeping. How do you all manage 90%+ attendance consistently?",
    subject: "General", upvotes: 9, reply_count: 2, is_solved: false, created_at: "2025-12-13",
    replies: [],
  },
];

export default function Community() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>(DEMO_POSTS);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [replyText, setReplyText] = useState("");

  const handleCreatePost = () => {
    if (!newTitle.trim() || !newBody.trim()) return;
    const post: Post = {
      id: crypto.randomUUID(),
      author: profile?.name || "You",
      avatar: profile?.avatar_initials || "ME",
      title: newTitle,
      body: newBody,
      subject: "General",
      upvotes: 0,
      reply_count: 0,
      is_solved: false,
      created_at: new Date().toISOString(),
      replies: [],
    };
    setPosts([post, ...posts]);
    setNewTitle("");
    setNewBody("");
    setShowCreate(false);
  };

  const handleReply = () => {
    if (!replyText.trim() || !selectedPost) return;
    const reply: Reply = {
      id: crypto.randomUUID(),
      author: profile?.name || "You",
      body: replyText,
      upvotes: 0,
      is_ai: false,
    };
    const updated = posts.map((p) =>
      p.id === selectedPost.id
        ? { ...p, replies: [...p.replies, reply], reply_count: p.reply_count + 1 }
        : p
    );
    setPosts(updated);
    setSelectedPost({ ...selectedPost, replies: [...selectedPost.replies, reply], reply_count: selectedPost.reply_count + 1 });
    setReplyText("");
  };

  const handleUpvote = (postId: string) => {
    setPosts(posts.map((p) => p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p));
  };

  // Post detail view
  if (selectedPost) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <button onClick={() => setSelectedPost(null)} className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to posts
        </button>

        <div className="pro-card p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
              {selectedPost.avatar}
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">{selectedPost.author}</p>
              <p className="text-xs text-muted-foreground">{selectedPost.subject}</p>
            </div>
            {selectedPost.is_solved && (
              <span className="ml-auto px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Solved
              </span>
            )}
          </div>
          <h2 className="text-lg font-bold text-foreground">{selectedPost.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{selectedPost.body}</p>
        </div>

        {/* Replies */}
        <div className="space-y-3">
          {selectedPost.replies.map((reply) => (
            <div key={reply.id} className={`pro-card p-4 ${reply.is_ai ? "border-purple-500/20" : ""}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-foreground">{reply.author}</span>
                {reply.is_ai && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/20 text-teal-400 font-bold">AI</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{reply.body}</p>
            </div>
          ))}
        </div>

        {/* Reply input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            onKeyDown={(e) => e.key === "Enter" && handleReply()}
          />
          <button onClick={handleReply} className="p-3 rounded-xl gradient-primary text-white hover:opacity-90">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
          <Users className="w-6 h-6 text-teal-400" />
          {t("community")}
        </h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> {t("post")}
        </button>
      </div>

      {/* Create post */}
      {showCreate && (
        <div className="pro-card p-5 space-y-3 animate-fade-in">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Post title..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <textarea
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder="What's on your mind?"
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
          <button onClick={handleCreatePost} className="px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90">
            Post
          </button>
        </div>
      )}

      {/* Posts list */}
      <div className="space-y-3">
        {posts.map((post) => (
          <button
            key={post.id}
            onClick={() => setSelectedPost(post)}
            className="w-full pro-card p-5 text-left hover:bg-white/[0.05] transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
                {post.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground">{post.author}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground">{post.subject}</span>
                  {post.is_solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="font-medium text-foreground text-sm truncate">{post.title}</p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{post.body}</p>
                <div className="flex items-center gap-4 mt-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleUpvote(post.id); }}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-teal-400"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> {post.upvotes}
                  </button>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MessageSquare className="w-3.5 h-3.5" /> {post.reply_count}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
