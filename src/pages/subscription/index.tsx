import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
// import { STRIPE_CONFIG } from '../config/stripe';
// import StripePayment from '../components/StripePayment';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

interface Plan {
  id: string;
  name: string;
  price: number;
  applications: number;
  description: string;
  popular?: boolean;
}

const SubscriptionPlans = () => {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState<any>(null);
  const [isPaymentAllowed, setIsPaymentAllowed] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [showStripePayment, setShowStripePayment] = useState(false);

  // Handle payment success
  const handlePaymentSuccess = async (result: any) => {
    try {
      // Update user subscription
      const updatedUser = {
        ...user,
        subscription: result.subscription
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      // Send to backend
      await axios.post('http://localhost:5000/api/payment/subscribe', {
        planId: result.subscription.plan,
        email: user.email,
        paymentId: result.paymentId
      });

      setLoading(false);
      setShowStripePayment(false);
      alert(`Successfully subscribed to ${selectedPlan?.name}! Payment ID: ${result.paymentId}`);
      router.push('/dashboard');
      
    } catch (err: unknown) {
      console.error('Payment success handling error:', err);
      setError('Payment verification failed');
      setLoading(false);
    }
  };

  // Handle payment error
  const handlePaymentError = (error: string) => {
    setError(error);
    setLoading(false);
  };

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Free Plan',
      price: 0,
      applications: 1,
      description: 'Perfect for getting started'
    },
    {
      id: 'bronze',
      name: 'Bronze Plan',
      price: 10000, // ₹100 = 10000 cents
      applications: 3,
      description: 'Great for active job seekers',
      popular: true
    },
    {
      id: 'silver',
      name: 'Silver Plan',
      price: 30000, // ₹300 = 30000 cents
      applications: 5,
      description: 'Ideal for serious applicants'
    },
    {
      id: 'gold',
      name: 'Gold Plan',
      price: 100000, // ₹1000 = 100000 cents
      applications: -1,
      description: 'Unlimited applications'
    }
  ];

  // Payment window disabled for testing
  useEffect(() => {
    setIsPaymentAllowed(true); // Always allow payments for testing
    setTimeRemaining('Payment window open'); // Show as always available
  }, []);

  // Fetch user data
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleSubscribe = async (plan: Plan) => {
    if (!user) {
      setError('Please login to subscribe');
      return;
    }

    setSelectedPlan(plan);
    setLoading(true);
    setError('');

    try {
      if (plan.price === 0) {
        // Free plan - direct subscription
        const updatedUser = {
          ...user,
          subscription: {
            plan: plan.id,
            applications: plan.applications,
            applicationsUsed: 0,
            startDate: new Date().toISOString(),
            status: 'active',
            paymentId: 'free_plan_' + Date.now()
          }
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);

        setLoading(false);
        alert(`Successfully subscribed to ${plan.name}!`);
        router.push('/dashboard');
        return;
      }

      // Show Stripe payment form for paid plans
      setShowStripePayment(true);
      setSelectedPlan(plan);

      // Stripe payment will be handled by the StripePayment component

    } catch (err: unknown) {
      setError((err as Error).message || 'Payment failed');
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Subscription Plans - Internshala Clone</title>
        <meta name="description" content="Choose the perfect subscription plan for your internship applications" />
      </Head>

      <Elements stripe={stripePromise}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4">
          <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Choose Your Perfect Plan
            </h1>
            <p className="text-xl text-gray-600">
              Unlock unlimited opportunities with our premium subscription plans
            </p>
            
            {/* Payment Window Status */}
            <div className={`mt-6 p-4 rounded-lg ${
              isPaymentAllowed 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <p className={`font-medium ${
                isPaymentAllowed ? 'text-green-800' : 'text-red-800'
              }`}>
                {isPaymentAllowed 
                  ? '✅ Payment Window Open' 
                  : `❌ Payment Window Closed\nNext payment available in: ${timeRemaining}`
                }
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Payments are only allowed between 10:00 AM - 11:00 AM IST
              </p>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl shadow-lg p-8 border-2 transition-all duration-300 ${
                  plan.popular 
                    ? 'border-blue-500 transform scale-105' 
                    : 'border-gray-200 hover:border-blue-300'
                } ${
                  selectedPlan?.id === plan.id ? 'ring-4 ring-blue-500' : ''
                }`}
              >
                {plan.popular && (
                  <div className="bg-blue-500 text-white text-sm font-semibold px-3 py-1 rounded-full text-center mb-4">
                    MOST POPULAR
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {plan.name}
                  </h3>
                  <div className="text-4xl font-bold text-blue-600 mb-4">
                    ₹{plan.price}
                    <span className="text-lg text-gray-600 font-normal">/month</span>
                  </div>
                  <p className="text-gray-600 mb-4">
                    {plan.applications === -1 ? 'Unlimited' : `${plan.applications} applications`}
                  </p>
                  <p className="text-sm text-gray-500">
                    {plan.description}
                  </p>
                </div>

                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={loading || !isPaymentAllowed || (user?.subscription?.plan === plan.id)}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                    plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-gray-600 hover:bg-gray-700 text-white'
                  } ${
                    loading || !isPaymentAllowed || (user?.subscription?.plan === plan.id)
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:transform hover:scale-105'
                  }`}
                >
                  {loading && selectedPlan?.id === plan.id 
                    ? 'Processing...' 
                    : user?.subscription?.plan === plan.id 
                    ? 'Current Plan' 
                    : 'Subscribe Now'
                  }
                </button>
              </div>
            ))}
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600 text-center">{error}</p>
            </div>
          )}

          {/* Features Comparison */}
          <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">
              Compare Plans
            </h2>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="font-semibold text-gray-700">Features</div>
              {plans.map((plan) => (
                <div key={plan.id} className="text-center">
                  <div className="font-semibold text-gray-800 mb-2">{plan.name}</div>
                </div>
              ))}
            </div>
            
            <div className="grid md:grid-cols-4 gap-8 mt-4">
              <div className="text-gray-600">Monthly Applications</div>
              {plans.map((plan) => (
                <div key={plan.id} className="text-center">
                  {plan.applications === -1 ? (
                    <span className="text-green-600 font-semibold">✓ Unlimited</span>
                  ) : (
                    <span className="font-semibold">{plan.applications}</span>
                  )}
                </div>
              ))}
            </div>
            
            <div className="grid md:grid-cols-4 gap-8 mt-4">
              <div className="text-gray-600">Price</div>
              {plans.map((plan) => (
                <div key={plan.id} className="text-center">
                  <span className="font-bold text-blue-600">₹{plan.price / 100}/month</span>
                </div>
              ))}
            </div>
          </div>
        </div>

    {/* Stripe Payment Modal */}
    {showStripePayment && selectedPlan && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <h3 className="text-2xl font-bold mb-4">Complete Payment</h3>
          <p className="text-gray-600 mb-6">
            Subscribe to {selectedPlan.name} for ₹{selectedPlan.price / 100}
          </p>
          
          <div className="p-4 border rounded-lg bg-blue-50">
              <p className="text-center text-gray-600 mb-4">
                Stripe payment component will be here
              </p>
              <div className="border rounded-lg p-3 mb-4 bg-white">
                <p className="text-sm text-gray-500 mb-2">Card Number</p>
                <div className="h-10 bg-gray-100 rounded"></div>
              </div>
              <button
                onClick={() => {
                  // Mock payment success for testing
                  handlePaymentSuccess({
                    success: true,
                    paymentId: 'stripe_' + Date.now(),
                    subscription: {
                      plan: selectedPlan.id,
                      applications: selectedPlan.applications,
                      applicationsUsed: 0,
                      startDate: new Date().toISOString(),
                      status: 'active',
                      paymentId: 'stripe_' + Date.now()
                    }
                  });
                }}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Pay ₹{selectedPlan.price / 100} (Stripe Mock)
              </button>
            </div>
          
          <button
            onClick={() => setShowStripePayment(false)}
            className="mt-4 w-full text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    )}
      </div>
        </Elements>
    </>
  );
};

export default SubscriptionPlans;
