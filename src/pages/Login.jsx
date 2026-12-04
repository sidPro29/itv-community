import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Key, Phone, ShieldCheck } from 'lucide-react';
import UpgradeCommunity from './UpgradeCommunity';

export default function Login() {
  const { login, signup, verify2FA, API_URL } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formCardRef = useRef(null);

  const [mode, setMode] = useState(() => (searchParams.get('mode') === 'signup' ? 'signup' : 'login')); // 'login' | 'signup'
  const [step, setStep] = useState(1); // 1: Form, 2: 2FA Code
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  // Forgot / Reset Password States
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    const m = searchParams.get('mode');
    if (m === 'signup') setMode('signup');
    else if (m === 'login') setMode('login');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        await signup(mobile, email, password);
        // Second page after signup is always Community Plans
        navigate('/upgrade');
        return;
      }

      const res = await login(email, password);
      if (res && res.requires2FA) {
        setStep(2);
      } else {
        // Proceed to Home only if user has an active Community plan; otherwise go to Plans page
        if (res?.meData?.isSubscribed) {
          navigate('/');
        } else {
          navigate('/upgrade');
        }
      }
    } catch (err) {
      setError(err.message || (mode === 'signup' ? 'Signup failed. Please try again.' : 'Login failed. Please check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const meData = await verify2FA(email, code);
      if (meData && meData.isSubscribed) {
        navigate('/');
      } else {
        navigate('/upgrade');
      }
    } catch (err) {
      setError(err.message || 'Verification failed. Invalid code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetOTP = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.msg || 'Failed to send reset verification code');
      }
      setSuccessMsg(data.msg || 'Verification code sent to your email address.');
      setForgotStep(2);
    } catch (err) {
      setError(err.message || 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail, code: resetCode, newPassword })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.msg || 'Failed to reset password');
      }
      setSuccessMsg(data.msg || 'Password reset successfully! Please sign in.');
      setIsForgotMode(false);
      setMode('login');
      setEmail(resetEmail);
      setPassword('');
      setResetCode('');
      setNewPassword('');
      setForgotStep(1);
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px'
    }}>
      <div ref={formCardRef} className="glass-panel" style={{
        maxWidth: '440px',
        width: '100%',
        padding: '40px 32px',
        borderRadius: '24px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🚀</div>
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.8rem',
            fontWeight: 800,
            marginBottom: '8px'
          }}>
            {isForgotMode
              ? (forgotStep === 1 ? 'Reset Password' : 'Verify Reset OTP')
              : step === 2
              ? '2FA Security Check'
              : mode === 'signup'
              ? 'Create Space Community Account'
              : 'Space Community Login'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {isForgotMode
              ? (forgotStep === 1
                ? 'Enter your email address to receive a 6-digit password reset code.'
                : `Enter the 6-digit code sent to ${resetEmail} and set a new password.`)
              : step === 2
              ? `Enter the 6-digit verification code sent to ${email}`
              : mode === 'signup'
              ? 'Sign up directly with your mobile number, email & password. Works across both Community & Interplanetary TV.'
              : 'Sign in with your Space Community or Interplanetary TV account credentials.'}
          </p>
        </div>

        {/* Sign In / Sign Up Mode Switcher */}
        {!isForgotMode && step === 1 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-glass)',
            borderRadius: '14px',
            padding: '4px',
            marginBottom: '24px'
          }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              style={{
                padding: '10px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.9rem',
                background: mode === 'login' ? 'linear-gradient(135deg, #00f2fe, #007aff)' : 'transparent',
                color: mode === 'login' ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); }}
              style={{
                padding: '10px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.9rem',
                background: mode === 'signup' ? 'linear-gradient(135deg, #00f2fe, #007aff)' : 'transparent',
                color: mode === 'signup' ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              Sign Up
            </button>
          </div>
        )}

        {infoMsg && (
          <div style={{
            background: 'rgba(0, 242, 254, 0.12)',
            border: '1px solid rgba(0, 242, 254, 0.35)',
            color: '#00f2fe',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {infoMsg}
          </div>
        )}

        {successMsg && (
          <div style={{
            background: 'rgba(56, 239, 125, 0.14)',
            border: '1px solid rgba(56, 239, 125, 0.35)',
            color: '#38ef7d',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {successMsg}
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(255, 77, 77, 0.15)',
            border: '1px solid rgba(255, 77, 77, 0.3)',
            color: '#ff4d4d',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {isForgotMode ? (
          forgotStep === 1 ? (
            <form onSubmit={handleSendResetOTP}>
              <div className="form-group">
                <label><Mail size={14} style={{ display: 'inline', marginRight: 6 }} /> Email Address</label>
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="name@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', marginTop: '10px' }}
              >
                {loading ? 'Sending Reset Code...' : 'Send Reset Code'}
              </button>

              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', marginTop: '10px', fontSize: '0.85rem' }}
                onClick={() => { setIsForgotMode(false); setError(null); setSuccessMsg(null); }}
              >
                Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPasswordSubmit}>
              <div className="form-group">
                <label><ShieldCheck size={14} style={{ display: 'inline', marginRight: 6 }} /> 6-Digit Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  className="form-input"
                  style={{ letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem', fontWeight: 800 }}
                  placeholder="123456"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label><Key size={14} style={{ display: 'inline', marginRight: 6 }} /> New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-input"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', marginTop: '10px' }}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', marginTop: '10px', fontSize: '0.85rem' }}
                onClick={() => { setForgotStep(1); setError(null); }}
              >
                Resend / Change Email
              </button>
            </form>
          )
        ) : step === 1 && (
          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="form-group">
                <label><Phone size={14} style={{ display: 'inline', marginRight: 6 }} /> Mobile Number</label>
                <input 
                  type="tel"
                  required
                  className="form-input"
                  placeholder="+1 555 012 3456"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label><Mail size={14} style={{ display: 'inline', marginRight: 6 }} /> Email Address</label>
              <input 
                type="email"
                required
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label><Key size={14} style={{ display: 'inline', marginRight: 6 }} /> Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotMode(true);
                      setResetEmail(email);
                      setForgotStep(1);
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#00f2fe',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <input 
                type="password"
                required
                minLength={mode === 'signup' ? 6 : undefined}
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '10px' }}
            >
              {loading
                ? (mode === 'signup' ? 'Creating Account...' : 'Authenticating...')
                : (mode === 'signup' ? 'Sign Up & Choose Plan' : 'Sign In to Community')}
            </button>
          </form>
        )}

        {!isForgotMode && step === 2 && (
          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label><ShieldCheck size={14} style={{ display: 'inline', marginRight: 6 }} /> 6-Digit Code</label>
              <input 
                type="text"
                required
                maxLength={6}
                className="form-input"
                style={{ letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem', fontWeight: 800 }}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '10px' }}
            >
              {loading ? 'Verifying Code...' : 'Verify & Enter Community'}
            </button>

            <button 
              type="button" 
              className="btn-secondary" 
              style={{ width: '100%', marginTop: '10px', fontSize: '0.85rem' }}
              onClick={() => setStep(1)}
            >
              Back to Login
            </button>
          </form>
        )}

      </div>

      {/* Show Community Plans below Signup Form when Sign Up is selected */}
      {!isForgotMode && step === 1 && mode === 'signup' && (
        <div style={{ width: '100%', marginTop: '20px' }}>
          <UpgradeCommunity
            embedded={true}
            onGuestSelect={(tier) => {
              setInfoMsg(`Complete your account registration above to subscribe to ${tier.title}.`);
              formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          />
        </div>
      )}
    </div>
  );
}
