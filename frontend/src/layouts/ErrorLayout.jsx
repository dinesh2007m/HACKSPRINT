import React from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';

export const ErrorLayout = ({ code = 404, title, message }) => {
  const routeError = useRouteError();

  const errorCode = code || routeError?.status || 500;
  const errorTitle = title || routeError?.statusText || 'Resource Not Found';
  const errorMessage = message || routeError?.data?.message || routeError?.message || 'The requested page or resource could not be loaded.';

  return (
    <div className="min-h-screen bg-gov-slate-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-t-4 border-t-gov-status-error">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 rounded-full bg-red-50 text-gov-status-error flex items-center justify-center mx-auto mb-2">
            <AlertCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-gov-slate-400 uppercase tracking-widest">
            Error Code {errorCode}
          </span>
          <CardTitle className="text-lg text-gov-slate-900 mt-1">
            {errorTitle}
          </CardTitle>
        </CardHeader>

        <CardContent className="text-center py-4">
          <p className="text-xs text-gov-slate-600 leading-relaxed">
            {errorMessage}
          </p>
        </CardContent>

        <CardFooter className="justify-center gap-3 bg-gov-slate-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            icon={RefreshCw}
          >
            Reload Page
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
