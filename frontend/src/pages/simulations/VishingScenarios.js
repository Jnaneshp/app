import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../App';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { 
  Phone, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  X,
  ArrowLeft,
  Volume2,
  PhoneCall,
  UserCheck
} from 'lucide-react';
import { toast } from 'sonner';

const VishingScenarios = () => {
  const { API } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [currentScenario, setCurrentScenario] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const vishingScenarios = [
    {
      id: 'tech_support_scam',
      title: 'Fake Microsoft Support Call',
      caller: 'Microsoft Security Department',
      situation: 'You receive a call claiming your Windows computer has been compromised',
      script: '"Hello, this is John from Microsoft Security. We\'ve detected malicious activity on your Windows computer with IP address 192.168.1.1. Your computer will be permanently damaged if we don\'t fix it immediately. I need you to turn on your computer and follow my instructions to remove the virus."',
      responses: [
        {
          text: 'Ask for their callback number and hang up to verify',
          isCorrect: true,
          points: 25,
          feedback: 'Excellent! Always verify callers independently. Microsoft never calls customers about security issues.'
        },
        {
          text: 'Follow their instructions to fix the computer',
          isCorrect: false,
          points: 0,
          feedback: 'This is dangerous! Never give remote access to unsolicited callers. This is a common scam tactic.'
        },
        {
          text: 'Ask them to prove they work for Microsoft',
          isCorrect: false,
          points: 5,
          feedback: 'Good instinct to be suspicious, but scammers can fake credentials. Better to hang up and verify independently.'
        }
      ]
    },
    {
      id: 'bank_fraud_alert',
      title: 'Fake Bank Fraud Alert',
      caller: 'Security Department - Your Bank',
      situation: 'Someone claims to be from your bank reporting suspicious transactions',
      script: '"This is Sarah from your bank\'s fraud department. We\'ve noticed several suspicious charges on your account totaling $2,500. To secure your account, I need to verify your identity. Can you please provide your full card number, expiry date, and the CVV code on the back?"',
      responses: [
        {
          text: 'Provide the requested information to secure the account',
          isCorrect: false,
          points: 0,
          feedback: 'Never provide sensitive information over the phone! Banks already have your details and won\'t ask for them.'
        },
        {
          text: 'Hang up and call the bank directly using the number on your card',
          isCorrect: true,
          points: 30,
          feedback: 'Perfect! Always contact your bank directly using official numbers. This prevents falling for impersonation scams.'
        },
        {
          text: 'Ask for the caller\'s employee ID and department',
          isCorrect: false,
          points: 10,
          feedback: 'While skeptical thinking is good, scammers can provide fake IDs. Always verify through official channels.'
        }
      ]
    },
    {
      id: 'government_threat',
      title: 'Fake Government Agency Call',
      caller: 'IRS Collections Department',
      situation: 'Caller threatens immediate arrest for unpaid taxes',
      script: '"This is Agent Johnson from the IRS. You owe $3,847 in back taxes and penalties. If you don\'t pay immediately, we will send local police to arrest you within the hour. You can avoid arrest by purchasing gift cards and providing the codes over the phone."',
      responses: [
        {
          text: 'Purchase gift cards immediately to avoid arrest',
          isCorrect: false,
          points: 0,
          feedback: 'This is a scam! The IRS never demands immediate payment via gift cards or threatens immediate arrest.'
        },
        {
          text: 'Hang up - the IRS communicates through mail, not threatening phone calls',
          isCorrect: true,
          points: 25,
          feedback: 'Correct! The IRS initiates contact through postal mail, never through threatening phone calls demanding immediate payment.'
        },
        {
          text: 'Ask them to mail official documentation',
          isCorrect: false,
          points: 15,
          feedback: 'Good instinct, but it\'s better to hang up immediately. Never engage with scammers as they may become more aggressive.'
        }
      ]
    },
    {
      id: 'utility_disconnection',
      title: 'Fake Utility Company Threat',
      caller: 'Electric Company Billing Department',
      situation: 'Threatening immediate service disconnection',
      script: '"Your electricity will be shut off in 30 minutes due to an unpaid bill of $847. Our technician is already in your area. To prevent disconnection, you must pay immediately by credit card over the phone or purchase a prepaid debit card."',
      responses: [
        {
          text: 'Provide credit card information to prevent disconnection',
          isCorrect: false,
          points: 0,
          feedback: 'Never pay over the phone to unsolicited callers! Legitimate utilities have formal processes and don\'t threaten immediate disconnection.'
        },
        {
          text: 'Hang up and check your actual utility account online or call the official number',
          isCorrect: true,
          points: 20,
          feedback: 'Smart move! Always verify with the actual company through official channels. Check your real account status.'
        },
        {
          text: 'Ask to speak with a supervisor',
          isCorrect: false,
          points: 5,
          feedback: 'Don\'t engage further with potential scammers. It\'s better to hang up and verify independently.'
        }
      ]
    }
  ];

  const currentScene = vishingScenarios[currentScenario];

  const handleResponseSelect = async (responseIndex) => {
    const response = currentScene.responses[responseIndex];
    
    setSelectedResponse(responseIndex);
    setShowFeedback(true);
    setScore(score + response.points);

    // Submit to backend
    try {
      await axios.post(`${API}/simulation/result`, {
        user_id: "current_user",
        module_id: "vishing_scenarios", 
        action: `scenario_${currentScenario}_response_${responseIndex}`,
        is_correct: response.isCorrect,
        points_earned: response.points,
        feedback: response.feedback
      });
    } catch (error) {
      console.error('Failed to submit result:', error);
    }

    if (response.isCorrect) {
      toast.success(`Excellent response! +${response.points} points`);
    } else {
      toast.error('Consider a safer approach next time!');
    }
  };

  const nextScenario = () => {
    if (currentScenario < vishingScenarios.length - 1) {
      setCurrentScenario(currentScenario + 1);
      setSelectedResponse(null);
      setShowFeedback(false);
    } else {
      setIsCompleted(true);
    }
  };

  if (isCompleted) {
    const maxScore = vishingScenarios.reduce((sum, scenario) => 
      sum + Math.max(...scenario.responses.map(r => r.points)), 0
    );
    const percentage = Math.round((score / maxScore) * 100);
    
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="glass border-cyan-400/30 text-center">
            <CardHeader>
              <div className="mx-auto w-20 h-20 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center mb-6">
                <Phone className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-3xl font-space-grotesk font-bold text-white mb-4">
                Vishing Defense Complete! 📞
              </CardTitle>
              <CardDescription className="text-xl text-gray-300">
                You've learned to handle phone scam scenarios
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-cyan-500/10 rounded-lg p-4 border border-cyan-400/30">
                  <div className="text-2xl font-bold text-cyan-400">{score}</div>
                  <p className="text-gray-300">Points Earned</p>
                </div>
                <div className="bg-red-500/10 rounded-lg p-4 border border-red-400/30">
                  <div className="text-2xl font-bold text-red-400">{percentage}%</div>
                  <p className="text-gray-300">Response Quality</p>
                </div>
                <div className="bg-purple-500/10 rounded-lg p-4 border border-purple-400/30">
                  <div className="text-2xl font-bold text-purple-400">{vishingScenarios.length}</div>
                  <p className="text-gray-300">Scenarios Handled</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => window.location.reload()} variant="outline" className="border-cyan-400/30 text-cyan-400">
                  Practice Again
                </Button>
                <Button onClick={() => navigate('/modules')} className="cyber-button">
                  Back to Modules
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="vishing-scenarios">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/modules')}
            className="text-gray-300 hover:text-white"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Modules
          </Button>
          
          <div className="text-center">
            <h1 className="text-2xl font-space-grotesk font-bold text-white">
              📞 Vishing Defense
            </h1>
            <p className="text-gray-300">Scenario {currentScenario + 1} of {vishingScenarios.length}</p>
          </div>

          <div className="text-right">
            <div className="text-lg font-semibold text-cyan-400">
              Score: {score}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-red-400 to-pink-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentScenario + 1) / vishingScenarios.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Phone Call Simulation */}
        <Card className="glass border-red-400/30 mb-8">
          <CardHeader className="bg-gradient-to-r from-red-900/30 to-pink-900/30 border-b border-red-400/20">
            <div className="flex items-center space-x-3">
              <PhoneCall className="h-6 w-6 text-red-400" />
              <div>
                <CardTitle className="text-white">Incoming Call</CardTitle>
                <CardDescription className="text-red-300">
                  Caller ID: {currentScene.caller}
                </CardDescription>
              </div>
              <Badge className="ml-auto bg-red-500/20 text-red-400 border-red-400/30">
                LIVE CALL
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Situation */}
              <div className="bg-slate-800/50 rounded-lg p-4 border border-gray-700">
                <h3 className="text-lg font-semibold text-red-400 mb-2 flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  Situation
                </h3>
                <p className="text-gray-300">{currentScene.situation}</p>
              </div>

              {/* Caller Script */}
              <div className="bg-gradient-to-r from-red-900/20 to-pink-900/20 rounded-lg p-6 border border-red-400/30">
                <div className="flex items-center mb-4">
                  <Volume2 className="h-5 w-5 text-red-400 mr-2" />
                  <h3 className="text-lg font-semibold text-white">Caller Says:</h3>
                </div>
                <blockquote className="text-gray-200 italic text-lg leading-relaxed border-l-4 border-red-400 pl-4">
                  {currentScene.script}
                </blockquote>
              </div>

              {/* Response Options */}
              {!showFeedback && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white mb-4">
                    How do you respond?
                  </h3>
                  
                  {currentScene.responses.map((response, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full text-left p-4 h-auto border-gray-600 text-gray-300 hover:border-cyan-400 hover:bg-cyan-400/10 justify-start"
                      onClick={() => handleResponseSelect(index)}
                      data-testid={`vishing-response-${index}`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 rounded-full border-2 border-gray-500 flex items-center justify-center text-sm font-semibold mt-0.5 flex-shrink-0">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="text-left">{response.text}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              )}

              {/* Feedback */}
              {showFeedback && selectedResponse !== null && (
                <div className="space-y-4">
                  <Alert className={`border-2 ${
                    currentScene.responses[selectedResponse].isCorrect 
                      ? 'border-emerald-400/30 bg-emerald-400/10' 
                      : 'border-red-400/30 bg-red-400/10'
                  }`}>
                    <div className="flex items-start space-x-3">
                      {currentScene.responses[selectedResponse].isCorrect ? (
                        <CheckCircle className="h-6 w-6 text-emerald-400 mt-1" />
                      ) : (
                        <X className="h-6 w-6 text-red-400 mt-1" />
                      )}
                      <div className="flex-1">
                        <h4 className={`text-lg font-semibold mb-2 ${
                          currentScene.responses[selectedResponse].isCorrect 
                            ? 'text-emerald-400' 
                            : 'text-red-400'
                        }`}>
                          {currentScene.responses[selectedResponse].isCorrect 
                            ? '✅ Safe Response!' 
                            : '⚠️ Risky Response!'}
                        </h4>
                        <AlertDescription className={`text-base ${
                          currentScene.responses[selectedResponse].isCorrect 
                            ? 'text-emerald-300' 
                            : 'text-red-300'
                        }`}>
                          {currentScene.responses[selectedResponse].feedback}
                        </AlertDescription>
                        
                        {currentScene.responses[selectedResponse].points > 0 && (
                          <div className="mt-3 flex items-center space-x-2">
                            <UserCheck className="h-5 w-5 text-yellow-400" />
                            <span className="text-yellow-400 font-semibold">
                              +{currentScene.responses[selectedResponse].points} points earned!
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Alert>

                  <div className="text-center">
                    {currentScenario < vishingScenarios.length - 1 ? (
                      <Button onClick={nextScenario} className="cyber-button px-8">
                        Next Scenario
                      </Button>
                    ) : (
                      <Button onClick={() => setIsCompleted(true)} className="bg-emerald-600 hover:bg-emerald-700 px-8">
                        Complete Training
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Education Panel */}
        <Card className="glass border-cyan-400/30">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Shield className="mr-2 h-5 w-5 text-cyan-400" />
              Vishing Protection Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-300">
              <div>
                <h4 className="font-semibold text-emerald-400 mb-3">🛡️ Defense Strategies</h4>
                <ul className="space-y-2">
                  <li>• Never provide personal info to unsolicited callers</li>
                  <li>• Hang up and call back using official numbers</li>
                  <li>• Legitimate companies won't threaten immediate action</li>
                  <li>• Be suspicious of high-pressure tactics</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-red-400 mb-3">🚩 Warning Signs</h4>
                <ul className="space-y-2">
                  <li>• Urgent threats or deadlines</li>
                  <li>• Requests for gift cards or wire transfers</li>
                  <li>• Callers who know some personal information</li>
                  <li>• Pressure to act immediately</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VishingScenarios;