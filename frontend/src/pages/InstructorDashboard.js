import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Plus, Edit, Users, BarChart2, 
  ArrowLeft, Trash2, ChevronRight, Eye
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const InstructorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'beginner',
    thumbnail: '',
    lessons: []
  });
  const [newLesson, setNewLesson] = useState({
    title: '',
    type: 'text',
    duration: '',
    content: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role !== 'instructor') {
      navigate('/dashboard');
      return;
    }
    fetchCourses();
  }, [user, navigate]);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API}/courses/instructor/me`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLesson = () => {
    if (!newLesson.title.trim()) {
      toast.error('Please enter a lesson title');
      return;
    }
    
    const lesson = {
      id: `lesson_${Date.now()}`,
      ...newLesson
    };
    
    setNewCourse(prev => ({
      ...prev,
      lessons: [...prev.lessons, lesson]
    }));
    
    setNewLesson({
      title: '',
      type: 'text',
      duration: '',
      content: ''
    });
    toast.success('Lesson added');
  };

  const handleRemoveLesson = (index) => {
    setNewCourse(prev => ({
      ...prev,
      lessons: prev.lessons.filter((_, i) => i !== index)
    }));
  };

  const handleCreateCourse = async () => {
    if (!newCourse.title.trim() || !newCourse.description.trim() || !newCourse.category.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newCourse)
      });

      if (res.ok) {
        const data = await res.json();
        setCourses([data, ...courses]);
        setNewCourse({
          title: '',
          description: '',
          category: '',
          difficulty: 'beginner',
          thumbnail: '',
          lessons: []
        });
        setShowCreateForm(false);
        toast.success('Course created successfully!');
      } else {
        toast.error('Failed to create course');
      }
    } catch (error) {
      toast.error('Error creating course');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    'Programming', 'Web Development', 'Data Science', 
    'Design', 'Business', 'Marketing', 'Personal Development'
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading...</p>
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

      <main className="max-w-6xl mx-auto px-6 py-8" data-testid="instructor-dashboard">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold tracking-tight mb-2" data-testid="page-title">
              Instructor Dashboard
            </h1>
            <p className="text-[#555555]">Create and manage your courses</p>
          </div>
          <Button 
            onClick={() => setShowCreateForm(true)}
            className="neo-btn-primary"
            data-testid="create-course-btn"
          >
            <Plus className="w-5 h-5 mr-2" /> Create Course
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="neo-card" data-testid="total-courses-stat">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Courses</div>
                <div className="font-['Outfit'] text-2xl font-bold">{courses.length}</div>
              </div>
            </div>
          </div>
          <div className="neo-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#00C853] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Students</div>
                <div className="font-['Outfit'] text-2xl font-bold">
                  {courses.reduce((acc, c) => acc + (c.enrolled_count || 0), 0)}
                </div>
              </div>
            </div>
          </div>
          <div className="neo-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FFD60A] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Lessons</div>
                <div className="font-['Outfit'] text-2xl font-bold">
                  {courses.reduce((acc, c) => acc + (c.lessons?.length || 0), 0)}
                </div>
              </div>
            </div>
          </div>
          <div className="neo-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-[#555555]">Avg Rating</div>
                <div className="font-['Outfit'] text-2xl font-bold">
                  {courses.length > 0 
                    ? (courses.reduce((acc, c) => acc + (c.rating || 0), 0) / courses.length).toFixed(1)
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Create Course Form */}
        {showCreateForm && (
          <div className="neo-card mb-8 bg-[#E6F0FF]" data-testid="create-course-form">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-['Outfit'] font-bold text-xl">Create New Course</h2>
              <Button onClick={() => setShowCreateForm(false)} className="neo-btn-outline">
                Cancel
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold mb-2">Course Title *</label>
                  <Input 
                    value={newCourse.title}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Python for Beginners"
                    className="neo-input"
                    data-testid="course-title-input"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">Description *</label>
                  <Textarea 
                    value={newCourse.description}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="What will students learn?"
                    className="neo-input min-h-[100px]"
                    data-testid="course-description-input"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">Category *</label>
                  <Select 
                    value={newCourse.category} 
                    onValueChange={(v) => setNewCourse(prev => ({ ...prev, category: v }))}
                  >
                    <SelectTrigger className="neo-input" data-testid="course-category-select">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="neo-card">
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block font-semibold mb-2">Difficulty</label>
                  <Select 
                    value={newCourse.difficulty} 
                    onValueChange={(v) => setNewCourse(prev => ({ ...prev, difficulty: v }))}
                  >
                    <SelectTrigger className="neo-input">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="neo-card">
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block font-semibold mb-2">Thumbnail URL</label>
                  <Input 
                    value={newCourse.thumbnail}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, thumbnail: e.target.value }))}
                    placeholder="https://..."
                    className="neo-input"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="font-semibold">Lessons ({newCourse.lessons.length})</label>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="neo-btn-secondary" data-testid="add-lesson-btn">
                        <Plus className="w-4 h-4 mr-2" /> Add Lesson
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="neo-card max-w-md">
                      <DialogHeader>
                        <DialogTitle className="font-['Outfit'] font-bold">Add Lesson</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <Input 
                          value={newLesson.title}
                          onChange={(e) => setNewLesson(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Lesson title"
                          className="neo-input"
                        />
                        <Select 
                          value={newLesson.type} 
                          onValueChange={(v) => setNewLesson(prev => ({ ...prev, type: v }))}
                        >
                          <SelectTrigger className="neo-input">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="neo-card">
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="quiz">Quiz</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input 
                          value={newLesson.duration}
                          onChange={(e) => setNewLesson(prev => ({ ...prev, duration: e.target.value }))}
                          placeholder="Duration (e.g., 15 min)"
                          className="neo-input"
                        />
                        <Textarea 
                          value={newLesson.content}
                          onChange={(e) => setNewLesson(prev => ({ ...prev, content: e.target.value }))}
                          placeholder="Lesson content..."
                          className="neo-input min-h-[100px]"
                        />
                        <Button onClick={handleAddLesson} className="w-full neo-btn-primary">
                          Add Lesson
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {newCourse.lessons.map((lesson, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-white border-2 border-[#0A0A0A] rounded-lg">
                      <div className="w-8 h-8 bg-[#F0E6FF] border-2 border-[#0A0A0A] rounded flex items-center justify-center font-bold text-sm">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate">{lesson.title}</div>
                        <div className="text-xs text-[#555555]">{lesson.type} • {lesson.duration}</div>
                      </div>
                      <button 
                        onClick={() => handleRemoveLesson(i)}
                        className="text-[#FF3B30] hover:bg-red-50 p-1 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {newCourse.lessons.length === 0 && (
                    <p className="text-[#555555] text-center py-8">No lessons added yet</p>
                  )}
                </div>
              </div>
            </div>

            <Button 
              onClick={handleCreateCourse}
              disabled={submitting}
              className="w-full neo-btn-primary mt-6"
              data-testid="submit-course-btn"
            >
              {submitting ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        )}

        {/* Course List */}
        <div data-testid="courses-list">
          <h2 className="font-['Outfit'] font-bold text-xl mb-4">Your Courses</h2>
          
          {courses.length === 0 ? (
            <div className="neo-card text-center py-12">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
              <h3 className="font-['Outfit'] text-lg font-bold mb-2">No courses yet</h3>
              <p className="text-[#555555] mb-4">Create your first course to start teaching!</p>
              <Button onClick={() => setShowCreateForm(true)} className="neo-btn-primary">
                Create Course
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {courses.map(course => (
                <div 
                  key={course.course_id}
                  className="neo-card-interactive flex flex-col md:flex-row gap-4"
                  onClick={() => navigate(`/course/${course.course_id}`)}
                  data-testid={`instructor-course-${course.course_id}`}
                >
                  <img 
                    src={course.thumbnail || 'https://via.placeholder.com/150'}
                    alt={course.title}
                    className="w-full md:w-40 h-28 object-cover rounded-lg border-2 border-[#0A0A0A]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded border border-[#0A0A0A] ${
                        course.difficulty === 'beginner' ? 'bg-[#00C853] text-white' :
                        course.difficulty === 'intermediate' ? 'bg-[#FFD60A]' : 'bg-[#FF3B30] text-white'
                      }`}>
                        {course.difficulty}
                      </span>
                      <span className="text-sm text-[#555555]">{course.category}</span>
                    </div>
                    <h3 className="font-['Outfit'] font-bold text-lg mb-2">{course.title}</h3>
                    <div className="flex items-center gap-6 text-sm text-[#555555]">
                      <span>{course.lessons?.length || 0} lessons</span>
                      <span>{course.enrolled_count} enrolled</span>
                      <span>Rating: {course.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <ChevronRight className="w-6 h-6 text-[#555555]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default InstructorDashboard;
