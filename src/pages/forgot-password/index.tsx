import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';

const ForgotPassword = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email && !phone) {
      setError('Please enter either email or phone number');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    setNewPassword('');

    try {
      const response = await axios.post('http://localhost:5000/api/password-reset/request', {
        email: email || undefined,
        phone: phone || undefined
      });

      if (response.data.newPassword) {
        setNewPassword(response.data.newPassword);
        setMessage(response.data.message);
        setShowPassword(true);
      }
    } catch (err: any) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to reset password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    const identifier = email || phone;
    if (!identifier) {
      setError('Please enter email or phone number first');
      return;
    }

    try {
      const response = await axios.get(`http://localhost:5000/api/password-reset/check/${identifier}`);
      
      if (response.data.canRequest) {
        setMessage('You can request a password reset now');
      } else {
        setError('You can use this option only once per day');
      }
    } catch (err: any) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to check status');
      }
    }
  };

  return (
    <>
      <Head>
        <title>Forgot Password - Internshala Clone</title>
        <meta name="description" content="Reset your password using email or phone number" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Forgot Password</h1>
            <p className="text-gray-600">Reset your password using email or phone number</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Enter your email address"
              />
            </div>

            <div className="text-center text-gray-500">OR</div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Enter your phone number"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {message && !showPassword && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-600 text-sm">{message}</p>
              </div>
            )}

            {showPassword && newPassword && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm mb-2">{message}</p>
                <div className="bg-white rounded-lg p-3 border border-blue-300">
                  <p className="text-sm text-gray-600 mb-1">Your new password:</p>
                  <p className="text-xl font-mono font-bold text-blue-600">{newPassword}</p>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  This is a test environment. In production, the password would be sent via email/SMS.
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? 'Processing...' : 'Reset Password'}
              </button>
              
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={loading}
                className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Check Status
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              Back to Login
            </button>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-xs">
              <strong>Note:</strong> You can only request a password reset once per day for security reasons.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;
