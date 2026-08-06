import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import { authService } from '../services/authService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { 
  Building2, 
  Lock, 
  Mail, 
  Globe, 
  Eye, 
  EyeOff, 
  CheckCircle2 
} from 'lucide-react';

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const { highContrast, toggleHighContrast } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = location.state?.from?.pathname || '/admin/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsLoading(true);

    try {
      const response = await authService.login(data.email, data.password);
      const userPayload = response?.data?.user || response?.user;
      const tokenPayload = response?.data?.token || response?.token;

      if (userPayload) {
        login(userPayload, tokenPayload);
        
        addToast({
          title: 'Sign In Successful',
          message: `Welcome back, ${userPayload?.name ?? 'User'}`,
          type: 'success',
        });

        navigate(fromPath, { replace: true });
      } else {
        setErrorMsg(response?.message || 'Authentication failed. Please check credentials.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed. Please verify API server and credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    addToast({
      title: 'Password Reset',
      message: 'Please contact institutional system administration for password reset instructions.',
      type: 'info',
    });
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex flex-col items-center justify-center py-8 px-4 animate-fadeIn">
      <div className="w-full max-w-md flex flex-col gap-6">
        {/* Branding Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded bg-gov-blue-900 text-white flex items-center justify-center shadow-card">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-gov-slate-900 tracking-tight">
            Survey Platform
          </h1>
          <p className="text-xs text-gov-slate-500 max-w-xs">
            Sign in to access survey management and analytics.
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-t-4 border-t-gov-blue-900 shadow-modal">
          <CardHeader className="bg-gov-slate-50 border-b border-gov-slate-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base text-gov-slate-900">
                Sign In
              </CardTitle>
            </div>
            <CardDescription>
              Access survey authoring, management, and reporting.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {errorMsg && (
              <Alert type="error" className="mb-4">
                {errorMsg}
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@gov.institution.in"
                leftIcon={Mail}
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address format',
                  },
                })}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  leftIcon={Lock}
                  error={errors.password?.message}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-8 text-gov-slate-400 hover:text-gov-slate-700 text-xs"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-gov-slate-600">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="rounded border-gov-slate-300 text-gov-blue-900 focus:ring-gov-blue-700"
                    {...register('rememberMe')}
                  />
                  <span>Remember session</span>
                </label>

                <button
                  type="button"
                  onClick={() => addToast({
                    title: 'Password Reset Guidance',
                    message: 'Contact your administrator or sign in with registered credentials.',
                    type: 'info'
                  })}
                  className="text-gov-blue-800 hover:text-gov-blue-950 font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full mt-2 font-semibold"
              >
                Sign In
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex-col gap-3 bg-gov-slate-50 border-t border-gov-slate-200">
            {/* Language Selector */}
            <div className="w-full flex items-center justify-between text-xs text-gov-slate-600 pt-1">
              <span className="flex items-center gap-1 font-medium">
                <Globe className="w-3.5 h-3.5 text-gov-slate-400" /> Language:
              </span>
              <div className="flex gap-2">
                {['English', 'தமிழ்', 'हिन्दी'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      selectedLang === lang
                        ? 'bg-gov-blue-900 text-white'
                        : 'text-gov-slate-600 hover:bg-gov-slate-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility Option */}
            <div className="w-full flex items-center justify-between text-[11px] text-gov-slate-500 border-t border-gov-slate-200 pt-2">
              <span>Accessibility Mode</span>
              <button
                type="button"
                onClick={toggleHighContrast}
                className="flex items-center gap-1 text-gov-blue-800 font-medium hover:underline"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{highContrast ? 'Standard Contrast' : 'High Contrast'}</span>
              </button>
            </div>
          </CardFooter>
        </Card>

        {/* Security Notice */}
        <div className="p-3 bg-gov-slate-100 border border-gov-slate-200 rounded-gov text-[11px] text-gov-slate-600 text-center flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>Restricted to authorized administrators.</span>
        </div>
      </div>
    </div>
  );
};
