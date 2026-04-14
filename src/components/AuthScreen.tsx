import React, { useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  facebookProvider,
  signInWithPopup, 
  db, 
  doc, 
  setDoc, 
  serverTimestamp,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from '../firebase';
import { LogIn, Mail, Facebook, Phone, ArrowLeft, Send } from 'lucide-react';

type AuthMode = 'initial' | 'email' | 'phone' | 'facebook';

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>('initial');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === 'phone' && !window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          console.log("Recaptcha resolved");
        }
      });
    }
  }, [mode]);

  const saveUserToFirestore = async (user: any) => {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      displayName: user.displayName || email.split('@')[0] || 'User',
      email: user.email || '',
      photoURL: user.photoURL || '',
      role: 'user',
      createdAt: serverTimestamp()
    }, { merge: true });
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await saveUserToFirestore(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, facebookProvider);
      await saveUserToFirestore(result.user);
    } catch (err: any) {
      setError("Facebook login failed. Ensure it's enabled in Firebase Console.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (isSignUp: boolean) => {
    setLoading(true);
    setError('');
    try {
      let result;
      if (isSignUp) {
        result = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        result = await signInWithEmailAndPassword(auth, email, password);
      }
      await saveUserToFirestore(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setLoading(true);
    setError('');
    try {
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await confirmationResult.confirm(otp);
      await saveUserToFirestore(result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderInitial = () => (
    <div className="space-y-4">
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-3 bg-white border border-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
      >
        <LogIn size={20} className="text-red-500" />
        <span>Continue with Google</span>
      </button>

      <button
        onClick={handleFacebookLogin}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-3 bg-[#1877F2] text-white font-semibold py-3 px-4 rounded-xl hover:bg-[#166fe5] transition-colors disabled:opacity-50"
      >
        <Facebook size={20} />
        <span>Continue with Facebook</span>
      </button>

      <button
        onClick={() => setMode('email')}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-3 bg-gray-800 text-white font-semibold py-3 px-4 rounded-xl hover:bg-gray-900 transition-colors disabled:opacity-50"
      >
        <Mail size={20} />
        <span>Continue with Email</span>
      </button>

      <button
        onClick={() => setMode('phone')}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-3 bg-green-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        <Phone size={20} />
        <span>Continue with Mobile</span>
      </button>
    </div>
  );

  const renderEmailForm = () => (
    <div className="space-y-4">
      <button onClick={() => setMode('initial')} className="flex items-center text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={18} className="mr-1" /> Back
      </button>
      <input
        type="email"
        placeholder="Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => handleEmailAuth(false)}
          disabled={loading || !email || !password}
          className="bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
        >
          Login
        </button>
        <button
          onClick={() => handleEmailAuth(true)}
          disabled={loading || !email || !password}
          className="bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 disabled:opacity-50"
        >
          Sign Up
        </button>
      </div>
    </div>
  );

  const renderPhoneForm = () => (
    <div className="space-y-4">
      <button onClick={() => setMode('initial')} className="flex items-center text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={18} className="mr-1" /> Back
      </button>
      {!confirmationResult ? (
        <>
          <input
            type="tel"
            placeholder="+1234567890"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendOtp}
            disabled={loading || !phoneNumber}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <Send size={18} />
            <span>Send OTP</span>
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-gray-500 text-center">OTP sent to {phoneNumber}</p>
          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-center tracking-widest"
          />
          <button
            onClick={handleVerifyOtp}
            disabled={loading || otp.length !== 6}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
          >
            Verify & Login
          </button>
        </>
      )}
      <div id="recaptcha-container"></div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Welcome</h1>
          <p className="text-gray-500 mt-2">Sign in to continue to PhotoApp</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}

        {mode === 'initial' && renderInitial()}
        {mode === 'email' && renderEmailForm()}
        {mode === 'phone' && renderPhoneForm()}

        <div className="text-center text-xs text-gray-400">
          By continuing, you agree to our Terms and Conditions.
        </div>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
