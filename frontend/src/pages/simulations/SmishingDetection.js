import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../App';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Smartphone, Shield, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';

const SmishingDetection = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={() => navigate('/modules')} className="text-gray-300 hover:text-white">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Modules
          </Button>
          <div className="text-center">
            <h1 className="text-2xl font-space-grotesk font-bold text-white">📱 Smishing Detection</h1>
            <p className="text-gray-300">SMS Security Training</p>
          </div>
          <div></div>
        </div>
        
        <Card className="glass border-cyan-400/30 text-center">
          <CardHeader>
            <Smartphone className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
            <CardTitle className="text-2xl text-white">SMS Scam Detection Training</CardTitle>
            <CardDescription className="text-gray-300">Learn to identify malicious text messages</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300 mb-6">This simulation is coming soon! Practice identifying SMS scams and phishing attempts.</p>
            <Button onClick={() => navigate('/modules')} className="cyber-button">
              Back to Modules
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SmishingDetection;