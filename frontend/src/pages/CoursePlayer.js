import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Play, CheckCircle, ChevronLeft, ChevronRight,
  Award, Zap, FileText, HelpCircle, ArrowLeft
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CoursePlayer = () => {
  const { courseId } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchData = async () => {
    try {
      const [courseRes, progressRes] = await Promise.all([
        fetch(`${API}/courses/${courseId}`, { credentials: 'include' }),
        fetch(`${API}/progress/${courseId}`, { credentials: 'include' })
      ]);

      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourse(courseData);
      } else {
        navigate('/courses');
        return;
      }

      if (progressRes.ok) {
        const progressData = await progressRes.json();
        setProgress(progressData);
      }
    } catch (error) {
      console.error('Error:', error);
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const currentLesson = course?.lessons?.[currentLessonIndex];
  const completedLessons = progress?.completed_lessons || [];
  const isCurrentCompleted = completedLessons.includes(currentLesson?.id);
  const totalLessons = course?.lessons?.length || 0;
  const progressPercent = totalLessons > 0 ? (completedLessons.length / totalLessons) * 100 : 0;

  const handleCompleteLesson = async () => {
    if (!currentLesson || isCurrentCompleted) return;

    try {
      const res = await fetch(`${API}/progress/lesson`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          course_id: courseId,
          lesson_id: currentLesson.id,
          completed: true
        })
      });

      if (res.ok) {
        const data = await res.json();
        setProgress(prev => ({
          ...prev,
          completed_lessons: data.completed_lessons
        }));
        
        if (data.xp_earned > 0) {
          toast.success(`+${data.xp_earned} XP earned!`);
          updateUser({ xp: (user?.xp || 0) + data.xp_earned });
        }

        // Check if course is complete
        if (data.completed_lessons.length === totalLessons) {
          toast.success('Congratulations! Course completed! 🎉');
        }
      }
    } catch (error) {
      toast.error('Error marking lesson complete');
    }
  };

  const handleQuizSubmit = async () => {
    if (!currentLesson || currentLesson.type !== 'quiz') return;

    const answers = currentLesson.questions.map((_, i) => ({
      selected: quizAnswers[i] ?? -1
    }));

    try {
      const res = await fetch(`${API}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          course_id: courseId,
          quiz_id: currentLesson.id,
          answers
        })
      });

      if (res.ok) {
        const data = await res.json();
        setQuizResult(data);
        setQuizSubmitted(true);
        
        if (data.xp_earned > 0) {
          toast.success(`+${data.xp_earned} XP earned!`);
          updateUser({ xp: (user?.xp || 0) + data.xp_earned });
        }

        // Mark quiz as completed
        setProgress(prev => ({
          ...prev,
          completed_lessons: [...(prev?.completed_lessons || []), currentLesson.id]
        }));
      }
    } catch (error) {
      toast.error('Error submitting quiz');
    }
  };

  const goToNextLesson = () => {
    if (currentLessonIndex < totalLessons - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizResult(null);
    }
  };

  const goToPrevLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizResult(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center">
        <div className="neo-card text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[#0A0A0A] border-t-[#FF3B30] rounded-full mx-auto mb-4"></div>
          <p className="font-bold">Loading lesson...</p>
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
          
          {/* Progress */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-md mx-8">
            <Progress value={progressPercent} className="h-3 flex-1 neo-progress-container" />
            <span className="text-sm font-semibold whitespace-nowrap">{Math.round(progressPercent)}%</span>
          </div>

          <Button onClick={() => navigate(`/course/${courseId}`)} className="neo-btn-outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Course Info
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8" data-testid="course-player">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Lesson List */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="neo-card sticky top-24" data-testid="lesson-list">
              <h3 className="font-['Outfit'] font-bold mb-4">Lessons</h3>
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {course.lessons?.map((lesson, i) => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = i === currentLessonIndex;
                  
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        setCurrentLessonIndex(i);
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                        setQuizResult(null);
                      }}
                      className={`w-full text-left p-3 rounded-lg border-2 border-[#0A0A0A] transition-all ${
                        isCurrent 
                          ? 'bg-[#7A00F4] text-white shadow-[4px_4px_0px_0px_#0A0A0A]' 
                          : isCompleted 
                            ? 'bg-[#00C853]/20' 
                            : 'bg-white hover:bg-[#E6F0FF]'
                      }`}
                      data-testid={`lesson-nav-${i}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCompleted ? 'bg-[#00C853] text-white' : isCurrent ? 'bg-white text-[#7A00F4]' : 'bg-[#E5E5E5]'
                        }`}>
                          {isCompleted ? <CheckCircle className="w-4 h-4" /> : i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm truncate">{lesson.title}</div>
                          <div className={`text-xs ${isCurrent ? 'text-white/70' : 'text-[#555555]'}`}>
                            {lesson.type === 'quiz' ? 'Quiz' : lesson.duration}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            {currentLesson ? (
              <div className="neo-card" data-testid="lesson-content">
                {/* Lesson Header */}
                <div className="flex items-center gap-3 mb-6 pb-6 border-b-2 border-[#E5E5E5]">
                  <div className={`w-12 h-12 rounded-lg border-2 border-[#0A0A0A] flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A] ${
                    currentLesson.type === 'quiz' ? 'bg-[#FFD60A]' : currentLesson.type === 'video' ? 'bg-[#FF3B30]' : 'bg-[#7A00F4]'
                  }`}>
                    {currentLesson.type === 'quiz' ? (
                      <HelpCircle className="w-6 h-6" />
                    ) : currentLesson.type === 'video' ? (
                      <Play className="w-6 h-6 text-white" />
                    ) : (
                      <FileText className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-[#555555]">Lesson {currentLessonIndex + 1} of {totalLessons}</div>
                    <h2 className="font-['Outfit'] text-xl font-bold">{currentLesson.title}</h2>
                  </div>
                  {isCurrentCompleted && (
                    <div className="ml-auto flex items-center gap-2 text-[#00C853] font-semibold">
                      <CheckCircle className="w-5 h-5" /> Completed
                    </div>
                  )}
                </div>

                {/* Lesson Content */}
                {currentLesson.type === 'quiz' ? (
                  <div data-testid="quiz-content">
                    {!quizSubmitted ? (
                      <>
                        <p className="text-[#555555] mb-6">Answer all questions to complete this quiz.</p>
                        <div className="space-y-6">
                          {currentLesson.questions?.map((q, qi) => (
                            <div key={qi} className="p-4 bg-[#F0E6FF] border-2 border-[#0A0A0A] rounded-lg">
                              <p className="font-semibold mb-4">{qi + 1}. {q.q}</p>
                              <div className="space-y-2">
                                {q.options?.map((opt, oi) => (
                                  <button
                                    key={oi}
                                    onClick={() => setQuizAnswers(prev => ({ ...prev, [qi]: oi }))}
                                    className={`w-full text-left p-3 rounded-lg border-2 border-[#0A0A0A] transition-all ${
                                      quizAnswers[qi] === oi 
                                        ? 'bg-[#7A00F4] text-white shadow-[4px_4px_0px_0px_#0A0A0A]' 
                                        : 'bg-white hover:bg-[#E6F0FF]'
                                    }`}
                                    data-testid={`quiz-option-${qi}-${oi}`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                        <Button 
                          onClick={handleQuizSubmit}
                          className="neo-btn-primary mt-6"
                          disabled={Object.keys(quizAnswers).length !== currentLesson.questions?.length}
                          data-testid="submit-quiz-btn"
                        >
                          Submit Quiz
                        </Button>
                      </>
                    ) : (
                      <div className="text-center py-8" data-testid="quiz-result">
                        <div className={`w-20 h-20 mx-auto mb-4 rounded-full border-4 border-[#0A0A0A] flex items-center justify-center ${
                          quizResult.score >= 70 ? 'bg-[#00C853]' : 'bg-[#FF3B30]'
                        }`}>
                          <span className="font-['Outfit'] text-3xl font-black text-white">{Math.round(quizResult.score)}%</span>
                        </div>
                        <h3 className="font-['Outfit'] text-2xl font-bold mb-2">
                          {quizResult.score >= 70 ? 'Great Job!' : 'Keep Practicing!'}
                        </h3>
                        <p className="text-[#555555] mb-4">
                          You got {quizResult.correct} out of {quizResult.total} questions correct
                        </p>
                        {quizResult.xp_earned > 0 && (
                          <div className="inline-flex items-center gap-2 neo-badge text-lg">
                            <Zap className="w-5 h-5 text-[#FFD60A]" />
                            +{quizResult.xp_earned} XP
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div data-testid="lesson-text-content">
                    <div className="prose max-w-none">
                      <p className="text-[#333333] leading-relaxed whitespace-pre-wrap">
                        {currentLesson.content}
                      </p>
                    </div>
                    
                    {!isCurrentCompleted && (
                      <Button 
                        onClick={handleCompleteLesson}
                        className="neo-btn-primary mt-8"
                        data-testid="complete-lesson-btn"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" /> Mark as Complete
                      </Button>
                    )}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t-2 border-[#E5E5E5]">
                  <Button 
                    onClick={goToPrevLesson}
                    disabled={currentLessonIndex === 0}
                    className="neo-btn-outline"
                    data-testid="prev-lesson-btn"
                  >
                    <ChevronLeft className="w-5 h-5 mr-2" /> Previous
                  </Button>
                  
                  {completedLessons.length === totalLessons ? (
                    <Button 
                      onClick={() => navigate(`/certificate/${courseId}`)}
                      className="neo-btn-secondary"
                      data-testid="get-certificate-btn"
                    >
                      <Award className="w-5 h-5 mr-2" /> Get Certificate
                    </Button>
                  ) : (
                    <Button 
                      onClick={goToNextLesson}
                      disabled={currentLessonIndex === totalLessons - 1}
                      className="neo-btn-primary"
                      data-testid="next-lesson-btn"
                    >
                      Next <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="neo-card text-center py-12">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-[#555555]" />
                <p className="text-[#555555]">No lessons available</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoursePlayer;
