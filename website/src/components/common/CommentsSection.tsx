import React, { useEffect, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import {
  fetchComments,
  postComment,
  formatRelativeTime,
  type ReferralComment,
} from '../../lib/community';

interface CommentsSectionProps {
  slug: string;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ slug }) => {
  const [comments, setComments] = useState<ReferralComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchComments(slug).then((list) => {
      if (active) {
        setComments(list);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website) return;
    const trimmed = body.trim();
    if (trimmed.length < 3) {
      setError('Please write at least 3 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await postComment(slug, author.trim() || 'Anonymous', trimmed);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.comments) {
      setComments(result.comments);
    }
    setBody('');
  };

  return (
    <div className="p-5 bg-page border border-line rounded-xl space-y-4">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brand" />
          <h3 className="text-sm font-semibold text-ink">
            Community Comments
          </h3>
          <span className="text-xs text-muted bg-panel px-2 py-0.5 rounded">
            {comments.length}
          </span>
        </div>
        <span className="text-xs text-muted">Share payout proof or code status</span>
      </div>

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {/* Hidden honeypot input */}
        <input
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={40}
            placeholder="Your name (optional)"
            className="sm:w-48 px-3 py-2 bg-panel border border-line rounded-lg text-sm text-ink placeholder-muted focus:outline-none focus:border-brand"
          />
          <div className="flex-1 text-xs text-muted self-center hidden sm:block">
            {body.length}/500 characters
          </div>
        </div>

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Did this code work for you? Any tips or payout time?"
          className="w-full px-3 py-2 bg-panel border border-line rounded-lg text-sm text-ink placeholder-muted focus:outline-none focus:border-brand resize-y"
        />

        {error && (
          <p className="text-sm text-bad">{error}</p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted sm:hidden">
            {body.length}/500
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="ml-auto px-4 py-1.5 bg-brand hover:bg-brand-strong disabled:opacity-60 text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3 h-3" />
            <span>{submitting ? 'Posting...' : 'Post comment'}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-2.5 pt-2 border-t border-line">
        {loading ? (
          <p className="text-sm text-muted py-2">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted py-2">
            No comments yet. Be the first to share whether this worked!
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="p-3 rounded-lg bg-panel border border-line space-y-1"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  {comment.author}
                </span>
                <span className=" text-muted">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>
              <p className="text-sm text-soft whitespace-pre-wrap break-words">
                {comment.body}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
