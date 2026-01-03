
import React, { useState } from 'react';
import { User, Organization, PlanType } from '../types';

interface AuthViewProps {
  onLogin: (user: User, org: Organization) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleDemoLogin = () => {
    const userId = Math.random().toString(36).substring(7);
    const orgId = 'org_' + Math.random().toString(36).substring(7);
    
    const user: User = {
      id: userId,
      name: email.split('@')[0] || 'Demo User',
      email: email || 'demo@finsure.ai',
      organizationId: orgId,
      planType: PlanType.PRO,
      createdAt: Date.now()
    };

    const org: Organization = {
      id: orgId,
      name: 'Default Workspace',
      ownerId: userId,
      createdAt: Date.now()
    };

    onLogin(user, org);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-8 md:p-12">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-indigo-200 mb-6">
              <i className="fas fa-shield-halved"></i>
            </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">FinSure</h1>
            <p className="text-slate-500">Intelligent bank statement parsing for pros.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input 
                type="email" 
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            <button 
              onClick={handleDemoLogin}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 hover:-translate-y-0.5 active:scale-95"
            >
              Sign In
            </button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-400">Or continue with</span>
              </div>
            </div>

            <button 
              onClick={handleDemoLogin}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-all"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              Sign in with Google
            </button>
          </div>
        </div>
        <div className="p-6 bg-slate-50 text-center border-t border-slate-100">
           <p className="text-sm text-slate-500">
             Don't have an account? <span className="text-indigo-600 font-bold cursor-pointer hover:underline">Start Free Trial</span>
           </p>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
