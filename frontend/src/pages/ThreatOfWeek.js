import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  AlertTriangle, 
  Shield, 
  Clock, 
  Trophy,
  CheckCircle,
  X,
  ArrowLeft,
  Target,
  Phone,
  Smartphone,
  Globe,
  Mail
} from 'lucide-react';
import { toast } from 'sonner';

const ThreatOfWeek = () => {
  const { API } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [threatData, setThreatData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);

  useEffect(() => {
    fetchThreatOfWeek();
  }, []);

  const fetchThreatOfWeek = async () => {
    try {
      const response = await axios.get(`${API}/threat-of-week`);
      setThreatData(response.data);
    } catch (error) {
      console.error('Failed to fetch threat of the week:', error);
      toast.error('Failed to load threat of the week');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (selectedAnswer === null) return;
    
    const option = threatData.content.options[selectedAnswer];
    const isCorrect = option.correct;
    const points = isCorrect ? threatData.points : 0;
    
    setShowResult(true);
    setHasAnswered(true);

    // Submit result to backend
    try {
      await axios.post(`${API}/simulation/result`, {
        user_id: "current_user",
        module_id: "threat_of_week",
        action: `selected_option_${selectedAnswer}`,
        is_correct: isCorrect,
        points_earned: points,
        feedback: option.feedback
      });
      
      if (isCorrect) {
        toast.success(`Correct! +${points} points earned`);
      } else {
        toast.error('Incorrect answer, but great learning opportunity!');
      }
    } catch (error) {
      console.error('Failed to submit result:', error);
    }
  };

  const resetChallenge = () => {
    setSelectedAnswer(null);
    setShowResult(false);
    setHasAnswered(false);
  };

  const getScenarioIcon = (type) => {
    switch (type) {
      case 'vishing':
        return <Phone className="h-8 w-8 text-red-400" />;
      case 'smishing':
        return <Smartphone className="h-8 w-8 text-yellow-400" />;
      case 'pharming':
        return <Globe className="h-8 w-8 text-blue-400" />;
      case 'phishing':
        return <Mail className="h-8 w-8 text-purple-400" />;
      default:
        return <AlertTriangle className="h-8 w-8 text-orange-400" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-cyan-400 text-lg font-medium">Loading current threat...</p>
        </div>
      </div>
    );
  }

  if (!threatData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass border-red-400/30 max-w-md">
          <CardHeader className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <CardTitle className="text-white">No Active Threat</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-300 mb-4">
              There's no active threat challenge this week. Check back soon!
            </p>
            <Button onClick={() => navigate('/modules')} className="cyber-button">
              Back to Modules
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedOption = selectedAnswer !== null ? threatData.content.options[selectedAnswer] : null;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="threat-of-week">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="text-gray-300 hover:text-white"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          
          <Badge className="bg-gradient-to-r from-red-500/20 to-orange-500/20 text-orange-400 border-orange-400/30">
            <Clock className="mr-2 h-3 w-3" />
            Active Challenge
          </Badge>
        </div>

        {/* Main Threat Card */}
        <Card className="glass border-orange-400/30 mb-8">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {getScenarioIcon(threatData.scenario_type)}
            </div>
            
            <div className="flex items-center justify-center space-x-2 mb-4">
              <AlertTriangle className="h-6 w-6 text-orange-400" />
              <Badge variant="outline" className="border-orange-400/30 text-orange-400 uppercase tracking-wider">
                Threat of the Week
              </Badge>
            </div>
            
            <CardTitle className="text-2xl md:text-3xl font-space-grotesk font-bold text-white mb-4">
              {threatData.title}
            </CardTitle>
            <CardDescription className="text-lg text-gray-300 max-w-2xl mx-auto">
              {threatData.description}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Scenario */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg p-6 border border-orange-400/20">
              <h3 className="text-xl font-semibold text-orange-400 mb-4 flex items-center">
                <Target className="mr-2 h-5 w-5" />
                Scenario
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {threatData.content.scenario}
              </p>
            </div>

            {/* Options */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white mb-4">
                How would you respond?
              </h3>
              
              {threatData.content.options.map((option, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                    selectedAnswer === index
                      ? 'border-cyan-400 bg-cyan-400/10'
                      : 'border-gray-600 bg-slate-800/30 hover:border-gray-500 hover:bg-slate-800/50'
                  } ${hasAnswered ? 'cursor-not-allowed' : ''}`}
                  onClick={() => !hasAnswered && setSelectedAnswer(index)}
                  data-testid={`option-${index}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      selectedAnswer === index 
                        ? 'border-cyan-400 bg-cyan-400' 
                        : 'border-gray-500'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium mb-1">
                        Option {String.fromCharCode(65 + index)}
                      </p>
                      <p className="text-gray-300">
                        {option.text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            {!hasAnswered && (
              <div className="text-center">
                <Button
                  onClick={handleAnswerSubmit}
                  disabled={selectedAnswer === null}
                  className="cyber-button px-8 py-3 text-lg"
                  data-testid="submit-answer-btn"
                >
                  Submit Answer
                  <Shield className="ml-2 h-5 w-5" />
                </Button>
              </div>
            )}

            {/* Result */}
            {showResult && selectedOption && (
              <Alert className={`border-2 ${selectedOption.correct ? 'border-emerald-400/30 bg-emerald-400/10' : 'border-red-400/30 bg-red-400/10'}`}>
                <div className="flex items-start space-x-3">
                  {selectedOption.correct ? (
                    <CheckCircle className="h-6 w-6 text-emerald-400 mt-1" />
                  ) : (
                    <X className="h-6 w-6 text-red-400 mt-1" />
                  )}
                  <div className="flex-1">
                    <h4 className={`text-lg font-semibold mb-2 ${selectedOption.correct ? 'text-emerald-400' : 'text-red-400'}`}>
                      {selectedOption.correct ? '✅ Excellent Choice!' : '❌ Not the Best Response'}
                    </h4>
                    <AlertDescription className={`text-base ${selectedOption.correct ? 'text-emerald-300' : 'text-red-300'}`}>
                      {selectedOption.feedback}
                    </AlertDescription>
                    
                    {selectedOption.correct && (
                      <div className="mt-3 flex items-center space-x-2">
                        <Trophy className="h-5 w-5 text-yellow-400" />
                        <span className="text-yellow-400 font-semibold">
                          +{threatData.points} points earned!
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Alert>
            )}

            {/* Action Buttons */}
            {hasAnswered && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={resetChallenge}
                  variant="outline"
                  className="border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10"
                  data-testid="try-again-btn"
                >
                  Try Again
                </Button>
                <Button 
                  onClick={() => navigate('/modules')}
                  className="cyber-button"
                  data-testid="continue-training-btn"
                >
                  Continue Training
                </Button>
                <Button 
                  onClick={() => navigate('/dashboard')}
                  variant="outline"
                  className="border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
                  data-testid="view-progress-btn"
                >
                  View Progress
                </Button>
              </div>
            )}

            {/* Challenge Info */}
            <div className="bg-slate-900/50 rounded-lg p-4 border border-cyan-400/20 mt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Points Available:</span>
                <span className="text-cyan-400 font-semibold">{threatData.points} pts</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-400">Challenge Type:</span>
                <Badge variant="outline" className="border-orange-400/30 text-orange-400 capitalize">
                  {threatData.scenario_type}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Educational Information */}
        <Card className="glass border-cyan-400/30">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Shield className="mr-2 h-5 w-5 text-cyan-400" />
              Stay Informed, Stay Protected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="font-semibold text-cyan-400 mb-3">🔍 Current Threat Landscape</h4>
                <ul className="space-y-2 text-gray-300">
                  <li>• Tech support scams increase 300% during holiday seasons</li>
                  <li>• Vishing attacks target seniors and remote workers primarily</li>
                  <li>• Always verify caller identity through official channels</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-yellow-400 mb-3">🛡️ Best Practices</h4>
                <ul className="space-y-2 text-gray-300">
                  <li>• Never give remote access to unsolicited callers</li>
                  <li>• Hang up and call official support numbers directly</li>
                  <li>• Real companies don't call about computer problems</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ThreatOfWeek;