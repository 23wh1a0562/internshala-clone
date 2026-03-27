import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

interface User {
  name: string;
  email: string;
  phone?: string;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  applications: number;
}

interface StripePaymentProps {
  plan: Plan;
  user: User;
  onSuccess: (result: any) => void;
  onError: (error: any) => void;
  setLoading: (loading: boolean) => void;
}

const StripePayment: React.FC<StripePaymentProps> = ({ plan, user, onSuccess, onError, setLoading }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      onError({ message: 'Card element not found' });
      setLoading(false);
      return;
    }

    const { error: paymentError, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
      billing_details: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });

    if (paymentError) {
      setError(paymentError.message || 'Payment failed');
      onError(paymentError);
      setLoading(false);
      return;
    }

    // Create payment intent on backend
    try {
      const response = await fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: plan.price,
          payment_method_id: paymentMethod.id,
          plan_id: plan.id,
          user_email: user.email,
        }),
      });

      const { client_secret } = await response.json();

      const { error: confirmError } = await stripe.confirmCardPayment(client_secret, {
        payment_method: paymentMethod.id,
      });

      if (confirmError) {
        setError(confirmError.message || 'Payment confirmation failed');
        onError(confirmError);
        setLoading(false);
        return;
      }

      onSuccess({
        success: true,
        paymentId: paymentMethod.id,
        subscription: {
          plan: plan.id,
          applications: plan.applications,
          applicationsUsed: 0,
          startDate: new Date().toISOString(),
          status: 'active',
          paymentId: paymentMethod.id
        }
      });
      setLoading(false);
    } catch (err) {
      setError('Payment processing failed');
      onError(err);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white p-4 rounded-lg border">
        <h4 className="text-lg font-semibold mb-4">Payment Details</h4>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Information
          </label>
          <div className="border rounded-lg p-3 bg-gray-50">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!stripe}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Pay ₹{plan.price / 100}
        </button>
      </div>
    </form>
  );
};

export default StripePayment;
