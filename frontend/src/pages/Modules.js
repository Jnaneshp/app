import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  Play, 
  Clock, 
  Target, 
  CheckCircle, 
  Lock,
  Trophy,
  ArrowRight,
  Star,
  Users,
  BookOpen
} from 'lucide-react';
import { toast } from 'sonner';

const Modules = () => {
  const { API } = useContext(AuthContext);
  const [modules, setModules] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModules();
    fetchUserProgress();
  }, []);

  const fetchModules = async () => {
    try {
      const response = await axios.get(`${API}/modules`);
      setModules(response.data);
    } catch (error) {
      console.error('Failed to fetch modules:', error);
      toast.error('Failed to load training modules');
    }
  };

  const fetchUserProgress = async () => {
    try {
      const response = await axios.get(`${API}/user/dashboard`);
      const progress = {};
      response.data.recent_activity.forEach(activity => {
        progress[activity.module_id] = activity;
      });
      setUserProgress(progress);
    } catch (error) {
      console.error('Failed to fetch user progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10';
      case 'intermediate':
        return 'border-yellow-400/30 text-yellow-400 bg-yellow-400/10';
      case 'advanced':
        return 'border-red-400/30 text-red-400 bg-red-400/10';
      default:
        return 'border-gray-400/30 text-gray-400 bg-gray-400/10';
    }
  };

  const getModuleProgress = (moduleId) => {
    const progress = userProgress[moduleId];
    if (!progress) return { percentage: 0, status: 'not-started' };
    
    const percentage = (progress.score / progress.max_score) * 100;
    const status = progress.completed ? 'completed' : percentage > 0 ? 'in-progress' : 'not-started';
    
    return { percentage: Math.round(percentage), status, attempts: progress.attempts };
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case 'in-progress':
        return <Play className="h-5 w-5 text-yellow-400" />;
      default:
        return <Lock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      default:
        return 'Start Module';
    }
  };

  const getModuleRoute = (moduleId) => {
    const routes = {
      'phishing_drill': '/simulation/phishing-drill',
      'mfa_gauntlet': '/simulation/mfa-gauntlet',
      'vishing_scenarios': '/simulation/vishing-scenarios',
      'smishing_detection': '/simulation/smishing-detection',
      'pharming_quiz': '/simulation/pharming-quiz',
      'bec_awareness': '/simulation/bec-awareness'
    };
    return routes[moduleId] || '#';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-cyan-400 text-lg font-medium">Loading training modules...</p>
        </div>
      </div>
    );
  }

  const completedModules = Object.values(userProgress).filter(p => p.completed).length;
  const totalPoints = Object.values(userProgress).reduce((sum, p) => sum + p.score, 0);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="modules-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-space-grotesk font-bold text-white mb-6">
            Cybersecurity Training Modules
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
            Master practical cybersecurity skills through hands-on simulations. 
            Each module builds real-world defense capabilities.
          </p>
          
          {/* Progress Summary */}
          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{completedModules}/{modules.length}</div>
              <p className="text-sm text-gray-400">Modules Completed</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{totalPoints.toLocaleString()}</div>
              <p className="text-sm text-gray-400">Points Earned</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {modules.length > 0 ? Math.round((completedModules / modules.length) * 100) : 0}%
              </div>
              <p className="text-sm text-gray-400">Overall Progress</p>
            </div>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modules.map((module) => {
            const progress = getModuleProgress(module.id);
            const route = getModuleRoute(module.id);
            
            return (
              <Card key={module.id} className="glass border-cyan-400/30 hover-lift group relative overflow-hidden">
                {/* Background Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <CardHeader className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-4xl">{module.icon}</div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(progress.status)}
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getDifficultyColor(module.difficulty)}`}
                      >
                        {module.difficulty}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardTitle className="text-xl text-white group-hover:text-cyan-400 transition-colors">
                    {module.name}
                  </CardTitle>
                  <CardDescription className="text-gray-300 min-h-[3rem]">
                    {module.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative z-10">
                  {/* Module Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {module.estimated_time}
                    </div>
                    <div className="flex items-center">
                      <Trophy className="h-4 w-4 mr-1" />
                      {module.points_available} pts
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {progress.status !== 'not-started' && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Progress</span>
                        <span className="text-cyan-400">{progress.percentage}%</span>
                      </div>
                      <Progress 
                        value={progress.percentage} 
                        className="h-2 bg-slate-800"
                      />
                      {progress.attempts > 0 && (
                        <p className="text-xs text-gray-400 mt-1">
                          {progress.attempts} attempt{progress.attempts !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  <Button 
                    asChild 
                    className={`w-full ${
                      progress.status === 'completed' 
                        ? 'bg-emerald-600 hover:bg-emerald-700' 
                        : progress.status === 'in-progress'
                        ? 'bg-yellow-600 hover:bg-yellow-700'
                        : 'cyber-button'
                    }`}
                    data-testid={`module-${module.id}-btn`}
                  >
                    <Link to={route} className="flex items-center justify-center">
                      {progress.status === 'completed' ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Review Module
                        </>
                      ) : progress.status === 'in-progress' ? (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Continue Training
                        </>
                      ) : (
                        <>
                          <Target className="mr-2 h-4 w-4" />
                          Start Module
                        </>
                      )}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>

                  {/* Status Badge */}
                  <div className="mt-3 flex justify-center">
                    <Badge 
                      variant={progress.status === 'completed' ? 'default' : 'secondary'}
                      className={
                        progress.status === 'completed' 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400/30'
                          : progress.status === 'in-progress'
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-400/30'
                          : 'bg-gray-500/20 text-gray-400 border-gray-400/30'
                      }
                    >
                      {getStatusText(progress.status)}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Learning Path Info */}
        <div className="mt-16 text-center">
          <Card className="glass border-cyan-400/30 max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-center text-white text-2xl">
                <BookOpen className="mr-3 h-6 w-6 text-cyan-400" />
                Recommended Learning Path
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div>
                  <h3 className="font-semibold text-cyan-400 mb-2">🚀 Getting Started</h3>
                  <p className="text-sm text-gray-300">Begin with Phishing Drill and Smishing Detection to build email and SMS security awareness.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-400 mb-2">🔒 Intermediate Skills</h3>
                  <p className="text-sm text-gray-300">Progress to MFA Gauntlet and Vishing Scenarios to master authentication and voice security.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-red-400 mb-2">🎯 Advanced Defense</h3>
                  <p className="text-sm text-gray-300">Complete Pharming Quiz and BEC Awareness for advanced web security and business protection.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Modules;