import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Sprout, Check, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 1: Verify Email & Phone
  async function handleVerify(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/verify-identity', { email, phone });
      toast.success('Identity verified');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Verification failed. Check your details.');
    } finally {
      setLoading(false);
    }
  }

  // Step 2: Set New Password
  async function handleReset(e) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, phone, new_password: newPassword });
      toast.success('Password reset successfully! Please log in.');
      nav('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="card max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        
        {/* Stepper Header */}
        <div className="flex items-center justify-center gap-4 mb-8 relative">
          
          {/* Step 1 Indicator */}
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors duration-300 ${step === 1 ? 'bg-forest text-white' : 'bg-fresh text-white'}`}>
              {step === 1 ? '1' : <Check size={20} />}
            </div>
            <span className={`text-xs mt-2 font-semibold transition-colors duration-300 ${step === 1 ? 'text-forest' : 'text-fresh'}`}>
              VERIFY EMAIL
            </span>
          </div>
          
          {/* Divider Line */}
          <div className={`w-16 h-[2px] mb-4 transition-colors duration-300 ${step === 2 ? 'bg-fresh' : 'bg-gray-200'}`}></div>
          
          {/* Step 2 Indicator */}
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors duration-300 ${step === 2 ? 'bg-forest text-white' : 'bg-gray-100 text-gray-400'}`}>
              2
            </div>
            <span className={`text-xs mt-2 font-semibold transition-colors duration-300 ${step === 2 ? 'text-forest' : 'text-gray-400'}`}>
              NEW PASSWORD
            </span>
          </div>
          
        </div>

        {/* Step 1 Form */}
        {step === 1 ? (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-charcoal mb-2">Forgot Password?</h2>
            <p className="text-sm text-center text-gray-500 mb-6">Enter your registered email and phone number to verify your identity.</p>
            
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <input className="input" type="email" required placeholder="you@example.com"
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input className="input" type="tel" required placeholder="e.g. 0541234567"
                  value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              
              <button className="btn-primary w-full py-3 mt-4" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify Identity'}
              </button>
            </form>
          </div>
        ) : (
          
          /* Step 2 Form */
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-charcoal mb-2">Set New Password</h2>
            <p className="text-sm text-center text-gray-500 mb-6">
              Resetting password for <span className="font-semibold text-forest">{email}</span>
            </p>
            
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="label">New Password</label>
                <input className="input" type="password" required placeholder="Min. 6 characters"
                  value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input className="input" type="password" required placeholder="Repeat your new password"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              </div>
              
              <button className="btn-primary w-full py-3 mt-4" disabled={loading}>
                {loading ? 'Saving...' : 'Save New Password'}
              </button>
            </form>
          </div>
        )}

        {/* Footer Link */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-forest font-medium transition-colors">
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
}