import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ShieldAlert, AlertTriangle, Server, WifiOff, Home, RefreshCw } from 'lucide-react';

export const ErrorPage = ({ type = '404' }) => {
  const navigate = useNavigate();

  const configs = {
    '403': {
      code: '403',
      title: 'Access Forbidden',
      message: 'You do not have the required administrative permissions to access this governance module.',
      icon: ShieldAlert,
      color: 'text-amber-600 bg-amber-50',
    },
    '404': {
      code: '404',
      title: 'Resource Not Found',
      message: 'The requested page, survey ID, or portal resource could not be found.',
      icon: AlertTriangle,
      color: 'text-gov-blue-900 bg-blue-50',
    },
    '500': {
      code: '500',
      title: 'Internal Server Error',
      message: 'An unexpected internal error occurred on the microservice layer.',
      icon: Server,
      color: 'text-red-600 bg-red-50',
    },
    'network': {
      code: 'Offline',
      title: 'Network Disconnected',
      message: 'Unable to establish connection to the survey service. Check your internet connection.',
      icon: WifiOff,
      color: 'text-slate-600 bg-slate-100',
    },
  };

  const current = configs[type] || configs['404'];
  const Icon = current.icon;

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center p-4 animate-fadeIn">
      <Card className="max-w-md w-full border-t-4 border-t-gov-blue-900 shadow-modal text-center">
        <CardHeader className="pb-2">
          <div className={`w-14 h-14 rounded-full ${current.color} flex items-center justify-center mx-auto mb-2`}>
            <Icon className="w-7 h-7 text-current" />
          </div>
          <span className="text-xs font-bold text-gov-slate-400 uppercase tracking-widest">
            HTTP Status Code {current.code}
          </span>
          <CardTitle className="text-lg text-gov-slate-900 mt-1">
            {current.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="py-4">
          <p className="text-xs text-gov-slate-600 leading-relaxed">
            {current.message}
          </p>
        </CardContent>

        <CardFooter className="justify-center gap-3 bg-gov-slate-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            icon={RefreshCw}
          >
            Retry / Reload
          </Button>
          <Link to="/">
            <Button variant="primary" size="sm" icon={Home}>
              Return to Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
};
