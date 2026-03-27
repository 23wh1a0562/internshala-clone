import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';
import { useSelector } from 'react-redux';
import { selectuser } from '@/Feature/Userslice';

interface Subscription {
  plan: string;
  applications: number;
  applicationsUsed: number;
  startDate: string;
  status: string;
  paymentId: string;
}

const Dashboard = () => {
  const router = useRouter();
  const user = useSelector(selectuser);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setSubscription(parsedUser.subscription || null);
    }
  }, []);

  const handleCancelSubscription = async () => {
    if (!user?.email) {
      alert('Please login to manage subscription');
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/payment/cancel', {
        email: user.email
      });

      // Update user data
      const updatedUser = {
        ...user,
        subscription: null
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setSubscription(null);
      setLoading(false);
      alert('Subscription cancelled successfully');
      
    } catch (err: any) {
      console.error('Cancel subscription error:', err);
      alert('Failed to cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  const getApplicationsRemaining = () => {
    if (!subscription) return 0;
    
    if (subscription.applications === -1) {
      return 'Unlimited';
    }
    
    return Math.max(0, subscription.applications - (subscription.applicationsUsed || 0));
  };

  const getPlanName = (planId: string) => {
    const plans: { [key: string]: string } = {
      free: 'Free Plan',
      bronze: 'Bronze Plan',
      silver: 'Silver Plan',
      gold: 'Gold Plan'
    };
    return plans[planId] || planId;
  };

  return (
    <>
      <Head>
        <title>Dashboard - Internshala Clone</title>
        <meta name="description" content="Manage your internship applications and subscription" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome to Your Dashboard
            </h1>
            <p className="text-gray-600">
              Manage your internship applications and subscription
            </p>
          </div>

          {/* User Info */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-20 h-20 rounded-full bg-gray-300 border-2 border-gray-200 flex items-center justify-center">
                {user?.photo ? (
                  <img
                    src={user.photo.startsWith('http') ? user.photo : `http://localhost:5000${user.photo}`}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-2xl">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {user?.name || 'User'}
                  </h2>
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Subscription Status */}
            {subscription && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow-md p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    Your Subscription
                  </h3>
                  <button
                    onClick={handleCancelSubscription}
                    disabled={loading}
                    className="text-red-600 hover:text-red-700 font-medium"
                  >
                    {loading ? 'Cancelling...' : 'Cancel Subscription'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-700">Current Plan</h4>
                    <p className="text-2xl font-bold text-green-600">
                      {getPlanName(subscription.plan)}
                    </p>
                    <p className="text-gray-600">
                      ₹{subscription.plan === 'free' ? '0' : 
                        subscription.plan === 'bronze' ? '100' : 
                        subscription.plan === 'silver' ? '300' : '1000'}/month
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-700">Applications Used</h4>
                    <p className="text-2xl font-bold text-blue-600">
                      {subscription.applicationsUsed} / {getApplicationsRemaining()}
                    </p>
                    <p className="text-gray-600">
                      {subscription.applications === -1 ? 'Unlimited' : 'Remaining this month'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-700">Start Date</h4>
                    <p className="text-lg text-gray-800">
                      {new Date(subscription.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-700">Payment ID</h4>
                    <p className="text-lg font-mono text-gray-800">
                      {subscription.paymentId}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* No Subscription */}
            {!subscription && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg shadow-md p-6 mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  No Active Subscription
                </h3>
                <p className="text-gray-600 mb-4">
                  You're currently on the Free Plan. Upgrade to unlock more features!
                </p>
                <div className="text-center">
                  <button
                    onClick={() => router.push('/subscription')}
                    className="bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Upgrade Your Plan
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/internship')}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700"
                >
                  Browse Internships
                </button>
                <button
                  onClick={() => router.push('/subscription')}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700"
                >
                  Manage Subscription
                </button>
                <button
                  onClick={() => router.push('/profile')}
                  className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
