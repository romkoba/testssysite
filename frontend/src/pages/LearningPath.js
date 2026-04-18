import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Target, Sparkles, ArrowLeft, ArrowRight, 
  Clock, CheckCircle, Loader2, ChevronDown, ChevronUp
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
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const LearningPath = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('beginner');
  const [goals, setGoals] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedPath, setGeneratedPath] = useState(null);
  const [savedPaths, setSavedPaths] = useState([]);
  const [expandedModule, setExpandedModule] = useState(null);

  useEffect(() => {
    fetchSavedPaths();
  }, []);

  const fetchSavedPaths = async () => {
    try {
      const res = await fetch(`${API}/ai/learning-paths`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSavedPaths(data);
      }
    } catch (error) {
      console.error('Error fetching paths:', error);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setLoading(true);
    setGeneratedPath(null);

    try {
      const res = await fetch(`${API}/ai/learning-path`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          topic: topic.trim(),
          current_level: level,
          goals: goals.trim() || null
        })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPath(data);
        toast.success('Learning path generated!');
        fetchSavedPaths();
      } else {
        const error = await res.json();
        toast.error(error.detail || 'Failed to generate path');
      }
    } catch (error) {
      toast.error('Error generating learning path');
    } finally {
      setLoading(false);
    }
  };

  const popularTopics = [
    'Python Programming', 'Web Development', 'Machine Learning',
    'UI/UX Design', 'Data Science', 'Mobile App Development'
  ];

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

      <main className="max-w-4xl mx-auto px-6 py-8" data-testid="learning-path-page">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 neo-badge mb-4">
            <Sparkles className="w-4 h-4" /> AI-Powered
          </div>
          <h1 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-4" data-testid="page-title">
            Generate Your Learning Path
          </h1>
          <p className="text-[#555555] max-w-lg mx-auto">
            Tell us what you want to learn, and our AI will create a personalized curriculum just for you.
          </p>
        </div>

        {/* Input Form */}
        <div className="neo-card mb-8" data-testid="path-form">
          <div className="space-y-6">
            {/* Topic Input */}
            <div>
              <label className="block font-semibold mb-2">What do you want to learn?</label>
              <Input 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Python programming, Machine Learning, UI/UX Design..."
                className="neo-input"
                data-testid="topic-input"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {popularTopics.map(t => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className="px-3 py-1 text-sm bg-[#E6F0FF] border-2 border-[#0A0A0A] rounded-full hover:bg-[#7A00F4] hover:text-white transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Level Select */}
            <div>
              <label className="block font-semibold mb-2">Your current level</label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="neo-input" data-testid="level-select">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent className="neo-card">
                  <SelectItem value="beginner">Beginner - No prior experience</SelectItem>
                  <SelectItem value="intermediate">Intermediate - Some knowledge</SelectItem>
                  <SelectItem value="advanced">Advanced - Looking to master</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Goals */}
            <div>
              <label className="block font-semibold mb-2">Your goals (optional)</label>
              <Textarea 
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder="e.g., Get a job as a developer, Build my own app, Learn for fun..."
                className="neo-input min-h-[100px]"
                data-testid="goals-input"
              />
            </div>

            {/* Generate Button */}
            <Button 
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full neo-btn-primary text-lg"
              data-testid="generate-btn"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Target className="w-5 h-5 mr-2" /> Generate Learning Path
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Generated Path */}
        {generatedPath && (
          <div className="neo-card mb-8 bg-[#F0E6FF]" data-testid="generated-path">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#7A00F4] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-['Outfit'] text-xl font-bold">{generatedPath.title || `Learn ${topic}`}</h2>
                {generatedPath.estimated_duration && (
                  <div className="flex items-center gap-2 text-sm text-[#555555]">
                    <Clock className="w-4 h-4" /> {generatedPath.estimated_duration}
                  </div>
                )}
              </div>
            </div>

            {generatedPath.description && (
              <p className="text-[#333333] mb-6">{generatedPath.description}</p>
            )}

            {/* Modules */}
            {generatedPath.modules && generatedPath.modules.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-['Outfit'] font-bold text-lg">Curriculum</h3>
                {generatedPath.modules.map((module, i) => (
                  <div 
                    key={i}
                    className="bg-white border-2 border-[#0A0A0A] rounded-lg overflow-hidden"
                    data-testid={`module-${i}`}
                  >
                    <button
                      onClick={() => setExpandedModule(expandedModule === i ? null : i)}
                      className="w-full p-4 flex items-center gap-4 hover:bg-[#E6F0FF] transition-colors"
                    >
                      <div className="w-10 h-10 bg-[#FFD60A] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center font-bold shadow-[2px_2px_0px_0px_#0A0A0A]">
                        {module.order || i + 1}
                      </div>
                      <div className="flex-1 text-left">
                        <h4 className="font-semibold">{module.title}</h4>
                        {module.duration && (
                          <span className="text-sm text-[#555555]">{module.duration}</span>
                        )}
                      </div>
                      {expandedModule === i ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                    
                    {expandedModule === i && (
                      <div className="p-4 pt-0 border-t-2 border-[#E5E5E5]">
                        {module.description && (
                          <p className="text-[#555555] mb-4">{module.description}</p>
                        )}
                        {module.topics && module.topics.length > 0 && (
                          <div className="space-y-2">
                            {module.topics.map((topic, ti) => (
                              <div key={ti} className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-[#00C853]" />
                                <span className="text-sm">{topic}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Outcomes */}
            {generatedPath.outcomes && generatedPath.outcomes.length > 0 && (
              <div className="mt-6">
                <h3 className="font-['Outfit'] font-bold text-lg mb-3">What You'll Achieve</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {generatedPath.outcomes.map((outcome, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-[#00C853] mt-0.5" />
                      <span className="text-sm">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Raw response fallback */}
            {generatedPath.raw_response && !generatedPath.modules && (
              <div className="bg-white border-2 border-[#0A0A0A] rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-sm">{generatedPath.raw_response}</pre>
              </div>
            )}
          </div>
        )}

        {/* Saved Paths */}
        {savedPaths.length > 0 && (
          <div data-testid="saved-paths">
            <h2 className="font-['Outfit'] text-xl font-bold mb-4">Your Learning Paths</h2>
            <div className="space-y-4">
              {savedPaths.map(path => (
                <div 
                  key={path.path_id}
                  className="neo-card-interactive"
                  onClick={() => setGeneratedPath(path.path_data)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#E6F0FF] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center">
                      <Target className="w-5 h-5 text-[#7A00F4]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{path.topic}</h3>
                      <p className="text-sm text-[#555555]">
                        Created {new Date(path.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#555555]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LearningPath;
