import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../App';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Target, Shield, CheckCircle, X, Building } from 'lucide-react';
import { toast } from 'sonner';

const BECAwareness = () => {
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
            <h1 className="text-2xl font-space-grotesk font-bold text-white">🎯 BEC & Whaling Defense</h1>
            <p className="text-gray-300">Business Email Security</p>
          </div>
          <div></div>
        </div>
        
        <Card className="glass border-cyan-400/30 text-center">
          <CardHeader>
            <Building className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <CardTitle className="text-2xl text-white">Business Email Compromise Training</CardTitle>
            <CardDescription className="text-gray-300">Learn to defend against executive impersonation and BEC attacks</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300 mb-6">This advanced business simulation is coming soon! Practice identifying executive impersonation and business email compromise attacks.</p>
            <Button onClick={() => navigate('/modules')} className="cyber-button">
              Back to Modules
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BECAwareness;