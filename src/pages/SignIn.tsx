import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock } from 'lucide-react';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signIn(email, password);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-workspace admin-login">
      <div className="admin-login-card">
        <div className="flex justify-center mb-6">
          <div className="admin-login-icon">
            <Lock size={32} className="text-brand-dark" />
          </div>
        </div>
        
        <h1 className="admin-page-title mb-2 text-center">
          Admin Login
        </h1>
        <p className="text-center text-gray-500 text-sm mb-8">Access the restricted management portal</p>
        
        {error && (
          <div role="alert" className="bg-red-50 text-red-600 p-4 text-sm mb-6 border border-red-100 rounded-lg font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2" htmlFor="admin-email">
              Email Address
            </label>
            <input 
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/20 outline-none transition-all"
              placeholder="Enter admin email"
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2" htmlFor="admin-password">
              Password
            </label>
            <input 
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/20 outline-none transition-all"
              placeholder="Enter admin password"
              required
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-dark text-white font-bold text-sm px-6 py-4 uppercase tracking-widest hover:bg-black transition-colors mt-8 rounded-lg shadow-md disabled:opacity-50"
          >
            {isLoading ? 'Authenticating...' : 'Authenticate'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SignIn;
