import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Star, Users, Clock, Play, CheckCircle, 
  ArrowLeft, MessageCircle, Award, ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CourseDetail = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchCourse();
    checkEnrollment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const res = await fetch(`${API}/courses/${courseId}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCourse(data);
      } else {
        toast.error('Course not found');
        navigate('/courses');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const res = await fetch(`${API}/courses/enrolled/me`, { credentials: 'include' });
      if (res.ok) {
        const enrolled = await res.json();
        setIsEnrolled(enrolled.some(c => c.course_id === courseId));
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const res = await fetch(`${API}/courses/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ course_id: courseId })
      });
      if (res.ok) {
        setIsEnrolled(true);
        toast.success('Successfully enrolled!');
      } else {
        toast.error('Failed to enroll');
      }
    } catch (error) {
      toast.error('Error enrolling');
    } finally {
      setEnrolling(false);
    }
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'beginner': return 'bg-[#00C853] text-white';
      case 'intermediate': return 'bg-[#FFD60A] text-[#0A0A0A]';
      case 'advanced': return 'bg-[#FF3B30] text-white';
      default: return 'bg-gray-200';
    }
  };

  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <Play className="w-5 h-5" />;
      case 'quiz': return <CheckCircle className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) return null;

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
          <Button onClick={() => navigate('/courses')} className="neo-btn-outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> All Courses
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8" data-testid="course-detail-page">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="neo-card p-0 overflow-hidden mb-8" data-testid="course-header">
              <img 
                src={course.thumbnail || 'https://via.placeholder.com/800x400'}
                alt={course.title}
                className="w-full h-64 object-cover border-b-2 border-[#0A0A0A]"
              />
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 text-sm font-bold rounded border-2 border-[#0A0A0A] ${getDifficultyColor(course.difficulty)}`}>
                    {course.difficulty}
                  </span>
                  <span className="text-[#555555]">{course.category}</span>
                </div>
                <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold tracking-tight mb-4" data-testid="course-title">
                  {course.title}
                </h1>
                <p className="text-[#333333] mb-6">{course.description}</p>

                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-[#FFD60A] text-[#FFD60A]" />
                    <span className="font-bold">{course.rating}</span>
                    <span className="text-[#555555]">rating</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#555555]">
                    <Users className="w-5 h-5" />
                    <span>{course.enrolled_count} enrolled</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#555555]">
                    <Clock className="w-5 h-5" />
                    <span>{course.lessons?.length || 0} lessons</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Curriculum */}
            <div className="neo-card" data-testid="curriculum-section">
              <h2 className="font-['Outfit'] text-xl font-bold mb-6">Course Curriculum</h2>
              
              {course.lessons && course.lessons.length > 0 ? (
                <div className="space-y-3">
                  {course.lessons.map((lesson, i) => (
                    <div 
                      key={lesson.id || i}
                      className="flex items-center gap-4 p-4 bg-[#F0E6FF] border-2 border-[#0A0A0A] rounded-lg"
                      data-testid={`lesson-${i}`}
                    >
                      <div className="w-10 h-10 bg-white border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                        {getLessonIcon(lesson.type)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{lesson.title}</h4>
                        <p className="text-sm text-[#555555]">
                          {lesson.type === 'quiz' ? 'Quiz' : lesson.duration || 'Lesson'}
                        </p>
                      </div>
                      {isEnrolled && (
                        <ChevronRight className="w-5 h-5 text-[#555555]" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#555555]">No lessons available yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Enroll Card */}
            <div className="neo-card sticky top-24" data-testid="enroll-card">
              <div className="text-center mb-6">
                <div className="font-['Outfit'] text-3xl font-black mb-2">Free</div>
                <p className="text-[#555555]">Full lifetime access</p>
              </div>

              {isEnrolled ? (
                <Button 
                  onClick={() => navigate(`/learn/${courseId}`)}
                  className="w-full neo-btn-primary text-lg mb-4"
                  data-testid="continue-btn"
                >
                  <Play className="w-5 h-5 mr-2" /> Continue Learning
                </Button>
              ) : (
                <Button 
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full neo-btn-primary text-lg mb-4"
                  data-testid="enroll-btn"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll Now'}
                </Button>
              )}

              <div className="space-y-3 pt-4 border-t-2 border-[#E5E5E5]">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00C853]" />
                  <span className="text-sm">Self-paced learning</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00C853]" />
                  <span className="text-sm">Certificate on completion</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00C853]" />
                  <span className="text-sm">Community access</span>
                </div>
              </div>
            </div>

            {/* Instructor Card */}
            <div className="neo-card" data-testid="instructor-card">
              <h3 className="font-['Outfit'] font-bold mb-4">Instructor</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-full flex items-center justify-center text-white font-bold">
                  {course.instructor_name?.charAt(0) || 'L'}
                </div>
                <div>
                  <div className="font-semibold">{course.instructor_name}</div>
                  <div className="text-sm text-[#555555]">Course Creator</div>
                </div>
              </div>
            </div>

            {/* Discussion Link */}
            <Button 
              onClick={() => navigate(`/discussions/${courseId}`)}
              className="w-full neo-btn-outline"
              data-testid="discussions-btn"
            >
              <MessageCircle className="w-5 h-5 mr-2" /> Course Discussions
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseDetail;
