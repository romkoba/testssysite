import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, MessageCircle, ArrowLeft, Send, User,
  Clock, Plus
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Discussions = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [discussions, setDiscussions] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchData = async () => {
    try {
      const [discussionsRes, courseRes] = await Promise.all([
        fetch(`${API}/discussions/${courseId}`, { credentials: 'include' }),
        fetch(`${API}/courses/${courseId}`, { credentials: 'include' })
      ]);

      if (discussionsRes.ok) {
        const data = await discussionsRes.json();
        setDiscussions(data);
      }
      if (courseRes.ok) {
        const data = await courseRes.json();
        setCourse(data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDiscussion = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/discussions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          course_id: courseId,
          title: newTitle.trim(),
          content: newContent.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        setDiscussions([data, ...discussions]);
        setNewTitle('');
        setNewContent('');
        setShowNewForm(false);
        toast.success('Discussion created!');
      }
    } catch (error) {
      toast.error('Error creating discussion');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDiscussion = async (discussion) => {
    try {
      const res = await fetch(`${API}/discussions/detail/${discussion.discussion_id}`, {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedDiscussion(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedDiscussion) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          discussion_id: selectedDiscussion.discussion_id,
          content: newComment.trim()
        })
      });

      if (res.ok) {
        const comment = await res.json();
        setSelectedDiscussion(prev => ({
          ...prev,
          comments: [...(prev.comments || []), comment]
        }));
        setNewComment('');
        toast.success('Comment added!');
      }
    } catch (error) {
      toast.error('Error adding comment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading discussions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FFFDF5] border-b-2 border-[#0A0A0A] px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-['Outfit'] font-black text-2xl hidden sm:inline">LearnZero</span>
          </Link>
          <Button onClick={() => navigate(`/course/${courseId}`)} className="neo-btn-outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Course
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8" data-testid="discussions-page">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold tracking-tight mb-2" data-testid="page-title">
              Discussions
            </h1>
            <p className="text-[#555555]">{course?.title}</p>
          </div>
          <Button 
            onClick={() => setShowNewForm(true)}
            className="neo-btn-primary"
            data-testid="new-discussion-btn"
          >
            <Plus className="w-5 h-5 mr-2" /> New Discussion
          </Button>
        </div>

        {/* New Discussion Form */}
        {showNewForm && (
          <div className="neo-card mb-8 bg-[#E6F0FF]" data-testid="new-discussion-form">
            <h3 className="font-['Outfit'] font-bold text-lg mb-4">Start a Discussion</h3>
            <div className="space-y-4">
              <Input 
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Discussion title..."
                className="neo-input"
                data-testid="discussion-title-input"
              />
              <Textarea 
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="What would you like to discuss?"
                className="neo-input min-h-[120px]"
                data-testid="discussion-content-input"
              />
              <div className="flex gap-3">
                <Button 
                  onClick={handleCreateDiscussion}
                  disabled={submitting}
                  className="neo-btn-primary"
                  data-testid="submit-discussion-btn"
                >
                  {submitting ? 'Posting...' : 'Post Discussion'}
                </Button>
                <Button 
                  onClick={() => setShowNewForm(false)}
                  className="neo-btn-outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Discussion Detail View */}
        {selectedDiscussion ? (
          <div data-testid="discussion-detail">
            <Button 
              onClick={() => setSelectedDiscussion(null)}
              className="neo-btn-outline mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discussions
            </Button>

            <div className="neo-card mb-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center text-white font-bold">
                  {selectedDiscussion.author_name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1">
                  <h2 className="font-['Outfit'] text-xl font-bold mb-1">{selectedDiscussion.title}</h2>
                  <div className="flex items-center gap-3 text-sm text-[#555555]">
                    <span>{selectedDiscussion.author_name}</span>
                    <span>•</span>
                    <span>{formatDate(selectedDiscussion.created_at)}</span>
                  </div>
                </div>
              </div>
              <p className="text-[#333333] whitespace-pre-wrap">{selectedDiscussion.content}</p>
            </div>

            {/* Comments */}
            <div className="space-y-4 mb-6">
              <h3 className="font-['Outfit'] font-bold">
                {selectedDiscussion.comments?.length || 0} Comments
              </h3>
              
              {selectedDiscussion.comments?.map(comment => (
                <div key={comment.comment_id} className="neo-card bg-[#F0E6FF]">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-white border-2 border-[#0A0A0A] rounded-full flex items-center justify-center font-bold">
                      {comment.author_name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{comment.author_name}</span>
                        <span className="text-sm text-[#555555]">{formatDate(comment.created_at)}</span>
                      </div>
                      <p className="text-[#333333]">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="neo-card">
              <div className="flex gap-3">
                <Textarea 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="neo-input flex-1"
                  data-testid="comment-input"
                />
                <Button 
                  onClick={handleAddComment}
                  disabled={submitting || !newComment.trim()}
                  className="neo-btn-primary self-end"
                  data-testid="submit-comment-btn"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* Discussion List */
          <div className="space-y-4" data-testid="discussions-list">
            {discussions.length === 0 ? (
              <div className="neo-card text-center py-12">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
                <h3 className="font-['Outfit'] text-lg font-bold mb-2">No discussions yet</h3>
                <p className="text-[#555555] mb-4">Be the first to start a discussion!</p>
                <Button onClick={() => setShowNewForm(true)} className="neo-btn-primary">
                  Start Discussion
                </Button>
              </div>
            ) : (
              discussions.map(discussion => (
                <div 
                  key={discussion.discussion_id}
                  className="neo-card-interactive"
                  onClick={() => handleViewDiscussion(discussion)}
                  data-testid={`discussion-${discussion.discussion_id}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-[#E6F0FF] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center font-bold">
                      {discussion.author_name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-['Outfit'] font-bold text-lg mb-1">{discussion.title}</h3>
                      <p className="text-[#555555] line-clamp-2 mb-2">{discussion.content}</p>
                      <div className="flex items-center gap-4 text-sm text-[#555555]">
                        <span>{discussion.author_name}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatDate(discussion.created_at)}
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {discussion.comments_count || 0} comments
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Discussions;
