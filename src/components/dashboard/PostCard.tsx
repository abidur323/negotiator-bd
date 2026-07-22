"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Share2, MapPin, Store, ExternalLink, ArrowBigUp, ArrowBigDown, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { toggleVote, deletePriceReport, getComments, addComment } from "@/lib/firestore";
import type { PriceReport, Comment } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";

interface PostCardProps {
  report: PriceReport;
  onDelete?: (id: string) => void;
}

export function PostCard({ report, onDelete }: PostCardProps) {
  const { user, profile } = useAuth();
  
  // Convert arrays to sets for easy lookup
  const upvotedBy = report.upvotedBy || [];
  const downvotedBy = report.downvotedBy || [];
  
  const [optimisticVote, setOptimisticVote] = useState<"up" | "down" | "none">(
    user ? (upvotedBy.includes(user.uid) ? "up" : downvotedBy.includes(user.uid) ? "down" : "none") : "none"
  );
  
  const [score, setScore] = useState(upvotedBy.length - downvotedBy.length);
  const [deleting, setDeleting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const canDelete = user?.uid === report.submittedBy || profile?.role === "admin" || profile?.role === "moderator";

  // When expanding comments, fetch them
  useEffect(() => {
    if (showComments && comments.length === 0) {
      setLoadingComments(true);
      getComments(report.id)
        .then(setComments)
        .catch(console.error)
        .finally(() => setLoadingComments(false));
    }
  }, [showComments, report.id, comments.length]);

  const handleVote = async (type: "up" | "down") => {
    if (!user) {
      alert("Please log in to vote.");
      return;
    }
    
    let newVote = optimisticVote;
    let scoreChange = 0;

    if (optimisticVote === type) {
      // Toggle off
      newVote = "none";
      scoreChange = type === "up" ? -1 : 1;
    } else {
      // Switch vote
      if (optimisticVote === "none") {
        scoreChange = type === "up" ? 1 : -1;
      } else {
        scoreChange = type === "up" ? 2 : -2; // went from down to up or up to down
      }
      newVote = type;
    }

    setOptimisticVote(newVote);
    setScore(prev => prev + scoreChange);

    try {
      await toggleVote(report.id, user.uid, newVote);
    } catch (error) {
      console.error("Vote failed:", error);
      // Revert if failed (simplified for this scope)
      alert("Failed to register vote.");
      setOptimisticVote(optimisticVote);
      setScore(prev => prev - scoreChange);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this report?")) return;
    setDeleting(true);
    try {
      await deletePriceReport(report.id);
      onDelete?.(report.id);
    } catch (error: unknown) {
      console.error("Delete failed:", error);
      const msg = error instanceof Error ? error.message : "Unknown error";
      alert("Failed to delete report. Reason: " + msg);
      setDeleting(false);
    }
  };

  const handleShare = () => {
    // In a real app, you might copy the link to the post
    navigator.clipboard.writeText(`${window.location.origin}?post=${report.id}`);
    alert("Link copied to clipboard!");
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !commentText.trim()) return;
    
    setSubmittingComment(true);
    try {
      await addComment({
        postId: report.id,
        authorId: user.uid,
        authorName: profile.displayName || profile.username || "Anonymous",
        content: commentText.trim(),
        parentId: null, // Basic top level comment for now
      });
      setCommentText("");
      // Refresh comments
      const fresh = await getComments(report.id);
      setComments(fresh);
    } catch (error: unknown) {
      console.error("Comment post/fetch failed:", error);
      const msg = error instanceof Error ? error.message : "Unknown error";
      alert("Failed to post comment. Reason: " + msg);
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <div className={`flex flex-row overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:border-gray-300 dark:border-border-dark dark:bg-gray-900 ${deleting ? "opacity-50 pointer-events-none" : ""}`}>
      {/* Vote Column (Reddit style left column) */}
      <div className="flex w-12 shrink-0 flex-col items-center gap-1 bg-gray-50 p-2 py-3 dark:bg-gray-800/50">
        <button 
          onClick={() => handleVote("up")}
          className={`rounded p-1 transition ${optimisticVote === "up" ? "text-orange-500 hover:bg-orange-100 dark:hover:bg-orange-500/20" : "text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"}`}
        >
          <ArrowBigUp className={`h-6 w-6 ${optimisticVote === "up" ? "fill-orange-500" : ""}`} />
        </button>
        <span className={`text-sm font-bold ${optimisticVote === "up" ? "text-orange-500" : optimisticVote === "down" ? "text-indigo-500" : "text-gray-700 dark:text-gray-300"}`}>
          {score}
        </span>
        <button 
          onClick={() => handleVote("down")}
          className={`rounded p-1 transition ${optimisticVote === "down" ? "text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-500/20" : "text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"}`}
        >
          <ArrowBigDown className={`h-6 w-6 ${optimisticVote === "down" ? "fill-indigo-500" : ""}`} />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col p-3 pt-2">
        {/* Post Header */}
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              u/{report.submittedByName.replace(/\s+/g, "").toLowerCase()}
            </span>
            <span>•</span>
            <span>{formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}</span>
            <span>•</span>
            <span className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {report.marketLocation}
            </span>
          </div>
          <Badge
            variant={
              report.verificationStatus === "verified"
                ? "verified"
                : report.verificationStatus === "pending"
                  ? "pending"
                  : "rejected"
            }
          >
            {report.verificationStatus}
          </Badge>
        </div>

        {/* Title & Body */}
        <h3 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
          {report.productName}
        </h3>

        {/* Price Tag */}
        <div className="mb-3 flex w-fit items-center gap-4 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase opacity-80">
              {report.priceType === "negotiated" ? "Final Price" : "Fixed Price"}
            </span>
            <span className="text-xl font-black">{formatCurrency(report.finalPrice)}</span>
          </div>
          {report.priceType === "negotiated" && (
            <div className="flex flex-col pl-4 border-l border-emerald-200/50 dark:border-emerald-700/50">
              <span className="text-xs uppercase opacity-70">Asking</span>
              <span className="text-sm font-bold line-through opacity-70">{formatCurrency(report.askingPrice)}</span>
            </div>
          )}
        </div>

        {/* Additional Details */}
        <div className="mb-3 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
          {report.shopName && (
            <span className="flex items-center gap-1">
              <Store className="h-4 w-4" /> {report.shopName}
            </span>
          )}
          {report.purchaseUrl && (
            <a href={report.purchaseUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline font-medium">
              <ExternalLink className="h-4 w-4" /> Online Link
            </a>
          )}
        </div>

        {/* Review/Description */}
        {report.review && (
          <p className="mb-4 text-sm leading-relaxed text-gray-800 dark:text-gray-300 whitespace-pre-wrap">
            {report.review}
          </p>
        )}

        {/* Image */}
        {report.photoUrl && (
          <div className="mb-4 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-black/50">
            <img src={report.photoUrl} alt="Product receipt or photo" className="max-h-[500px] w-full object-contain" />
          </div>
        )}

        {/* Action Bar */}
        <div className="flex items-center gap-1 pt-1 text-gray-500">
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 rounded p-2 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <MessageSquare className="h-4 w-4" />
            {comments.length > 0 ? `${comments.length} Comments` : "Comment"}
          </button>
          <button 
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded p-2 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
          
          <div className="flex-1" />

          {canDelete && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded p-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>

        {/* Expandable Comments Section */}
        {showComments && (
          <div className="mt-4 border-t border-gray-100 pt-4 dark:border-border-dark">
            {/* Comment Form */}
            {user ? (
              <form onSubmit={handleSubmitComment} className="mb-6 flex gap-3">
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  {profile?.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center font-bold text-gray-500">
                      {profile?.displayName?.charAt(0) || user.email?.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <textarea
                    rows={2}
                    placeholder="What are your thoughts?"
                    className="w-full resize-none rounded-lg border border-gray-300 bg-transparent p-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-700"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" disabled={!commentText.trim() || submittingComment}>
                      {submittingComment ? "Posting..." : "Comment"}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm dark:border-gray-800 dark:bg-gray-800/50">
                Log in to leave a comment.
              </div>
            )}

            {/* Comments List */}
            {loadingComments ? (
              <div className="py-4 text-center text-sm text-gray-500">Loading comments...</div>
            ) : comments.length === 0 ? (
              <div className="py-4 text-center text-sm text-gray-500">No comments yet. Be the first to share your thoughts!</div>
            ) : (
              <div className="space-y-4 pl-2">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                       <div className="flex h-full items-center justify-center font-bold text-gray-500">
                          {comment.authorName.charAt(0)}
                       </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">u/{comment.authorName.replace(/\s+/g, "").toLowerCase()}</span>
                        <span className="text-xs text-gray-500">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                      </div>
                      <p className="mt-1 text-sm text-gray-800 dark:text-gray-300">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
