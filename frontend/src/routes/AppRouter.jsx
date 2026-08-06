import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { ProtectedRoute } from '../components/routes/ProtectedRoute';

import { PublicHome } from '../pages/PublicHome';
import { Login } from '../pages/Login';
import { PublicSurveyTaker } from '../pages/PublicSurveyTaker';
import { SubmissionSuccess } from '../pages/SubmissionSuccess';

import { AdminDashboard } from '../pages/AdminDashboard';
import { AdminSurveys } from '../pages/AdminSurveys';
import { SurveyBuilderWizard } from '../pages/SurveyBuilderWizard';
import { AdminReports } from '../pages/AdminReports';
import { AdminSettings } from '../pages/AdminSettings';
import { ErrorPage } from '../pages/ErrorPage';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Citizen Portal & Authentication Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PublicHome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/survey" element={<PublicSurveyTaker />} />
          <Route path="/survey/success" element={<SubmissionSuccess />} />
          <Route path="/403" element={<ErrorPage type="403" />} />
          <Route path="/500" element={<ErrorPage type="500" />} />
          <Route path="/not-found" element={<ErrorPage type="404" />} />
        </Route>

        {/* Protected Official Admin Portal Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="surveys" element={<AdminSurveys />} />
          <Route path="surveys/new" element={<SurveyBuilderWizard />} />
          <Route path="surveys/:id/edit" element={<SurveyBuilderWizard />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Fallback Error Boundary */}
        <Route path="*" element={<ErrorPage type="404" />} />
      </Routes>
    </BrowserRouter>
  );
};
