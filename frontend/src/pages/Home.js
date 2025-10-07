import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  Shield, 
  Target, 
  Trophy, 
  Users, 
  CheckCircle, 
  ArrowRight,
  Zap,
  Lock,
  Eye,
  Brain
} from 'lucide-react';

const Home = () => {
  const { user } = useContext(AuthContext);

  const features = [
    {
      icon: Target,
      title: "Real-World Simulations",
      description: "Practice with realistic phishing emails, scam calls, and fake websites in a safe environment.",
      color: "from-cyan-400 to-blue-500"
    },
    {
      icon: Trophy,
      title: "Gamified Learning",
      description: "Earn points, unlock badges, and level up as you master cybersecurity skills.",
      color: "from-emerald-400 to-green-500"
    },
    {
      icon: Brain,
      title: "Digital Muscle Memory",
      description: "Build instinctive responses to cyber threats through repeated practice and feedback.",
      color: "from-purple-400 to-pink-500"
    },
    {
      icon: Users,
      title: "Individual & Business",
      description: "Perfect for personal learning or corporate training programs with team dashboards.",
      color: "from-orange-400 to-red-500"
    }
  ];

  const modules = [
    {
      title: "The Phishing Drill",
      description: "Master email security with realistic inbox simulations",
      difficulty: "Beginner",
      time: "10 min",
      icon: "📧"
    },
    {
      title: "MFA Gauntlet", 
      description: "Learn multi-factor authentication setup and best practices",
      difficulty: "Intermediate",
      time: "15 min",
      icon: "🔐"
    },
    {
      title: "Scammer's Playbook",
      description: "Defend against phone scams, SMS fraud, and social engineering",
      difficulty: "Advanced",
      time: "20 min",
      icon: "🕵️"
    }
  ];

  const stats = [
    { number: "10M+", label: "Threats Detected" },
    { number: "50K+", label: "Users Trained" },
    { number: "99%", label: "Success Rate" },
    { number: "24/7", label: "Protection" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 cyber-grid opacity-20"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Hero Badge */}
            <Badge className="mb-6 bg-gradient-to-r from-cyan-400/20 to-blue-500/20 text-cyan-400 border-cyan-400/30 px-4 py-2">
              <Zap className="w-4 h-4 mr-2" />
              Next-Gen Cybersecurity Training
            </Badge>

            {/* Main Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-space-grotesk font-bold mb-8 leading-tight">
              <span className="bg-gradient-to-r from-white via-cyan-200 to-blue-200 bg-clip-text text-transparent">
                Build Your
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Digital Shield
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
              Master practical cybersecurity skills through interactive simulations. 
              Learn by doing, not just reading—build digital muscle memory against real threats.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              {user ? (
                <Button 
                  asChild 
                  size="lg" 
                  className="cyber-button text-lg px-8 py-4 h-auto"
                  data-testid="continue-learning-btn"
                >
                  <Link to="/dashboard">
                    Continue Learning
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button 
                    asChild 
                    size="lg" 
                    className="cyber-button text-lg px-8 py-4 h-auto"
                    data-testid="start-training-btn"
                  >
                    <Link to="/register">
                      Start Training Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    asChild 
                    size="lg" 
                    className="text-lg px-8 py-4 h-auto border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
                    data-testid="learn-more-btn"
                  >
                    <Link to="/modules">
                      Explore Modules
                    </Link>
                  </Button>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-cyan-400 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-400 text-sm md:text-base">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-space-grotesk font-bold mb-6 text-white">
              Why Choose Digital Shield Academy?
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Traditional cybersecurity training is passive and ineffective. 
              Our platform creates real muscle memory through hands-on practice.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="glass hover-lift group cursor-pointer border-cyan-400/20">
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${feature.color} p-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl text-white group-hover:text-cyan-400 transition-colors">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-300 text-center">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Training Modules Preview */}
      <section className="py-20 lg:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-space-grotesk font-bold mb-6 text-white">
              Interactive Training Modules
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Each module is designed to build specific cybersecurity skills through realistic scenarios
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {modules.map((module, index) => (
              <Card key={index} className="glass hover-lift group cursor-pointer border-cyan-400/20">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-4xl">{module.icon}</div>
                    <div className="flex gap-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          module.difficulty === 'Beginner' ? 'border-green-400/30 text-green-400' :
                          module.difficulty === 'Intermediate' ? 'border-yellow-400/30 text-yellow-400' :
                          'border-red-400/30 text-red-400'
                        }`}
                      >
                        {module.difficulty}
                      </Badge>
                      <Badge variant="outline" className="border-cyan-400/30 text-cyan-400 text-xs">
                        {module.time}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="text-xl text-white group-hover:text-cyan-400 transition-colors">
                    {module.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300">
                    {module.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button 
              asChild 
              size="lg" 
              className="cyber-button"
              data-testid="view-all-modules-btn"
            >
              <Link to="/modules">
                View All Modules
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="w-16 h-16 text-cyan-400 mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-space-grotesk font-bold mb-6 text-white">
            Ready to Build Your Digital Defense?
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            Join thousands of users who have strengthened their cybersecurity skills through hands-on practice
          </p>
          
          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild 
                size="lg" 
                className="cyber-button text-lg px-8 py-4 h-auto"
                data-testid="get-started-btn"
              >
                <Link to="/register">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                variant="outline" 
                asChild 
                size="lg" 
                className="text-lg px-8 py-4 h-auto border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
                data-testid="contact-us-btn"
              >
                <Link to="/login">
                  Sign In
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;