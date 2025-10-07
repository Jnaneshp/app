import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../App';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { 
  Lock, 
  Smartphone, 
  Key, 
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Shield,
  QrCode,
  Mail,
  Phone
} from 'lucide-react';
import { toast } from 'sonner';

const MFAGauntlet = () => {
  const { API } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [userInputs, setUserInputs] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);

  const mfaSteps = [
    {
      id: 'authenticator_app',
      title: 'Authenticator App Setup',
      description: 'Set up Google Authenticator or similar TOTP app',
      icon: <Smartphone className="h-8 w-8 text-blue-400" />,
      content: {
        scenario: 'You need to set up 2FA on your banking app. The bank provides a QR code.',
        question: 'What is the FIRST step when setting up an authenticator app?',
        options: [
          'Download any authenticator app from the app store',
          'Scan the QR code immediately',
          'Download a trusted authenticator app (Google, Authy, Microsoft)',
          'Write down the setup key first'
        ],
        correctAnswer: 2,
        points: 20
      }
    },
    {
      id: 'backup_codes',
      title: 'Backup Recovery Codes',
      description: 'Secure storage of recovery codes',
      icon: <Key className="h-8 w-8 text-green-400" />,
      content: {
        scenario: 'After setting up 2FA, the service provides 10 backup recovery codes.',
        question: 'What should you do with these backup codes?',
        options: [
          'Save them in your browser',
          'Store them securely offline (password manager or safe place)',
          'Email them to yourself',
          'Screenshot and save to phone gallery'
        ],
        correctAnswer: 1,
        points: 25
      }
    },
    {
      id: 'sms_vs_app',
      title: 'SMS vs App Authentication',
      description: 'Understanding security differences',
      icon: <Phone className="h-8 w-8 text-yellow-400" />,
      content: {
        scenario: 'A website offers both SMS and authenticator app for 2FA.',
        question: 'Which method is MORE secure?',
        options: [
          'SMS text messages',
          'Authenticator app (TOTP)',
          'Both are equally secure',
          'Email verification'
        ],
        correctAnswer: 1,
        points: 15
      }
    },
    {
      id: 'phishing_resistance',
      title: 'Phishing-Resistant MFA',
      description: 'Understanding advanced MFA methods',
      icon: <Shield className="h-8 w-8 text-purple-400" />,
      content: {
        scenario: 'Your company wants the highest level of MFA security.',
        question: 'Which MFA method is most resistant to phishing attacks?',
        options: [
          'SMS codes',
          'Email verification',
          'FIDO2/WebAuthn hardware keys',
          'Voice call verification'
        ],
        correctAnswer: 2,
        points: 30
      }
    }
  ];

  const currentMFAStep = mfaSteps[currentStep];

  const handleAnswer = async (answerIndex) => {
    const isCorrect = answerIndex === currentMFAStep.content.correctAnswer;
    const points = isCorrect ? currentMFAStep.content.points : 0;
    
    setScore(score + points);
    setUserInputs({
      ...userInputs,
      [currentMFAStep.id]: { answer: answerIndex, correct: isCorrect, points }
    });

    // Submit to backend
    try {
      await axios.post(`${API}/simulation/result`, {
        user_id: "current_user",
        module_id: "mfa_gauntlet",
        action: `step_${currentStep}_answer_${answerIndex}`,
        is_correct: isCorrect,
        points_earned: points,
        feedback: isCorrect ? 'Correct! Good security knowledge.' : 'Review MFA best practices.'
      });
    } catch (error) {
      console.error('Failed to submit result:', error);
    }

    // Show feedback and progress
    if (isCorrect) {
      toast.success(`Correct! +${points} points`);
    } else {
      toast.error('Incorrect. Learn from the explanation!');
    }

    setTimeout(() => {
      if (currentStep < mfaSteps.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setIsCompleted(true);
      }
    }, 2000);
  };

  const getStepExplanation = (step) => {
    const explanations = {
      'authenticator_app': 'Always use trusted authenticator apps from reputable companies. Verify the publisher before downloading.',
      'backup_codes': 'Backup codes should be stored securely offline. They are your lifeline if you lose access to your primary 2FA method.',
      'sms_vs_app': 'Authenticator apps are more secure than SMS because they are not vulnerable to SIM swapping attacks.',
      'phishing_resistance': 'Hardware security keys using FIDO2/WebAuthn are the most secure as they verify the website domain before authenticating.'
    };
    return explanations[step.id] || '';
  };

  if (isCompleted) {
    const maxScore = mfaSteps.reduce((sum, step) => sum + step.content.points, 0);
    const percentage = Math.round((score / maxScore) * 100);
    
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="glass border-cyan-400/30 text-center">
            <CardHeader>
              <div className="mx-auto w-20 h-20 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mb-6">
                <Lock className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-3xl font-space-grotesk font-bold text-white mb-4">
                MFA Gauntlet Complete! 🔐
              </CardTitle>
              <CardDescription className="text-xl text-gray-300">
                You've mastered multi-factor authentication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-cyan-500/10 rounded-lg p-4 border border-cyan-400/30">
                  <div className="text-2xl font-bold text-cyan-400">{score}</div>
                  <p className="text-gray-300">Points Earned</p>
                </div>
                <div className="bg-green-500/10 rounded-lg p-4 border border-green-400/30">
                  <div className="text-2xl font-bold text-green-400">{percentage}%</div>
                  <p className="text-gray-300">Score</p>
                </div>
                <div className="bg-purple-500/10 rounded-lg p-4 border border-purple-400/30">
                  <div className="text-2xl font-bold text-purple-400">{mfaSteps.length}</div>
                  <p className="text-gray-300">Scenarios Completed</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => window.location.reload()} variant="outline" className="border-cyan-400/30 text-cyan-400">
                  Restart Module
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
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="mfa-gauntlet">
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
              🔐 The MFA Gauntlet
            </h1>
            <p className="text-gray-300">Step {currentStep + 1} of {mfaSteps.length}</p>
          </div>

          <div className="text-right">
            <div className="text-lg font-semibold text-cyan-400">
              Score: {score}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Progress</span>
            <span>{Math.round(((currentStep + 1) / mfaSteps.length) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / mfaSteps.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Current Step */}
        <Card className="glass border-cyan-400/30">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {currentMFAStep.icon}
            </div>
            <CardTitle className="text-2xl text-white mb-2">
              {currentMFAStep.title}
            </CardTitle>
            <CardDescription className="text-gray-300">
              {currentMFAStep.description}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Scenario */}
            <div className="bg-slate-800/50 rounded-lg p-6 border border-gray-700">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3 flex items-center">
                <QrCode className="mr-2 h-5 w-5" />
                Scenario
              </h3>
              <p className="text-gray-300">
                {currentMFAStep.content.scenario}
              </p>
            </div>

            {/* Question */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">
                {currentMFAStep.content.question}
              </h3>
              
              <div className="grid gap-3">
                {currentMFAStep.content.options.map((option, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="text-left p-4 h-auto border-gray-600 text-gray-300 hover:border-cyan-400 hover:bg-cyan-400/10 justify-start"
                    onClick={() => handleAnswer(index)}
                    data-testid={`mfa-option-${index}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full border-2 border-gray-500 flex items-center justify-center text-sm font-semibold">
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span>{option}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Points Available */}
            <div className="text-center">
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-400/30">
                {currentMFAStep.content.points} points available
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Educational Sidebar */}
        <Card className="glass border-cyan-400/30 mt-8">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Shield className="mr-2 h-5 w-5 text-cyan-400" />
              MFA Best Practices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-300">
              <div>
                <h4 className="font-semibold text-green-400 mb-3">✅ Do</h4>
                <ul className="space-y-2">
                  <li>• Use authenticator apps when possible</li>
                  <li>• Store backup codes securely</li>
                  <li>• Consider hardware security keys</li>
                  <li>• Enable MFA on critical accounts</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-red-400 mb-3">❌ Don't</h4>
                <ul className="space-y-2">
                  <li>• Rely only on SMS if other options exist</li>
                  <li>• Share backup codes with others</li>
                  <li>• Skip backup code storage</li>
                  <li>• Use the same device for all factors</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MFAGauntlet;