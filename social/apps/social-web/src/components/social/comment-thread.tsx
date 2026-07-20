"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, Button, Textarea, HeartFilledIcon, HeartIcon, TrashIcon, MessageIcon } from "@openora/ui";
import { timeAgo } from "@/lib/format";
import type { Comment } from "@/types";

function CommentRow({
  comment,
  currentUserId,
  onLike,
  onUnlike,
  onReply,
  onDelete,
}: {
  comment: Comment;
  currentUserId?: string;
  onLike: (id: string) => void;
  onUnlike: (id: string) => void;
  onReply: (parentId: string, text: string) => void;
  onDelete: (id: string) => void;
}) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const author = comment.user.profile;
  const liked = currentUserId ? comment.likes.some((l) => l.userId === currentUserId) : false;
  const canDelete = currentUserId === comment.userId;

  return (
    <div className="flex gap-2 py-2">
      <Link href={author ? `/profile/${author.username}` : "#"}>
        <Avatar src={author?.avatarUrl ?? undefined} alt={author?.displayName} fallback={author?.displayName} size="sm" />
      </Link>
      <div className="flex-1">
        <div className="rounded-lg bg-muted px-3 py-2">
          <div className="flex items-center gap-1 text-sm">
            <Link href={author ? `/profile/${author.username}` : "#"} className="font-semibold hover:underline">
              {author?.displayName ?? "user"}
            </Link>
            <span className="text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
          </div>
          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <button
            className={liked ? "text-rose-500" : ""}
            onClick={() => (liked ? onUnlike(comment.id) : onLike(comment.id))}
          >
            {liked ? <HeartFilledIcon className="inline h-3.5 w-3.5" /> : <HeartIcon className="inline h-3.5 w-3.5" />} {comment.likeCount}
          </button>
          <button onClick={() => setReplying((v) => !v)}>
            <MessageIcon className="inline h-3.5 w-3.5" /> Reply
          </button>
          {canDelete && (
            <button onClick={() => onDelete(comment.id)} aria-label="Delete comment">
              <TrashIcon className="inline h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {replying && (
          <div className="mt-2 flex gap-2">
            <Textarea
              rows={2}
              placeholder={`Reply to ${author?.displayName ?? "user"}…`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="text-sm"
            />
            <Button
              size="sm"
              disabled={!text.trim()}
              onClick={() => {
                onReply(comment.id, text.trim());
                setText("");
                setReplying(false);
              }}
            >
              Send
            </Button>
          </div>
        )}
        {comment.replies.length > 0 && (
          <div className="mt-2 border-l border-border pl-3">
            {comment.replies.map((r) => (
              <CommentRow
                key={r.id}
                comment={r}
                currentUserId={currentUserId}
                onLike={onLike}
                onUnlike={onUnlike}
                onReply={onReply}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CommentThread({
  comments,
  currentUserId,
  busy,
  onAdd,
  onLike,
  onUnlike,
  onReply,
  onDelete,
}: {
  comments: Comment[];
  currentUserId?: string;
  busy?: boolean;
  onAdd: (text: string) => void;
  onLike: (id: string) => void;
  onUnlike: (id: string) => void;
  onReply: (parentId: string, text: string) => void;
  onDelete: (id: string) => void;
}) {
  const [text, setText] = useState("");

  return (
    <div className="mt-3 border-t border-border pt-2">
      <div className="flex gap-2">
        <Textarea
          rows={2}
          placeholder="Write a comment…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="text-sm"
        />
        <Button size="sm" disabled={busy || !text.trim()} onClick={() => { onAdd(text.trim()); setText(""); }}>
          Post
        </Button>
      </div>
      <div className="mt-2">
        {comments.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <CommentRow
              key={c.id}
              comment={c}
              currentUserId={currentUserId}
              onLike={onLike}
              onUnlike={onUnlike}
              onReply={onReply}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
