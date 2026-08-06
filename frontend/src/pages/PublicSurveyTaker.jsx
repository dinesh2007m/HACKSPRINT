import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { surveyService } from '../services/surveyService';
import { translationService } from '../services/translationService';
import { aiSentimentService } from '../services/aiSentimentService';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../hooks/useToast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { Alert } from '../components/ui/Alert';
import { VoiceInputControl } from '../components/voice/VoiceInputControl';
import { SpeechSynthesisButton } from '../components/voice/SpeechSynthesisButton';
import { 
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  CheckCircle2, 
  FileText,
  AlertCircle
} from 'lucide-react';

export const PublicSurveyTaker = () => {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code');
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { currentLanguage, setLanguage, supportedLanguages } = useLanguage();

  const [rawSurvey, setRawSurvey] = useState(null);
  const [activeSurvey, setActiveSurvey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [fetchError, setFetchError] = useState('');

  // Fetch initial survey by code
  useEffect(() => {
    if (!code) {
      setIsLoading(false);
      setFetchError('No survey access code was provided in the URL.');
      return;
    }
    setIsLoading(true);
    setFetchError('');
    surveyService.getSurveyByCode(code)
      .then((data) => {
        setRawSurvey(data);
        setActiveSurvey(data);
      })
      .catch((err) => {
        setFetchError(err?.message || `Survey access code "${code}" could not be found or is inactive.`);
        setRawSurvey(null);
        setActiveSurvey(null);
      })
      .finally(() => setIsLoading(false));
  }, [code]);

  // Re-translate survey when language changes
  const applyTranslation = useCallback(async (surveyData, langCode) => {
    if (!surveyData) return;
    if (langCode === 'en' || langCode === surveyData.baseLanguage) {
      setActiveSurvey(surveyData);
      return;
    }

    setIsTranslating(true);
    try {
      const translated = await translationService.translateSurvey(surveyData, langCode);
      setActiveSurvey(translated);
    } catch (err) {
      setActiveSurvey(surveyData);
      addToast({
        title: 'Translation Notice',
        message: 'Translation service is currently unavailable. Displaying original text.',
        type: 'info',
      });
    } finally {
      setIsTranslating(false);
    }
  }, []);

  useEffect(() => {
    if (rawSurvey) {
      applyTranslation(rawSurvey, currentLanguage);
    }
  }, [currentLanguage, rawSurvey, applyTranslation]);

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Loader label="Connecting to survey session..." />
      </div>
    );
  }

  if (fetchError || !activeSurvey) {
    return (
      <div className="max-w-xl mx-auto py-12 flex flex-col gap-4">
        <Alert type="error" title="Survey Session Error">
          {fetchError || `No active survey matching code "${code}" was found.`}
        </Alert>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          Return to Public Home
        </Button>
      </div>
    );
  }

  const questions = activeSurvey.questions || [];
  const currentQ = questions[currentStep];

  const handleAnswerChange = (qId, val) => {
    setValidationError('');
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleCheckboxChange = (qId, option) => {
    setValidationError('');
    const currentList = Array.isArray(answers[qId]) ? answers[qId] : [];
    const updated = currentList.includes(option)
      ? currentList.filter((item) => item !== option)
      : [...currentList, option];
    setAnswers((prev) => ({ ...prev, [qId]: updated }));
  };

  const validateCurrentStep = () => {
    if (currentQ?.required) {
      const ans = answers[currentQ.id];
      if (!ans || (Array.isArray(ans) && ans.length === 0) || (typeof ans === 'string' && !ans.trim())) {
        setValidationError('This question requires an answer before proceeding.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsReviewMode(true);
    }
  };

  const handleSubmit = async () => {
    const missingRequired = questions.filter(
      (q) => q.required && (!answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0) || (typeof answers[q.id] === 'string' && !answers[q.id].trim()))
    );
    if (missingRequired.length > 0) {
      addToast({
        title: 'Incomplete Submission',
        message: `Please complete all required questions before submitting (${missingRequired.length} unanswered).`,
        type: 'warning',
      });
      setIsReviewMode(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await surveyService.submitSurvey(activeSurvey.id, answers, currentLanguage);

      const freeTextAnswers = Object.values(answers).filter(
        (v) => typeof v === 'string' && v.length > 10
      );
      if (freeTextAnswers.length > 0) {
        aiSentimentService.analyzeSentiment(freeTextAnswers.join(' '), activeSurvey.id).catch(() => {});
      }

      addToast({ title: 'Submitted', message: 'Survey response logged successfully.', type: 'success' });
      navigate(`/survey/success?ref=${res.referenceId || res.reference_id || 'REF-2026-CONFIRMED'}`);
    } catch (err) {
      addToast({ title: 'Submission Error', message: err.message || 'Failed to submit response to server.', type: 'error' });
      setIsSubmitting(false);
    }
  };

  const questionPrompt = currentQ?.titleTranslated || currentQ?.title || '';
  const rawOptions = currentQ?.optionsTranslated || currentQ?.options || [];
  const questionOptions = Array.isArray(rawOptions)
    ? rawOptions.map((opt) => (typeof opt === 'object' && opt !== null ? (opt.label || opt.value || opt.text || String(opt)) : String(opt)))
    : [];

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-fadeIn">
      {/* Top Language Selector Bar */}
      <div className="bg-white p-4 rounded-gov border border-gov-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-gov-slate-500 uppercase">Code: {activeSurvey.code}</span>
            <Badge variant="info" size="sm">{activeSurvey.category}</Badge>
          </div>
          <h1 className="text-base font-bold text-gov-slate-900 mt-0.5">{activeSurvey.title}</h1>
        </div>

        {/* Language Buttons Bar */}
        <div className="flex items-center gap-1 bg-gov-slate-100 p-1 rounded-gov border border-gov-slate-200">
          <Globe className="w-3.5 h-3.5 text-gov-slate-500 ml-1 mr-0.5" />
          {supportedLanguages.slice(0, 4).map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                currentLanguage === l.code
                  ? 'bg-gov-blue-900 text-white font-bold'
                  : 'text-gov-slate-700 hover:bg-gov-slate-200'
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>
      </div>

      {!isReviewMode ? (
        <>
          {/* Progress Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-semibold text-gov-slate-600">
              <span>Question {currentStep + 1} of {questions.length}</span>
              <span>{Math.round(((currentStep + 1) / questions.length) * 100)}% Completed</span>
            </div>
            <div className="w-full bg-gov-slate-200 rounded-full h-2">
              <div
                className="bg-gov-blue-900 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Question Card */}
          <Card className="border-t-4 border-t-gov-blue-900">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="flex flex-col gap-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gov-slate-400 uppercase tracking-wider">
                    Question #{currentStep + 1}
                  </span>
                  {currentQ.required ? (
                    <Badge variant="error" size="sm">Required *</Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">Optional</Badge>
                  )}
                </div>

                <CardTitle className="text-base text-gov-slate-900 leading-snug mt-1">
                  {isTranslating ? (
                    <span className="text-gov-slate-400 italic">Translating question...</span>
                  ) : (
                    questionPrompt
                  )}
                </CardTitle>

                {currentQ.description && (
                  <CardDescription>{currentQ.description}</CardDescription>
                )}
              </div>

              <SpeechSynthesisButton
                text={questionPrompt}
                langCode={currentLanguage}
                label="Listen"
              />
            </CardHeader>

            <CardContent className="pt-2 flex flex-col gap-4">
              {validationError && <Alert type="error">{validationError}</Alert>}

              {/* MCQ */}
              {currentQ.type === 'mcq' && (
                <div className="flex flex-col gap-2.5">
                  {questionOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerChange(currentQ.id, opt)}
                      className={`w-full text-left p-3 rounded-gov border text-sm font-medium transition-colors flex items-center justify-between ${
                        answers[currentQ.id] === opt
                          ? 'bg-gov-blue-50 border-gov-blue-800 text-gov-blue-950 font-bold'
                          : 'bg-white border-gov-slate-300 text-gov-slate-800 hover:bg-gov-slate-50'
                      }`}
                    >
                      <span>{opt}</span>
                      {answers[currentQ.id] === opt && <CheckCircle2 className="w-4 h-4 text-gov-blue-800" />}
                    </button>
                  ))}
                </div>
              )}

              {/* Rating */}
              {currentQ.type === 'rating' && (
                <div className="flex flex-col items-center gap-3 py-4">
                  <span className="text-xs text-gov-slate-500">Select rating from 1 (Poor) to 5 (Outstanding)</span>
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleAnswerChange(currentQ.id, String(num))}
                        className={`w-12 h-12 rounded-gov border text-base font-bold transition-all ${
                          answers[currentQ.id] === String(num)
                            ? 'bg-gov-blue-900 text-white border-gov-blue-950 shadow-card scale-105'
                            : 'bg-white text-gov-slate-800 border-gov-slate-300 hover:bg-gov-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Short Text */}
              {currentQ.type === 'text' && (
                <input
                  type="text"
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                  placeholder={currentQ.placeholder || 'Type your answer here...'}
                  className="w-full p-3 bg-white text-gov-slate-900 text-sm border border-gov-slate-300 rounded-gov focus:ring-2 focus:ring-gov-blue-600"
                />
              )}

              {/* Textarea with Voice Input */}
              {currentQ.type === 'textarea' && (
                <VoiceInputControl
                  value={answers[currentQ.id] || ''}
                  onChange={(val) => handleAnswerChange(currentQ.id, val)}
                  langCode={currentLanguage}
                  placeholder={currentQ.placeholder || 'Type your response or use voice input button below...'}
                />
              )}

              {/* Yes / No */}
              {currentQ.type === 'yes_no' && (
                <div className="grid grid-cols-2 gap-4">
                  {['Yes', 'No'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerChange(currentQ.id, opt)}
                      className={`p-4 rounded-gov border text-sm font-bold text-center transition-colors ${
                        answers[currentQ.id] === opt
                          ? 'bg-gov-blue-900 text-white border-gov-blue-950 shadow-card'
                          : 'bg-white text-gov-slate-800 border-gov-slate-300 hover:bg-gov-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </CardContent>

            <CardFooter className="bg-gov-slate-50 justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep(currentStep - 1)}
                icon={ChevronLeft}
              >
                Previous
              </Button>

              <Button variant="primary" size="sm" onClick={handleNext}>
                <span>{currentStep === questions.length - 1 ? 'Review Answers' : 'Next Question'}</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardFooter>
          </Card>
        </>
      ) : (
        /* Review Step */
        <Card className="border-t-4 border-t-gov-blue-900">
          <CardHeader>
            <CardTitle className="text-base">Review Your Response</CardTitle>
            <CardDescription>Please verify recorded answers before final submission</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {questions.map((q, idx) => (
              <div key={q.id || idx} className="p-3.5 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-1.5">
                <span className="text-xs font-bold text-gov-slate-800">
                  {idx + 1}. {q.titleTranslated || q.title}
                </span>
                <div className="p-2 bg-white border border-gov-slate-200 rounded text-xs text-gov-slate-900 font-medium">
                  {Array.isArray(answers[q.id]) ? answers[q.id].join(', ') : (answers[q.id] || 'Not answered')}
                </div>
              </div>
            ))}
          </CardContent>

          <CardFooter className="justify-between bg-gov-slate-50">
            <Button variant="outline" size="sm" onClick={() => setIsReviewMode(false)} icon={ChevronLeft}>
              Edit Answers
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleSubmit}
              className="bg-emerald-700 hover:bg-emerald-800"
              icon={Send}
            >
              Confirm & Submit
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};
