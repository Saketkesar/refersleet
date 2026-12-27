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
    <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-4 dark:bg-stone-900 dark:border-stone-800">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Community Comments
          </h3>
          <span className="text-[11px] font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded dark:bg-stone-800 dark:text-stone-300">
            {comments.length}
          </span>
        </div>
        <span className="text-[11px] text-stone-400">Share payout proof or code status</span>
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
            className="sm:w-48 px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-orange-500 dark:bg-stone-800 dark:border-stone-700 dark:text-stone-100"
          />
          <div className="flex-1 text-[11px] text-stone-400 self-center hidden sm:block">
            {body.length}/500 characters
          </div>
        </div>

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="Did this code work for you? Any tips or payout time?"
          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-orange-500 resize-y dark:bg-stone-800 dark:border-stone-700 dark:text-stone-100"
        />

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-stone-400 sm:hidden">
            {body.length}/500
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="ml-auto px-4 py-1.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3 h-3" />
            <span>{submitting ? 'Posting...' : 'Post comment'}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-2.5 pt-2 border-t border-stone-100 dark:border-stone-800">
        {loading ? (
          <p className="text-xs text-stone-400 py-2">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-stone-400 py-2">
            No comments yet. Be the first to share whether this worked!
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 space-y-1 dark:bg-stone-800/50 dark:border-stone-700/80"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  {comment.author}
                </span>
                <span className="font-mono text-stone-400">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>
              <p className="text-xs text-stone-700 whitespace-pre-wrap break-words dark:text-stone-300">
                {comment.body}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
