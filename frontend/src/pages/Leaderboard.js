import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Trophy, Medal, Crown, Zap, ArrowLeft,
  Star, Flame, Award
} from 'lucide-react';
import { Button } from '../components/ui/button';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Leaderboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API}/users/leaderboard`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setLeaders(data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-[#FFD60A]" />;
      case 2: return <Medal className="w-6 h-6 text-[#C0C0C0]" />;
      case 3: return <Medal className="w-6 h-6 text-[#CD7F32]" />;
      default: return <span className="font-bold">{rank}</span>;
    }
  };

  const getRankBg = (rank) => {
    switch (rank) {
      case 1: return 'bg-[#FFD60A]';
      case 2: return 'bg-[#E5E5E5]';
      case 3: return 'bg-[#E8C4A0]';
      default: return 'bg-white';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading leaderboard...</p>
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

      <main className="max-w-3xl mx-auto px-6 py-8" data-testid="leaderboard-page">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#FFD60A] border-2 border-[#0A0A0A] rounded-full mb-4 shadow-[4px_4px_0px_0px_#0A0A0A]">
            <Trophy className="w-10 h-10 text-[#0A0A0A]" />
          </div>
          <h1 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2" data-testid="page-title">
            Leaderboard
          </h1>
          <p className="text-[#555555]">Top learners ranked by XP</p>
        </div>

        {/* Top 3 Podium */}
        {leaders.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-8" data-testid="podium">
            {/* 2nd Place */}
            <div className="pt-8">
              <div className="neo-card text-center bg-[#E5E5E5]">
                <div className="w-16 h-16 mx-auto -mt-12 bg-white border-2 border-[#0A0A0A] rounded-full overflow-hidden mb-3">
                  {leaders[1].picture ? (
                    <img src={leaders[1].picture} alt={leaders[1].name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-2xl bg-[#7A00F4] text-white">
                      {leaders[1].name?.charAt(0)}
                    </div>
                  )}
                </div>
                <Medal className="w-6 h-6 mx-auto mb-2 text-[#C0C0C0]" />
                <h3 className="font-bold truncate px-2">{leaders[1].name}</h3>
                <div className="flex items-center justify-center gap-1 text-sm">
                  <Zap className="w-4 h-4 text-[#FFD60A]" />
                  <span className="font-bold">{leaders[1].xp} XP</span>
                </div>
              </div>
            </div>

            {/* 1st Place */}
            <div>
              <div className="neo-card text-center bg-[#FFD60A]">
                <div className="w-20 h-20 mx-auto -mt-14 bg-white border-2 border-[#0A0A0A] rounded-full overflow-hidden mb-3 shadow-[4px_4px_0px_0px_#0A0A0A]">
                  {leaders[0].picture ? (
                    <img src={leaders[0].picture} alt={leaders[0].name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-3xl bg-[#FF3B30] text-white">
                      {leaders[0].name?.charAt(0)}
                    </div>
                  )}
                </div>
                <Crown className="w-8 h-8 mx-auto mb-2 text-[#0A0A0A]" />
                <h3 className="font-bold truncate px-2">{leaders[0].name}</h3>
                <div className="flex items-center justify-center gap-1 text-sm">
                  <Zap className="w-4 h-4" />
                  <span className="font-bold">{leaders[0].xp} XP</span>
                </div>
                <div className="text-xs mt-1">Level {leaders[0].level}</div>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="pt-12">
              <div className="neo-card text-center bg-[#E8C4A0]">
                <div className="w-14 h-14 mx-auto -mt-10 bg-white border-2 border-[#0A0A0A] rounded-full overflow-hidden mb-3">
                  {leaders[2].picture ? (
                    <img src={leaders[2].picture} alt={leaders[2].name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-xl bg-[#00C853] text-white">
                      {leaders[2].name?.charAt(0)}
                    </div>
                  )}
                </div>
                <Medal className="w-5 h-5 mx-auto mb-2 text-[#CD7F32]" />
                <h3 className="font-bold text-sm truncate px-2">{leaders[2].name}</h3>
                <div className="flex items-center justify-center gap-1 text-xs">
                  <Zap className="w-3 h-3 text-[#FFD60A]" />
                  <span className="font-bold">{leaders[2].xp} XP</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Rankings */}
        <div className="neo-card" data-testid="rankings-list">
          <h2 className="font-['Outfit'] font-bold text-lg mb-4">All Rankings</h2>
          <div className="space-y-3">
            {leaders.map((leader, index) => {
              const rank = index + 1;
              const isCurrentUser = user?.user_id === leader.user_id;
              
              return (
                <div 
                  key={leader.user_id}
                  className={`flex items-center gap-4 p-4 rounded-lg border-2 border-[#0A0A0A] transition-all ${
                    isCurrentUser ? 'bg-[#F0E6FF] shadow-[4px_4px_0px_0px_#0A0A0A]' : getRankBg(rank)
                  }`}
                  data-testid={`rank-${rank}`}
                >
                  {/* Rank */}
                  <div className="w-10 h-10 flex items-center justify-center">
                    {getRankIcon(rank)}
                  </div>

                  {/* Avatar */}
                  <div className="w-12 h-12 bg-white border-2 border-[#0A0A0A] rounded-full overflow-hidden">
                    {leader.picture ? (
                      <img src={leader.picture} alt={leader.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold bg-[#7A00F4] text-white">
                        {leader.name?.charAt(0)}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{leader.name}</h3>
                      {isCurrentUser && (
                        <span className="text-xs bg-[#7A00F4] text-white px-2 py-0.5 rounded-full">You</span>
                      )}
                    </div>
                    <div className="text-sm text-[#555555]">Level {leader.level}</div>
                  </div>

                  {/* Badges */}
                  {leader.badges && leader.badges.length > 0 && (
                    <div className="hidden sm:flex gap-1">
                      {leader.badges.slice(0, 3).map((badge, i) => (
                        <div 
                          key={i}
                          className="w-6 h-6 bg-[#F0E6FF] border border-[#0A0A0A] rounded-full flex items-center justify-center"
                          title={badge}
                        >
                          {badge === 'newcomer' && <Star className="w-3 h-3 text-[#7A00F4]" />}
                          {badge === 'week_warrior' && <Flame className="w-3 h-3 text-[#FF3B30]" />}
                          {badge === 'perfect_score' && <Award className="w-3 h-3 text-[#00C853]" />}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* XP */}
                  <div className="text-right">
                    <div className="flex items-center gap-1 font-bold">
                      <Zap className="w-4 h-4 text-[#FFD60A]" />
                      {leader.xp}
                    </div>
                    <div className="text-xs text-[#555555]">XP</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {leaders.length === 0 && (
          <div className="neo-card text-center py-12">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
            <h3 className="font-['Outfit'] text-lg font-bold mb-2">No learners yet</h3>
            <p className="text-[#555555]">Be the first to climb the leaderboard!</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Leaderboard;
