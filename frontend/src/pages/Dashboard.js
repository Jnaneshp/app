import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  Trophy, 
  Target, 
  Award, 
  TrendingUp, 
  Clock, 
  Play,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
  Book,
  Users,
  Star
} from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const { user, API } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/user/dashboard`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getLevelProgress = (points) => {
    const currentLevelPoints = (Math.floor(points / 100)) * 100;
    const nextLevelPoints = currentLevelPoints + 100;
    const progressPoints = points - currentLevelPoints;
    return (progressPoints / 100) * 100;
  };

  const getNextBadge = (badges) => {
    const earnedBadgeNames = user.badges || [];
    return badges?.find(badge => !earnedBadgeNames.includes(badge.name));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-cyan-400 text-lg font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const { stats, recent_activity, available_badges } = dashboardData;
  const nextBadge = getNextBadge(available_badges);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="dashboard">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-space-grotesk font-bold text-white mb-4">
            Welcome back, {user.username}! 👋
          </h1>
          <p className="text-gray-300 text-lg">
            Continue building your cybersecurity skills with hands-on training
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass border-cyan-400/30 hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Points</CardTitle>
              <Trophy className="h-4 w-4 text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-400" data-testid="total-points">
                {stats.total_points.toLocaleString()}
              </div>
              <p className="text-xs text-gray-400">
                Level {stats.level}
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-emerald-400/30 hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Modules Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-400" data-testid="modules-completed">
                {stats.modules_completed}/{stats.total_modules}
              </div>
              <p className="text-xs text-gray-400">
                {stats.completion_percentage}% Complete
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-yellow-400/30 hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Badges Earned</CardTitle>
              <Award className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-400" data-testid="badges-earned">
                {stats.badges_earned}
              </div>
              <p className="text-xs text-gray-400">
                Achievement unlocked
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-purple-400/30 hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Current Rank</CardTitle>
              <Star className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-400">
                {stats.level < 5 ? 'Rookie' : stats.level < 10 ? 'Guardian' : 'Expert'}
              </div>
              <p className="text-xs text-gray-400">
                Security Level
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Level Progress */}
            <Card className="glass border-cyan-400/30">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <TrendingUp className="mr-2 h-5 w-5 text-cyan-400" />
                  Level Progress
                </CardTitle>
                <CardDescription className="text-gray-300">
                  You're {100 - getLevelProgress(stats.total_points)} points away from Level {stats.level + 1}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Level {stats.level}</span>
                    <span className="text-gray-400">Level {stats.level + 1}</span>
                  </div>
                  <Progress 
                    value={getLevelProgress(stats.total_points)} 
                    className="h-3 bg-slate-800"
                  />
                  <div className="text-center text-sm text-cyan-400">
                    {Math.floor(getLevelProgress(stats.total_points))}% to next level
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="glass border-cyan-400/30">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Clock className="mr-2 h-5 w-5 text-cyan-400" />
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Your latest training progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recent_activity.length > 0 ? (
                  <div className="space-y-3" data-testid="recent-activity">
                    {recent_activity.slice(0, 5).map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-2 h-2 rounded-full ${activity.completed ? 'bg-emerald-400' : 'bg-yellow-400'}`}></div>
                          <div>
                            <p className="text-sm font-medium text-white">{activity.module_name}</p>
                            <p className="text-xs text-gray-400">
                              Score: {activity.score}/{activity.max_score} • {activity.attempts} attempts
                            </p>
                          </div>
                        </div>
                        <Badge 
                          variant={activity.completed ? "default" : "secondary"}
                          className={activity.completed ? "bg-emerald-500/20 text-emerald-400" : "bg-yellow-500/20 text-yellow-400"}
                        >
                          {activity.completed ? 'Completed' : 'In Progress'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Book className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">No training activity yet</p>
                    <Button asChild className="cyber-button">
                      <Link to="/modules">Start Your First Module</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Next Badge */}
            {nextBadge && (
              <Card className="glass border-yellow-400/30">
                <CardHeader>
                  <CardTitle className="flex items-center text-white">
                    <Target className="mr-2 h-5 w-5 text-yellow-400" />
                    Next Badge Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl mb-2">{nextBadge.icon}</div>
                    <h3 className="font-semibold text-white mb-2">{nextBadge.name}</h3>
                    <p className="text-sm text-gray-300 mb-4">{nextBadge.description}</p>
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Required Points</p>
                      <div className="flex items-center justify-between">
                        <span className="text-yellow-400 font-semibold">
                          {stats.total_points}/{nextBadge.points_required}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {Math.max(0, nextBadge.points_required - stats.total_points)} to go
                        </span>
                      </div>
                      <Progress 
                        value={(stats.total_points / nextBadge.points_required) * 100} 
                        className="h-2 mt-2 bg-slate-800"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Earned Badges */}
            <Card className="glass border-cyan-400/30">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Award className="mr-2 h-5 w-5 text-cyan-400" />
                  Your Badges
                </CardTitle>
                <CardDescription className="text-gray-300">
                  {user.badges?.length || 0} badges earned
                </CardDescription>
              </CardHeader>
              <CardContent>
                {user.badges && user.badges.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {user.badges.map((badgeName, index) => {
                      const badge = available_badges?.find(b => b.name === badgeName);
                      return (
                        <div key={index} className="text-center p-3 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-lg border border-cyan-400/20">
                          <div className="text-2xl mb-1">{badge?.icon || '🏆'}</div>
                          <p className="text-xs font-medium text-cyan-400">{badgeName}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Award className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">No badges earned yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass border-cyan-400/30">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild variant="outline" className="w-full justify-start border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10" data-testid="continue-training-btn">
                  <Link to="/modules">
                    <Play className="mr-2 h-4 w-4" />
                    Continue Training
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start border-orange-400/30 text-orange-400 hover:bg-orange-400/10" data-testid="threat-of-week-btn">
                  <Link to="/threat-of-week">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Threat of the Week
                  </Link>
                </Button>
                {user.is_business_account && (
                  <Button asChild variant="outline" className="w-full justify-start border-purple-400/30 text-purple-400 hover:bg-purple-400/10">
                    <Link to="/team">
                      <Users className="mr-2 h-4 w-4" />
                      Team Management
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;