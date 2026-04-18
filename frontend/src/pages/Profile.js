import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, User, Mail, Award, Zap, Flame, 
  Trophy, Star, ArrowLeft, LogOut, GraduationCap,
  Calendar, Target
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [learningPaths, setLearningPaths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [certsRes, pathsRes] = await Promise.all([
        fetch(`${API}/certificates/me`, { credentials: 'include' }),
        fetch(`${API}/ai/learning-paths`, { credentials: 'include' })
      ]);

      if (certsRes.ok) {
        const data = await certsRes.json();
        setCertificates(data);
      }
      if (pathsRes.ok) {
        const data = await pathsRes.json();
        setLearningPaths(data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getBadgeInfo = (badge) => {
    const badges = {
      newcomer: { icon: <Star className="w-5 h-5" />, label: 'Newcomer', color: 'bg-[#E6F0FF]', desc: 'Joined LearnZero' },
      week_warrior: { icon: <Flame className="w-5 h-5" />, label: '7 Day Streak', color: 'bg-[#FFD60A]', desc: 'Learned 7 days in a row' },
      month_master: { icon: <Trophy className="w-5 h-5" />, label: '30 Day Streak', color: 'bg-[#FF3B30] text-white', desc: 'Learned 30 days in a row' },
      perfect_score: { icon: <Award className="w-5 h-5" />, label: 'Perfect Score', color: 'bg-[#00C853] text-white', desc: 'Scored 100% on a quiz' },
      first_certificate: { icon: <GraduationCap className="w-5 h-5" />, label: 'First Certificate', color: 'bg-[#7A00F4] text-white', desc: 'Completed your first course' }
    };
    return badges[badge] || { icon: <Star className="w-5 h-5" />, label: badge, color: 'bg-gray-200', desc: '' };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading profile...</p>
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
          <Button onClick={() => navigate('/dashboard')} className="neo-btn-outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Dashboard
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8" data-testid="profile-page">
        {/* Profile Header */}
        <div className="neo-card mb-8" data-testid="profile-header">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-full overflow-hidden shadow-[4px_4px_0px_0px_#0A0A0A]">
              {user?.picture ? (
                <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white font-bold text-3xl">
                  {user?.name?.charAt(0)}
                </div>
              )}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                {user?.name}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-[#555555] mb-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="capitalize">{user?.role}</span>
                </div>
              </div>
              
              {/* Stats */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-[#FFD60A] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-['Outfit'] font-bold text-xl">{user?.xp || 0}</div>
                    <div className="text-xs text-[#555555]">Total XP</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                    <Flame className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-['Outfit'] font-bold text-xl">{user?.streak || 0}</div>
                    <div className="text-xs text-[#555555]">Day Streak</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-['Outfit'] font-bold text-xl">{user?.level || 1}</div>
                    <div className="text-xs text-[#555555]">Level</div>
                  </div>
                </div>
              </div>
            </div>

            <Button onClick={handleLogout} className="neo-btn-outline text-[#FF3B30]" data-testid="logout-btn">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>

        {/* Badges Section */}
        <div className="neo-card mb-8" data-testid="badges-section">
          <h2 className="font-['Outfit'] font-bold text-xl mb-4">Your Badges</h2>
          
          {user?.badges && user.badges.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {user.badges.map((badge, i) => {
                const b = getBadgeInfo(badge);
                return (
                  <div 
                    key={i}
                    className={`${b.color} border-2 border-[#0A0A0A] rounded-lg p-4 text-center shadow-[2px_2px_0px_0px_#0A0A0A]`}
                    data-testid={`badge-${badge}`}
                  >
                    <div className="w-12 h-12 mx-auto mb-2 bg-white border-2 border-[#0A0A0A] rounded-full flex items-center justify-center">
                      {b.icon}
                    </div>
                    <div className="font-bold text-sm">{b.label}</div>
                    <div className="text-xs opacity-80 mt-1">{b.desc}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[#555555] text-center py-8">No badges earned yet. Keep learning!</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Certificates */}
          <div className="neo-card" data-testid="certificates-section">
            <h2 className="font-['Outfit'] font-bold text-xl mb-4">Certificates</h2>
            
            {certificates.length > 0 ? (
              <div className="space-y-3">
                {certificates.map(cert => (
                  <div 
                    key={cert.certificate_id}
                    className="p-4 bg-[#F0E6FF] border-2 border-[#0A0A0A] rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#00C853] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold">{cert.course_title}</div>
                        <div className="text-xs text-[#555555]">
                          Issued {formatDate(cert.issued_at)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#555555] text-center py-8">Complete a course to earn your first certificate!</p>
            )}
          </div>

          {/* Learning Paths */}
          <div className="neo-card" data-testid="learning-paths-section">
            <h2 className="font-['Outfit'] font-bold text-xl mb-4">Learning Paths</h2>
            
            {learningPaths.length > 0 ? (
              <div className="space-y-3">
                {learningPaths.map(path => (
                  <div 
                    key={path.path_id}
                    className="p-4 bg-[#E6F0FF] border-2 border-[#0A0A0A] rounded-lg cursor-pointer hover:bg-[#d1e3ff] transition-colors"
                    onClick={() => navigate('/learning-path')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold">{path.topic}</div>
                        <div className="text-xs text-[#555555]">
                          Created {formatDate(path.created_at)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-[#555555] mb-4">No learning paths yet</p>
                <Button onClick={() => navigate('/learning-path')} className="neo-btn-secondary">
                  Generate One
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Account Info */}
        <div className="neo-card mt-8" data-testid="account-info">
          <h2 className="font-['Outfit'] font-bold text-xl mb-4">Account Info</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-3 p-3 bg-[#F0E6FF] border-2 border-[#0A0A0A] rounded-lg">
              <Calendar className="w-5 h-5 text-[#7A00F4]" />
              <div>
                <div className="text-[#555555]">Member since</div>
                <div className="font-semibold">{user?.created_at ? formatDate(user.created_at) : 'N/A'}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#E6F0FF] border-2 border-[#0A0A0A] rounded-lg">
              <BookOpen className="w-5 h-5 text-[#7A00F4]" />
              <div>
                <div className="text-[#555555]">Courses enrolled</div>
                <div className="font-semibold">{user?.enrolled_courses?.length || 0}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
