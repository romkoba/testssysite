import { BookOpen, Trophy, Zap, Users, Star, ArrowRight, Play, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';

const Landing = () => {
  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  const handleLogin = () => {
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "AI-Powered Learning",
      description: "Get personalized learning paths tailored to your goals and pace",
      color: "bg-[#FFD60A]"
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: "Gamified Experience",
      description: "Earn XP, badges, and climb the leaderboard as you learn",
      color: "bg-[#FF3B30]"
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Learn Anything",
      description: "From programming to design, data science to business",
      color: "bg-[#00C853]"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Community",
      description: "Connect with learners and instructors worldwide",
      color: "bg-[#7A00F4]"
    }
  ];

  const stats = [
    { value: "50K+", label: "Active Learners" },
    { value: "200+", label: "Courses" },
    { value: "95%", label: "Completion Rate" },
    { value: "4.9", label: "Average Rating" }
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Software Developer",
      image: "https://images.unsplash.com/photo-1612299273045-362a39972259?w=100",
      quote: "LearnZero helped me transition into tech. The AI learning paths are amazing!"
    },
    {
      name: "Marcus Johnson",
      role: "Data Analyst",
      image: "https://images.unsplash.com/photo-1601348952780-d58c09dc0d4a?w=100",
      quote: "The gamification keeps me motivated. I've been on a 45-day streak!"
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FFFDF5] border-b-2 border-[#0A0A0A] px-6 py-4" data-testid="nav-header">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-['Outfit'] font-black text-2xl">LearnZero</span>
          </div>
          <Button 
            onClick={handleLogin}
            className="neo-btn-primary"
            data-testid="login-btn"
          >
            Start Learning
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-left">
            <div className="neo-badge mb-6" data-testid="hero-badge">
              <Star className="w-4 h-4 mr-2" />
              AI-Powered Education
            </div>
            <h1 className="font-['Outfit'] text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter mb-6" data-testid="hero-title">
              Learn{" "}
              <span className="text-[#FF3B30]">Anything</span>
              <br />
              From Zero
            </h1>
            <p className="text-lg text-[#333333] mb-8 max-w-lg leading-relaxed">
              Master new skills with AI-generated personalized learning paths, gamified progress tracking, and a supportive community. Start your journey today.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={handleLogin}
                className="neo-btn-primary text-lg"
                data-testid="get-started-btn"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                className="neo-btn-outline text-lg"
                data-testid="watch-demo-btn"
              >
                <Play className="mr-2 w-5 h-5" />
                Watch Demo
              </Button>
            </div>
            
            {/* Quick Stats */}
            <div className="flex flex-wrap gap-8 mt-12">
              {stats.map((stat, i) => (
                <div key={i} className="text-left">
                  <div className="font-['Outfit'] text-3xl font-black text-[#0A0A0A]">{stat.value}</div>
                  <div className="text-sm text-[#555555]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative">
            <div className="neo-card p-0 overflow-hidden animate-float">
              <img 
                src="https://images.unsplash.com/photo-1751644332113-2004a1b143f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=600"
                alt="Creative learning"
                className="w-full h-auto"
              />
            </div>
            {/* Floating badges */}
            <div className="absolute -top-4 -right-4 neo-card p-4 animate-pulse-glow">
              <div className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-[#FFD60A]" />
                <span className="font-bold">+50 XP</span>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 neo-card p-4 bg-[#00C853] text-white">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6" />
                <span className="font-bold">Lesson Complete!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-[#E6F0FF] border-y-2 border-[#0A0A0A]" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-4">
              Why Choose LearnZero?
            </h2>
            <p className="text-[#555555] max-w-2xl mx-auto">
              We combine cutting-edge AI with proven learning techniques to help you achieve your goals faster.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="neo-card-interactive"
                data-testid={`feature-card-${i}`}
              >
                <div className={`w-14 h-14 ${feature.color} border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center mb-4 shadow-[2px_2px_0px_0px_#0A0A0A]`}>
                  {feature.icon}
                </div>
                <h3 className="font-['Outfit'] text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-[#555555]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6" data-testid="how-it-works-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-4">
              How It Works
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Pick a Topic", desc: "Tell us what you want to learn - from Python to Photography." },
              { step: "02", title: "Get Your Path", desc: "Our AI creates a personalized curriculum just for you." },
              { step: "03", title: "Learn & Level Up", desc: "Complete lessons, earn XP, and unlock achievements." }
            ].map((item, i) => (
              <div key={i} className="text-left">
                <div className="font-['Outfit'] text-6xl font-black text-[#E5E5E5] mb-4">{item.step}</div>
                <h3 className="font-['Outfit'] text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-[#555555]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-[#F0E6FF] border-y-2 border-[#0A0A0A]" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-4">
              Loved by Learners
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="neo-card">
                <div className="flex items-center gap-4 mb-4">
                  <img 
                    src={t.image} 
                    alt={t.name}
                    className="w-14 h-14 rounded-full border-2 border-[#0A0A0A] object-cover"
                  />
                  <div>
                    <div className="font-['Outfit'] font-bold">{t.name}</div>
                    <div className="text-sm text-[#555555]">{t.role}</div>
                  </div>
                </div>
                <p className="text-[#333333] italic">"{t.quote}"</p>
                <div className="flex gap-1 mt-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 fill-[#FFD60A] text-[#FFD60A]" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center">
          <div className="neo-card bg-[#FF3B30] text-white p-12">
            <h2 className="font-['Outfit'] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-4">
              Ready to Start Learning?
            </h2>
            <p className="text-white/90 mb-8 max-w-lg mx-auto">
              Join thousands of learners who are achieving their goals with LearnZero. It's free to get started!
            </p>
            <Button 
              onClick={handleLogin}
              className="neo-btn-secondary text-lg"
              data-testid="cta-btn"
            >
              Get Started Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t-2 border-[#0A0A0A]" data-testid="footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FF3B30] border-2 border-[#0A0A0A] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_0px_#0A0A0A]">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-['Outfit'] font-bold text-lg">LearnZero</span>
          </div>
          <p className="text-[#555555] text-sm">
            © 2026 LearnZero. Learn anything, from zero.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
