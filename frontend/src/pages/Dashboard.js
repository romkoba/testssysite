import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Trophy, Zap, Flame, Target, Award, 
  ChevronRight, Play, Clock, Star, GraduationCap,
  TrendingUp, Users, LogOut, Menu, X
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchData();
    updateStreak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      const [enrolledRes, coursesRes] = await Promise.all([
        fetch(`${API}/courses/enrolled/me`, { credentials: 'include' }),
        fetch(`${API}/courses`, { credentials: 'include' })
      ]);

      if (enrolledRes.ok) {
        const enrolled = await enrolledRes.json();
        setEnrolledCourses(enrolled);
      }
      if (coursesRes.ok) {
        const courses = await coursesRes.json();
        setAllCourses(courses);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStreak = async () => {
    try {
      const res = await fetch(`${API}/users/update-streak`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        updateUser({ streak: data.streak, xp: data.xp, level: data.level, badges: data.badges });
      }
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getBadgeIcon = (badge) => {
    const badges = {
      newcomer: { icon: <Star className="w-4 h-4" />, color: 'bg-[#E6F0FF]', label: 'Newcomer' },
      week_warrior: { icon: <Flame className="w-4 h-4" />, color: 'bg-[#FFD60A]', label: '7 Day Streak' },
      month_master: { icon: <Trophy className="w-4 h-4" />, color: 'bg-[#FF3B30]', label: '30 Day Streak' },
      perfect_score: { icon: <Award className="w-4 h-4" />, color: 'bg-[#00C853]', label: 'Perfect Quiz' },
      first_certificate: { icon: <GraduationCap className="w-4 h-4" />, color: 'bg-[#7A00F4]', label: 'First Certificate' }
    };
    return badges[badge] || { icon: <Star className="w-4 h-4" />, color: 'bg-gray-200', label: badge };
  };

  const suggestedCourses = allCourses.filter(
    c => !enrolledCourses.some(e => e.course_id === c.course_id)
  ).slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FFFDF5] border-b-2 border-[#0A0A0A] px-6 py-4" data-testid="dashboard-nav">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-['Outfit'] font-black text-2xl hidden sm:inline">LearnZero</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/courses" className="font-semibold hover:text-[#FF3B30] transition-colors" data-testid="nav-courses">Courses</Link>
            <Link to="/learning-path" className="font-semibold hover:text-[#FF3B30] transition-colors" data-testid="nav-ai-path">AI Path</Link>
            <Link to="/leaderboard" className="font-semibold hover:text-[#FF3B30] transition-colors" data-testid="nav-leaderboard">Leaderboard</Link>
            {user?.role === 'instructor' && (
              <Link to="/instructor" className="font-semibold hover:text-[#FF3B30] transition-colors" data-testid="nav-instructor">Instructor</Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* XP Badge */}
            <div className="hidden sm:flex items-center gap-2 neo-badge">
              <Zap className="w-4 h-4 text-[#FFD60A]" />
              <span>{user?.xp || 0} XP</span>
            </div>

            {/* Profile */}
            <Link to="/profile" className="flex items-center gap-2" data-testid="profile-link">
              <img 
                src={user?.picture || 'https://via.placeholder.com/40'} 
                alt={user?.name}
                className="w-10 h-10 rounded-full border-2 border-[#0A0A0A] object-cover"
              />
            </Link>

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t-2 border-[#0A0A0A] pt-4">
            <div className="flex flex-col gap-4">
              <Link to="/courses" className="font-semibold" onClick={() => setMobileMenuOpen(false)}>Courses</Link>
              <Link to="/learning-path" className="font-semibold" onClick={() => setMobileMenuOpen(false)}>AI Path</Link>
              <Link to="/leaderboard" className="font-semibold" onClick={() => setMobileMenuOpen(false)}>Leaderboard</Link>
              {user?.role === 'instructor' && (
                <Link to="/instructor" className="font-semibold" onClick={() => setMobileMenuOpen(false)}>Instructor</Link>
              )}
              <button onClick={handleLogout} className="flex items-center gap-2 text-[#FF3B30] font-semibold">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8" data-testid="dashboard-main">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2" data-testid="welcome-heading">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-[#555555]">Ready to learn something new today?</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Level Card */}
          <div className="neo-card" data-testid="level-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Level</div>
                <div className="font-['Outfit'] text-2xl font-bold">{user?.level || 1}</div>
              </div>
            </div>
            <Progress value={(user?.xp % 100) || 0} className="h-2 neo-progress-container" />
            <div className="text-xs text-[#555555] mt-1">{user?.xp % 100}/100 XP to next level</div>
          </div>

          {/* Streak Card */}
          <div className="neo-card" data-testid="streak-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <Flame className="w-5 h-5 text-white fire-effect" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Streak</div>
                <div className="font-['Outfit'] text-2xl font-bold">{user?.streak || 0} days</div>
              </div>
            </div>
          </div>

          {/* XP Card */}
          <div className="neo-card" data-testid="xp-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FFD60A] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <Zap className="w-5 h-5 text-[#0A0A0A]" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Total XP</div>
                <div className="font-['Outfit'] text-2xl font-bold">{user?.xp || 0}</div>
              </div>
            </div>
          </div>

          {/* Courses Card */}
          <div className="neo-card" data-testid="courses-count-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#00C853] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Enrolled</div>
                <div className="font-['Outfit'] text-2xl font-bold">{enrolledCourses.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        {user?.badges && user.badges.length > 0 && (
          <div className="mb-8" data-testid="badges-section">
            <h2 className="font-['Outfit'] text-xl font-bold mb-4">Your Badges</h2>
            <div className="flex flex-wrap gap-3">
              {user.badges.map((badge, i) => {
                const b = getBadgeIcon(badge);
                return (
                  <div 
                    key={i}
                    className={`${b.color} border-2 border-[#0A0A0A] rounded-lg px-4 py-2 flex items-center gap-2 shadow-[2px_2px_0px_0px_#0A0A0A]`}
                    data-testid={`badge-${badge}`}
                  >
                    {b.icon}
                    <span className="font-semibold text-sm">{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Continue Learning */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-['Outfit'] text-xl font-bold">Continue Learning</h2>
              <Link to="/courses" className="text-[#7A00F4] font-semibold hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="neo-card text-center py-12" data-testid="no-courses">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
                <h3 className="font-['Outfit'] text-lg font-bold mb-2">No courses yet</h3>
                <p className="text-[#555555] mb-4">Start your learning journey today!</p>
                <Button onClick={() => navigate('/courses')} className="neo-btn-primary">
                  Browse Courses
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {enrolledCourses.map((course) => (
                  <div 
                    key={course.course_id} 
                    className="neo-card-interactive flex flex-col sm:flex-row gap-4"
                    onClick={() => navigate(`/learn/${course.course_id}`)}
                    data-testid={`enrolled-course-${course.course_id}`}
                  >
                    <img 
                      src={course.thumbnail || 'https://via.placeholder.com/150'}
                      alt={course.title}
                      className="w-full sm:w-32 h-24 object-cover rounded-lg border-2 border-[#0A0A0A]"
                    />
                    <div className="flex-1">
                      <h3 className="font-['Outfit'] font-bold text-lg mb-1">{course.title}</h3>
                      <p className="text-sm text-[#555555] mb-3">{course.category} • {course.difficulty}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <Progress value={course.progress_percent || 0} className="h-3 neo-progress-container" />
                        </div>
                        <span className="text-sm font-semibold">{Math.round(course.progress_percent || 0)}%</span>
                      </div>
                    </div>
                    <Button className="neo-btn-primary self-center">
                      <Play className="w-4 h-4 mr-2" /> Continue
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Learning Path CTA */}
            <div className="neo-card bg-[#F0E6FF]" data-testid="ai-path-cta">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-['Outfit'] font-bold">AI Learning Path</h3>
                  <p className="text-sm text-[#555555]">Personalized for you</p>
                </div>
              </div>
              <p className="text-sm text-[#333333] mb-4">
                Get a custom learning path generated by AI based on your goals and current skill level.
              </p>
              <Button onClick={() => navigate('/learning-path')} className="w-full neo-btn-secondary">
                Generate My Path
              </Button>
            </div>

            {/* Suggested Courses */}
            {suggestedCourses.length > 0 && (
              <div data-testid="suggested-courses">
                <h3 className="font-['Outfit'] font-bold text-lg mb-4">Recommended For You</h3>
                <div className="space-y-3">
                  {suggestedCourses.map((course) => (
                    <div 
                      key={course.course_id}
                      className="neo-card-interactive p-4"
                      onClick={() => navigate(`/course/${course.course_id}`)}
                    >
                      <h4 className="font-semibold mb-1">{course.title}</h4>
                      <div className="flex items-center gap-2 text-sm text-[#555555]">
                        <Star className="w-4 h-4 fill-[#FFD60A] text-[#FFD60A]" />
                        <span>{course.rating}</span>
                        <span>•</span>
                        <Users className="w-4 h-4" />
                        <span>{course.enrolled_count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Become Instructor */}
            {user?.role !== 'instructor' && (
              <div className="neo-card border-dashed" data-testid="become-instructor">
                <h3 className="font-['Outfit'] font-bold mb-2">Become an Instructor</h3>
                <p className="text-sm text-[#555555] mb-4">Share your knowledge and create courses for learners worldwide.</p>
                <Button 
                  onClick={async () => {
                    try {
                      const res = await fetch(`${API}/auth/become-instructor`, {
                        method: 'POST',
                        credentials: 'include'
                      });
                      if (res.ok) {
                        updateUser({ role: 'instructor' });
                        toast.success('You are now an instructor!');
                      }
                    } catch (e) {
                      toast.error('Failed to become instructor');
                    }
                  }}
                  className="w-full neo-btn-outline"
                >
                  Apply Now
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
