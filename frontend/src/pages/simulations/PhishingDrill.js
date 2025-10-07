import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../App';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { 
  Mail, 
  AlertTriangle, 
  CheckCircle, 
  X, 
  Flag, 
  Eye,
  ArrowLeft,
  Trash2,
  ExternalLink,
  Shield,
  Target
} from 'lucide-react';
import { toast } from 'sonner';

const PhishingDrill = () => {
  const { API } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalEmails] = useState(8);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastAction, setLastAction] = useState(null);
  const [completedEmails, setCompletedEmails] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  // Sample phishing emails with realistic content
  const emails = [
    {
      id: 1,
      sender: "security@paypal.com",
      subject: "Your PayPal Account Has Been Limited",
      preview: "We've noticed some unusual activity on your account...",
      content: "Dear Customer,\n\nWe've detected suspicious activity on your PayPal account. To protect your funds, we've temporarily limited your account access.\n\nClick here to verify your identity: http://paypal-security-center.com/verify\n\nFailure to verify within 24 hours will result in permanent account suspension.\n\nBest regards,\nPayPal Security Team",
      isPhishing: true,
      redFlags: ["Suspicious URL (not paypal.com)", "Urgent language", "Generic greeting"],
      feedback: "This is a phishing email! The URL doesn't match PayPal's official domain. PayPal never asks for verification through email links."
    },
    {
      id: 2,
      sender: "notifications@linkedin.com",
      subject: "You have 5 new profile views",
      preview: "Sarah Johnson and 4 others viewed your profile...",
      content: "Hi there,\n\nYour LinkedIn profile has been getting attention! You have 5 new profile views this week.\n\nSarah Johnson, Marketing Manager at TechCorp\nMike Chen, Software Engineer\nAnd 3 others...\n\nView your full analytics at linkedin.com/analytics\n\nBest,\nLinkedIn Team",
      isPhishing: false,
      feedback: "This appears to be a legitimate LinkedIn notification. The content is informational and doesn't ask for sensitive actions."
    },
    {
      id: 3,
      sender: "support@microsoft.com",
      subject: "Windows Security Alert - Immediate Action Required",
      preview: "Your computer has been infected with malware...",
      content: "WARNING: SECURITY BREACH DETECTED\n\nYour Windows computer (IP: 192.168.1.1) has been infected with Trojan.Win32.Malware.\n\nImmediate action required:\n1. Do NOT turn off your computer\n2. Call our support line: 1-800-FAKE-NUM\n3. Download our security tool: windows-security-fix.exe\n\nYour files will be encrypted in 2 hours if not resolved.\n\nMicrosoft Security Team",
      isPhishing: true,
      redFlags: ["Fake phone number", "Malicious download", "Scare tactics", "Not from official Microsoft domain"],
      feedback: "This is a classic tech support scam! Microsoft never sends urgent security warnings via email or asks you to call phone numbers."
    },
    {
      id: 4,
      sender: "billing@spotify.com",
      subject: "Your Premium subscription renewal",
      preview: "Your Spotify Premium will renew on March 15th...",
      content: "Hi Music Lover,\n\nThis is a reminder that your Spotify Premium subscription will automatically renew on March 15th, 2024 for $9.99.\n\nPayment method: •••• 1234\n\nTo manage your subscription, visit spotify.com/account\n\nThanks for choosing Spotify!\nThe Spotify Team",
      isPhishing: false,
      feedback: "This looks like a legitimate subscription reminder from Spotify with realistic details and proper branding."
    },
    {
      id: 5,
      sender: "amazon-security@amazn.com",
      subject: "Suspicious sign-in attempt blocked",
      preview: "We blocked a sign-in attempt from an unrecognized device...",
      content: "Hello,\n\nWe noticed a suspicious sign-in attempt to your Amazon account from:\nLocation: Nigeria\nDevice: Unknown Android device\nTime: Today, 3:47 AM\n\nWe've blocked this attempt. If this was you, please confirm by clicking:\nhttps://amazon-security-check.net/confirm\n\nIf not, your account may be compromised.\n\nAmazon Security",
      isPhishing: true,
      redFlags: ["Misspelled domain (amazn.com)", "Suspicious URL", "Foreign location to create urgency"],
      feedback: "Phishing attempt! The sender domain is misspelled and the URL is fake. Amazon's real domain is amazon.com."
    },
    {
      id: 6,
      sender: "team@slack.com",
      subject: "New message from your workspace",
      preview: "You have a new message in #general channel...",
      content: "You have new activity in your Digital Shield Academy workspace:\n\n#general channel:\nJohn: 'Great job on the security training everyone!'\nSarah: 'Thanks! The phishing simulation was eye-opening'\n\nOpen Slack to view all messages.\n\nThe Slack Team",
      isPhishing: false,
      feedback: "This appears to be a legitimate Slack notification about workspace activity. No suspicious requests or links."
    },
    {
      id: 7,
      sender: "noreply@apple.com",
      subject: "Your Apple ID has been disabled",
      preview: "Your Apple ID was disabled due to security concerns...",
      content: "Dear Apple Customer,\n\nYour Apple ID (user@email.com) has been disabled due to suspicious activity detected on your account.\n\nTo reactivate your Apple ID, please verify your information:\n• Full Name\n• Date of Birth  \n• Last 4 digits of credit card\n\nClick here to verify: apple-id-verification.security-center.com\n\nApple Support Team",
      isPhishing: true,
      redFlags: ["Fake Apple domain", "Requests personal information", "Suspicious verification URL"],
      feedback: "This is phishing! Apple never asks for personal information via email. The domain is fake and requesting sensitive data."
    },
    {
      id: 8,
      sender: "updates@github.com",
      subject: "Security advisory: Update your dependencies",
      preview: "We've identified vulnerabilities in your project dependencies...",
      content: "Hello Developer,\n\nWe've identified potential security vulnerabilities in dependencies for your repository 'digital-shield-academy'.\n\nAffected packages:\n• lodash (< 4.17.21)\n• axios (< 0.21.2)\n\nRecommended actions:\n1. Run 'npm audit fix'\n2. Review the security advisory\n\nView details: github.com/your-repo/security\n\nGitHub Security Team",
      isPhishing: false,
      feedback: "This looks like a legitimate GitHub security advisory. It provides specific technical information and proper links."
    }
  ];

  const currentEmail = emails[currentEmailIndex];

  const handleEmailAction = async (action, isCorrect) => {
    const points = isCorrect ? 15 : -5;
    const newScore = Math.max(0, score + points);
    
    setScore(newScore);
    setLastAction({ action, isCorrect, points });
    setShowFeedback(true);
    
    // Track completion
    const newCompleted = [...completedEmails, currentEmailIndex];
    setCompletedEmails(newCompleted);

    // Submit result to backend
    try {
      await axios.post(`${API}/simulation/result`, {
        user_id: "current_user", // Will be handled by backend auth
        module_id: "phishing_drill",
        action: action,
        is_correct: isCorrect,
        points_earned: isCorrect ? 15 : 0,
        feedback: currentEmail.feedback
      });
    } catch (error) {
      console.error('Failed to submit result:', error);
    }

    // Check if simulation is complete
    if (newCompleted.length === totalEmails) {
      setTimeout(() => {
        setIsCompleted(true);
        toast.success(`Simulation complete! Final score: ${newScore}/${totalEmails * 15}`);
      }, 2000);
    }
  };

  const nextEmail = () => {
    if (currentEmailIndex < emails.length - 1) {
      setCurrentEmailIndex(currentEmailIndex + 1);
      setShowFeedback(false);
      setLastAction(null);
    }
  };

  const restartSimulation = () => {
    setCurrentEmailIndex(0);
    setScore(0);
    setShowFeedback(false);
    setLastAction(null);
    setCompletedEmails([]);
    setIsCompleted(false);
  };

  if (isCompleted) {
    const finalScore = score;
    const maxScore = totalEmails * 15;
    const percentage = Math.round((finalScore / maxScore) * 100);
    
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="glass border-cyan-400/30 text-center">
            <CardHeader>
              <div className="mx-auto w-20 h-20 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center mb-6">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-3xl font-space-grotesk font-bold text-white mb-4">
                Phishing Drill Complete! 🎯
              </CardTitle>
              <CardDescription className="text-xl text-gray-300">
                You've completed the email security simulation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-cyan-500/10 rounded-lg p-4 border border-cyan-400/30">
                  <div className="text-2xl font-bold text-cyan-400">{finalScore}</div>
                  <p className="text-gray-300">Points Earned</p>
                </div>
                <div className="bg-emerald-500/10 rounded-lg p-4 border border-emerald-400/30">
                  <div className="text-2xl font-bold text-emerald-400">{percentage}%</div>
                  <p className="text-gray-300">Accuracy Rate</p>
                </div>
                <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-400/30">
                  <div className="text-2xl font-bold text-yellow-400">{totalEmails}</div>
                  <p className="text-gray-300">Emails Analyzed</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={restartSimulation} variant="outline" className="border-cyan-400/30 text-cyan-400">
                  Try Again
                </Button>
                <Button onClick={() => navigate('/modules')} className="cyber-button">
                  Back to Modules
                </Button>
                <Button onClick={() => navigate('/dashboard')} variant="outline" className="border-emerald-400/30 text-emerald-400">
                  View Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="phishing-drill">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/modules')}
            className="text-gray-300 hover:text-white"
            data-testid="back-to-modules"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Modules
          </Button>
          
          <div className="text-center">
            <h1 className="text-2xl font-space-grotesk font-bold text-white">
              📧 The Phishing Drill
            </h1>
            <p className="text-gray-300">Email {currentEmailIndex + 1} of {totalEmails}</p>
          </div>

          <div className="text-right">
            <div className="text-lg font-semibold text-cyan-400" data-testid="current-score">
              Score: {score}
            </div>
            <div className="text-sm text-gray-400">
              Progress: {Math.round(((currentEmailIndex + 1) / totalEmails) * 100)}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Email Inbox Simulation */}
          <div className="lg:col-span-2">
            <Card className="glass border-cyan-400/30 h-fit">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-cyan-400/20">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-cyan-400" />
                  <CardTitle className="text-white">Email Inbox</CardTitle>
                  <Badge variant="outline" className="border-cyan-400/30 text-cyan-400">
                    Simulation Mode
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                {/* Email Header */}
                <div className="p-6 border-b border-gray-700">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm text-gray-400">From:</span>
                        <span className="text-white font-medium">{currentEmail.sender}</span>
                        <div className="flex space-x-1">
                          <Eye className="h-4 w-4 text-gray-400 cursor-pointer hover:text-cyan-400" title="Inspect sender" />
                          <ExternalLink className="h-4 w-4 text-gray-400 cursor-pointer hover:text-cyan-400" title="Check links" />
                        </div>
                      </div>
                      <h2 className="text-xl font-semibold text-white mb-2">
                        {currentEmail.subject}
                      </h2>
                      <p className="text-gray-400 text-sm">{currentEmail.preview}</p>
                    </div>
                  </div>
                </div>

                {/* Email Content */}
                <div className="p-6">
                  <div className="bg-slate-800/50 rounded-lg p-6 border border-gray-700">
                    <pre className="whitespace-pre-wrap text-gray-300 font-sans leading-relaxed">
                      {currentEmail.content}
                    </pre>
                  </div>
                </div>

                {/* Action Buttons */}
                {!showFeedback && (
                  <div className="p-6 bg-slate-800/30 border-t border-gray-700">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        onClick={() => handleEmailAction('mark_safe', !currentEmail.isPhishing)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        data-testid="mark-safe-btn"
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Mark as Safe
                      </Button>
                      <Button 
                        onClick={() => handleEmailAction('report_phishing', currentEmail.isPhishing)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                        data-testid="report-phishing-btn"
                      >
                        <Flag className="mr-2 h-4 w-4" />
                        Report Phishing
                      </Button>
                      <Button 
                        onClick={() => handleEmailAction('delete', currentEmail.isPhishing)}
                        variant="outline"
                        className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                        data-testid="delete-btn"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                )}

                {/* Feedback */}
                {showFeedback && (
                  <div className="p-6 bg-slate-800/30 border-t border-gray-700">
                    <Alert className={`mb-4 ${lastAction.isCorrect ? 'border-emerald-400/30 bg-emerald-400/10' : 'border-red-400/30 bg-red-400/10'}`}>
                      <div className="flex items-center">
                        {lastAction.isCorrect ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <X className="h-4 w-4 text-red-400" />
                        )}
                        <div className="ml-3">
                          <h4 className={`font-semibold ${lastAction.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                            {lastAction.isCorrect ? 'Correct!' : 'Incorrect!'}
                          </h4>
                          <AlertDescription className={`${lastAction.isCorrect ? 'text-emerald-300' : 'text-red-300'}`}>
                            {lastAction.isCorrect ? `+${lastAction.points} points` : `${lastAction.points} points`}
                          </AlertDescription>
                        </div>
                      </div>
                    </Alert>

                    <div className="bg-slate-900/50 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-cyan-400 mb-2">📚 Learning Point:</h4>
                      <p className="text-gray-300 text-sm">{currentEmail.feedback}</p>
                      
                      {currentEmail.isPhishing && (
                        <div className="mt-3">
                          <h5 className="text-red-400 font-medium mb-1">🚩 Red Flags:</h5>
                          <ul className="text-gray-300 text-xs space-y-1">
                            {currentEmail.redFlags?.map((flag, index) => (
                              <li key={index}>• {flag}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {currentEmailIndex < emails.length - 1 ? (
                      <Button onClick={nextEmail} className="w-full cyber-button" data-testid="next-email-btn">
                        Next Email
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => setIsCompleted(true)} 
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                        data-testid="complete-simulation-btn"
                      >
                        Complete Simulation
                        <Target className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress */}
            <Card className="glass border-cyan-400/30">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Target className="mr-2 h-5 w-5 text-cyan-400" />
                  Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Emails Processed</span>
                    <span className="text-cyan-400">{completedEmails.length}/{totalEmails}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(completedEmails.length / totalEmails) * 100}%` }}
                    ></div>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-700">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Current Score</span>
                      <span className="text-cyan-400 font-semibold">{score} pts</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="glass border-yellow-400/30">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Shield className="mr-2 h-5 w-5 text-yellow-400" />
                  Security Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Check sender domain carefully for misspellings</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Hover over links to see actual URLs</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Be suspicious of urgent language</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Verify requests through official channels</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhishingDrill;