"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, Button, Card, CardContent, VerifiedIcon, HeartFilledIcon, HeartIcon, CommentIcon, ShareIcon, BookmarkIcon } from "@openora/ui";
import { timeAgo, linkify } from "@/lib/format";
import { postsApi, commentsApi } from "@/lib/social";
import type { Post, Comment } from "@/types";
import { CommentThread } from "./comment-thread";
import { ProductPreview } from "@/components/business/product";

export function PostCard({ post, currentUserId }: { post: Post; currentUserId?: string }) {
  const [p, setP] = useState(post);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentBusy, setCommentBusy] = useState(false);

  const author = p.user.profile;

  async function toggleLike() {
    const liked = !p.liked;
    setP({ ...p, liked, likeCount: p.likeCount + (liked ? 1 : -1) });
    try {
      if (liked) await postsApi.like(p.id);
      else await postsApi.unlike(p.id);
    } catch {
      setP({ ...p, liked: !liked, likeCount: p.likeCount + (liked ? -1 : 1) });
    }
  }

  async function toggleSave() {
    const saved = !p.saved;
    setP({ ...p, saved });
    try {
      if (saved) await postsApi.save(p.id);
      else await postsApi.unsave(p.id);
    } catch {
      setP({ ...p, saved: !saved });
    }
  }

  async function doShare() {
    try {
      await postsApi.share(p.id);
      setP({ ...p, shareCount: p.shareCount + 1 });
    } catch {
      // ignore
    }
  }

  async function toggleComments() {
    const next = !showComments;
    setShowComments(next);
    if (next && comments.length === 0) {
      try {
        const list = await commentsApi.list(p.id);
        setComments(list);
      } catch {
        // ignore
      }
    }
  }

  async function addComment(text: string) {
    if (!text.trim() || commentBusy) return;
    setCommentBusy(true);
    try {
      const c = await commentsApi.create(p.id, text);
      setComments((prev) => [...prev, c]);
      setP({ ...p, commentCount: p.commentCount + 1 });
    } catch {
      // ignore
    } finally {
      setCommentBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex items-center gap-3">
          <Link href={author ? `/profile/${author.username}` : "#"}>
            <Avatar src={author?.avatarUrl ?? undefined} alt={author?.displayName} fallback={author?.displayName} />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <Link
                href={author ? `/profile/${author.username}` : "#"}
                className="truncate font-semibold hover:underline"
              >
                {author?.displayName ?? "Opennora user"}
              </Link>
              {author?.verified && <VerifiedIcon className="h-4 w-4 text-primary" />}
              <span className="text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground">{timeAgo(p.createdAt)}</span>
            </div>
            {author?.username && (
              <Link
                href={`/profile/${author.username}`}
                className="text-sm text-muted-foreground hover:underline"
              >
                @{author.username}
              </Link>
            )}
          </div>
        </div>

        {p.content && (
          <p
            className="mt-3 whitespace-pre-wrap text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: linkify(p.content) }}
          />
        )}

        {p.media.length > 0 && (
          <div className="mt-3 grid gap-2 overflow-hidden rounded-lg">
            {p.media.map((m) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={m.id} src={m.media.url} alt="" className="max-h-96 w-full rounded-lg object-cover" />
            ))}
          </div>
        )}

        {p.productTags && p.productTags.length > 0 && (
          <div className="mt-3 space-y-2">
            {p.productTags.map((t) => (
              <ProductPreview key={t.id} product={t.productRef} />
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center gap-1 text-muted-foreground">
          <Button variant="ghost" size="sm" onClick={toggleLike} className={p.liked ? "text-rose-500" : ""}>
            {p.liked ? <HeartFilledIcon className="mr-1.5 h-4 w-4" /> : <HeartIcon className="mr-1.5 h-4 w-4" />}
            {p.likeCount}
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleComments}>
            <CommentIcon className="mr-1.5 h-4 w-4" />
            {p.commentCount}
          </Button>
          <Button variant="ghost" size="sm" onClick={doShare}>
            <ShareIcon className="mr-1.5 h-4 w-4" />
            {p.shareCount}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSave}
            className={p.saved ? "text-primary" : ""}
            aria-label="Save"
          >
            <BookmarkIcon className="h-4 w-4" />
          </Button>
        </div>

        {showComments && (
          <CommentThread
            comments={comments}
            currentUserId={currentUserId}
            busy={commentBusy}
            onAdd={addComment}
            onLike={async (id) => {
              try {
                await commentsApi.like(id);
                setComments((prev) =>
                  prev.map((c) =>
                    c.id === id ? { ...c, likeCount: c.likeCount + 1, likes: [...c.likes, { userId: currentUserId ?? "" }] } : c,
                  ),
                );
              } catch {}
            }}
            onUnlike={async (id) => {
              try {
                await commentsApi.unlike(id);
                setComments((prev) =>
                  prev.map((c) =>
                    c.id === id
                      ? { ...c, likeCount: Math.max(0, c.likeCount - 1), likes: c.likes.filter((l) => l.userId !== currentUserId) }
                      : c,
                  ),
                );
              } catch {}
            }}
            onReply={async (parentId, text) => {
              try {
                const c = await commentsApi.create(p.id, text, parentId);
                setComments((prev) => [...prev, c]);
                setP({ ...p, commentCount: p.commentCount + 1 });
              } catch {}
            }}
            onDelete={async (id) => {
              try {
                await commentsApi.remove(id);
                setComments((prev) => prev.filter((c) => c.id !== id && c.parentCommentId !== id));
                setP({ ...p, commentCount: Math.max(0, p.commentCount - 1) });
              } catch {}
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
