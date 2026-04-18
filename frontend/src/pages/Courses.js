import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Search, Filter, Star, Users, Clock, 
  ChevronDown, Grid, List, ArrowLeft
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Courses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API}/courses`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(courses.map(c => c.category))];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced'];

  const filteredCourses = courses.filter(course => {
    const matchSearch = course.title.toLowerCase().includes(search.toLowerCase()) ||
                       course.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || course.category === category;
    const matchDifficulty = difficulty === 'all' || course.difficulty === difficulty;
    return matchSearch && matchCategory && matchDifficulty;
  });

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'beginner': return 'bg-[#00C853] text-white';
      case 'intermediate': return 'bg-[#FFD60A] text-[#0A0A0A]';
      case 'advanced': return 'bg-[#FF3B30] text-white';
      default: return 'bg-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading courses...</p>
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

      <main className="max-w-7xl mx-auto px-6 py-8" data-testid="courses-page">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-2" data-testid="courses-heading">
            Explore Courses
          </h1>
          <p className="text-[#555555]">Discover courses across various topics and start learning today</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8" data-testid="filters-section">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#555555]" />
            <Input 
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="neo-input pl-12"
              data-testid="search-input"
            />
          </div>

          {/* Category Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="neo-btn-outline" data-testid="category-filter">
                <Filter className="w-4 h-4 mr-2" />
                {category === 'all' ? 'Category' : category}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="neo-card p-2">
              {categories.map(cat => (
                <DropdownMenuItem 
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className="cursor-pointer hover:bg-[#E6F0FF] rounded px-3 py-2"
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Difficulty Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="neo-btn-outline" data-testid="difficulty-filter">
                {difficulty === 'all' ? 'Difficulty' : difficulty}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="neo-card p-2">
              {difficulties.map(diff => (
                <DropdownMenuItem 
                  key={diff}
                  onClick={() => setDifficulty(diff)}
                  className="cursor-pointer hover:bg-[#E6F0FF] rounded px-3 py-2"
                >
                  {diff === 'all' ? 'All Levels' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* View Toggle */}
          <div className="flex border-2 border-[#0A0A0A] rounded-lg overflow-hidden">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-3 ${viewMode === 'grid' ? 'bg-[#0A0A0A] text-white' : 'bg-white'}`}
              data-testid="grid-view-btn"
            >
              <Grid className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-3 ${viewMode === 'list' ? 'bg-[#0A0A0A] text-white' : 'bg-white'}`}
              data-testid="list-view-btn"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-[#555555] mb-6">{filteredCourses.length} courses found</p>

        {/* Course Grid/List */}
        {filteredCourses.length === 0 ? (
          <div className="neo-card text-center py-12" data-testid="no-results">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
            <h3 className="font-['Outfit'] text-lg font-bold mb-2">No courses found</h3>
            <p className="text-[#555555]">Try adjusting your filters or search term</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="courses-grid">
            {filteredCourses.map(course => (
              <div 
                key={course.course_id}
                className="neo-card-interactive p-0 overflow-hidden"
                onClick={() => navigate(`/course/${course.course_id}`)}
                data-testid={`course-card-${course.course_id}`}
              >
                <img 
                  src={course.thumbnail || 'https://via.placeholder.com/400x200'}
                  alt={course.title}
                  className="w-full h-40 object-cover border-b-2 border-[#0A0A0A]"
                />
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2 py-1 text-xs font-bold rounded border-2 border-[#0A0A0A] ${getDifficultyColor(course.difficulty)}`}>
                      {course.difficulty}
                    </span>
                    <span className="text-xs text-[#555555]">{course.category}</span>
                  </div>
                  <h3 className="font-['Outfit'] font-bold text-lg mb-2">{course.title}</h3>
                  <p className="text-sm text-[#555555] line-clamp-2 mb-4">{course.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-[#FFD60A] text-[#FFD60A]" />
                      <span className="font-semibold">{course.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#555555]">
                      <Users className="w-4 h-4" />
                      <span>{course.enrolled_count} enrolled</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4" data-testid="courses-list">
            {filteredCourses.map(course => (
              <div 
                key={course.course_id}
                className="neo-card-interactive flex flex-col md:flex-row gap-6"
                onClick={() => navigate(`/course/${course.course_id}`)}
                data-testid={`course-list-${course.course_id}`}
              >
                <img 
                  src={course.thumbnail || 'https://via.placeholder.com/200'}
                  alt={course.title}
                  className="w-full md:w-48 h-32 object-cover rounded-lg border-2 border-[#0A0A0A]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded border-2 border-[#0A0A0A] ${getDifficultyColor(course.difficulty)}`}>
                      {course.difficulty}
                    </span>
                    <span className="text-sm text-[#555555]">{course.category}</span>
                  </div>
                  <h3 className="font-['Outfit'] font-bold text-xl mb-2">{course.title}</h3>
                  <p className="text-[#555555] mb-3">{course.description}</p>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-[#FFD60A] text-[#FFD60A]" />
                      <span className="font-semibold">{course.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#555555]">
                      <Users className="w-4 h-4" />
                      <span>{course.enrolled_count} enrolled</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#555555]">
                      <Clock className="w-4 h-4" />
                      <span>{course.lessons?.length || 0} lessons</span>
                    </div>
                  </div>
                </div>
                <Button className="neo-btn-primary self-center">
                  View Course
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Courses;
