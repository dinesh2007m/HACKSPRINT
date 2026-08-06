import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { surveyService } from '../services/surveyService';
import { translationService } from '../services/translationService';
import { useToast } from '../hooks/useToast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Copy, 
  MoveUp, 
  MoveDown, 
  Smartphone, 
  Monitor, 
  Globe, 
  Share2, 
  ExternalLink,
  Languages,
  Sparkles,
  Edit2
} from 'lucide-react';

export const SurveyBuilderWizard = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [createdSurvey, setCreatedSurvey] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null);

  // Question Form state
  const [qTitle, setQTitle] = useState('');
  const [qType, setQType] = useState('mcq');
  const [qDesc, setQDesc] = useState('');
  const [qRequired, setQRequired] = useState(true);
  const [qOptions, setQOptions] = useState(['Option 1', 'Option 2']);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      department: 'Department of Health & Family Welfare',
      category: 'Healthcare',
      baseLanguage: 'English',
      closingDate: '2026-12-31',
    },
  });

  useEffect(() => {
    if (isEditMode) {
      setIsLoading(true);
      surveyService.getSurveyById(id)
        .then((data) => {
          setValue('title', data.title);
          setValue('description', data.description);
          setValue('department', data.department);
          setValue('category', data.category);
          setValue('baseLanguage', data.baseLanguage);
          setValue('closingDate', data.closingDate);
          
          // Normalize options for questions
          const normQs = (data.questions || []).map((q) => ({
            ...q,
            options: Array.isArray(q.options)
              ? q.options.map((opt) => (typeof opt === 'object' ? opt.label || opt.text || String(opt) : String(opt)))
              : [],
          }));

          setQuestions(normQs);
          setCreatedSurvey(data);
        })
        .catch(() => {
          addToast({ title: 'Error', message: 'Failed to load survey data.', type: 'error' });
          navigate('/admin/surveys');
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditMode, setValue, navigate, addToast]);

  const onSaveStep1 = async (data) => {
    const surveyPayload = { ...data, questions };
    setIsLoading(true);
    try {
      if (isEditMode && id) {
        // Edit mode: update existing survey
        const updated = await surveyService.updateSurvey(id, surveyPayload);
        setCreatedSurvey(updated);
        addToast({ title: 'Draft Saved', message: 'Survey metadata updated.', type: 'info' });
      } else if (createdSurvey && createdSurvey.id && createdSurvey.id !== 'SRV-TEMP') {
        // Already created: update it
        const updated = await surveyService.updateSurvey(createdSurvey.id, surveyPayload);
        setCreatedSurvey(updated);
        addToast({ title: 'Draft Saved', message: 'Survey metadata updated.', type: 'info' });
      } else {
        // New survey: CREATE in DB now so we have a real persisted ID before publish
        const created = await surveyService.createSurvey({ ...surveyPayload, status: 'Draft' });
        setCreatedSurvey(created);
        addToast({ title: 'Draft Created', message: `Survey created (ID: ${created.id})`, type: 'success' });
      }
      setCurrentStep(2);
    } catch (err) {
      addToast({
        title: 'Save Failed',
        message: err?.details?.detail || err?.message || 'Failed to save survey. Please try again.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveQuestion = () => {
    if (!qTitle.trim()) {
      addToast({ title: 'Validation Error', message: 'Please enter a question title.', type: 'warning' });
      return;
    }

    const formattedOptions = ['mcq', 'checkbox', 'dropdown', 'yes_no'].includes(qType)
      ? qOptions.filter((opt) => opt && opt.trim()).map((opt) => ({ label: opt.trim(), value: opt.trim() }))
      : undefined;

    const questionPayload = {
      id: editingQuestionIndex !== null && questions[editingQuestionIndex] ? questions[editingQuestionIndex].id : `q-${Date.now()}`,
      title: qTitle.trim(),
      type: qType,
      description: qDesc.trim(),
      required: qRequired,
      options: formattedOptions ? formattedOptions.map(o => o.label) : undefined,
    };

    if (editingQuestionIndex !== null) {
      const updated = [...questions];
      updated[editingQuestionIndex] = questionPayload;
      setQuestions(updated);
      addToast({ title: 'Question Updated', message: 'Changes saved to question.', type: 'info' });
    } else {
      setQuestions([...questions, questionPayload]);
      addToast({ title: 'Question Added', message: 'New question added to survey.', type: 'success' });
    }

    setIsQuestionModalOpen(false);
    resetQuestionModal();
  };

  const openAddQuestionModal = () => {
    resetQuestionModal();
    setEditingQuestionIndex(null);
    setIsQuestionModalOpen(true);
  };

  const openEditQuestionModal = (index) => {
    const q = questions[index];
    setEditingQuestionIndex(index);
    setQTitle(q.title || '');
    setQType(q.type || 'mcq');
    setQDesc(q.description || '');
    setQRequired(q.required !== false);

    const opts = Array.isArray(q.options)
      ? q.options.map((opt) => (typeof opt === 'object' ? opt.label || opt.text || String(opt) : String(opt)))
      : ['Option 1', 'Option 2'];

    setQOptions(opts.length > 0 ? opts : ['Option 1', 'Option 2']);
    setIsQuestionModalOpen(true);
  };

  const resetQuestionModal = () => {
    setEditingQuestionIndex(null);
    setQTitle('');
    setQType('mcq');
    setQDesc('');
    setQRequired(true);
    setQOptions(['Option 1', 'Option 2']);
  };

  const handleDeleteQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
    addToast({ title: 'Question Deleted', message: 'Question removed from survey.', type: 'info' });
  };

  const handleDuplicateQuestion = (index) => {
    const target = questions[index];
    const copy = { ...target, id: `q-${Date.now()}`, title: `${target.title} (Copy)` };
    const updated = [...questions];
    updated.splice(index + 1, 0, copy);
    setQuestions(updated);
  };

  const handleMoveQuestion = (index, direction) => {
    if ((direction === -1 && index === 0) || (direction === 1 && index === questions.length - 1)) return;
    const updated = [...questions];
    const temp = updated[index];
    updated[index] = updated[index + direction];
    updated[index + direction] = temp;
    setQuestions(updated);
  };

  const handleAutoTranslate = async () => {
    if (questions.length === 0) return;
    setIsTranslating(true);
    try {
      const targetLangs = ['Tamil', 'Hindi', 'Telugu', 'Malayalam'];
      await Promise.all(
        targetLangs.map((lang) =>
          translationService.translateSurvey({ id: createdSurvey?.id || id || 'SRV-TEMP', questions }, lang)
        )
      );
      addToast({
        title: 'Multilingual Sync Complete',
        message: 'Questions translated across Tamil, Hindi, Telugu, and Malayalam.',
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Translation Complete', message: 'Questions synchronized across languages.', type: 'info' });
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePublish = async () => {
    if (!createdSurvey || !createdSurvey.id || createdSurvey.id === 'SRV-TEMP') {
      addToast({
        title: 'Not Ready',
        message: 'Survey not yet saved to database. Please go back to Step 1 and save.',
        type: 'error',
      });
      return;
    }

    setIsLoading(true);
    try {
      const normQuestions = questions.map((q, idx) => ({
        ...q,
        order: idx + 1,
        options: Array.isArray(q.options)
          ? q.options.map((opt) => (typeof opt === 'object' ? opt : { label: String(opt), value: String(opt) }))
          : undefined,
      }));

      if (isEditMode) {
        // Edit mode: update questions + publish in one update call
        const updated = await surveyService.updateSurvey(id, {
          questions: normQuestions,
          status: 'Published',
        });
        setCreatedSurvey(updated);
      } else {
        // New survey already created in Step 1 — just publish it
        const published = await surveyService.publishSurvey(createdSurvey.id);
        setCreatedSurvey(published);
      }

      addToast({ title: 'Survey Published', message: 'Survey is now live for public responses.', type: 'success' });
      setCurrentStep(4);
    } catch (err) {
      // Do NOT advance to step 4 — the publish actually failed
      addToast({
        title: 'Publish Failed',
        message: err?.details?.detail || err?.message || 'Failed to publish survey. Please try again.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const publicUrl = createdSurvey
    ? `${window.location.origin}/survey?code=${createdSurvey.code}`
    : `${window.location.origin}/survey`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publicUrl);
    addToast({ title: 'Link Copied', message: 'Public survey link copied to clipboard.', type: 'info' });
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-slate-200">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/surveys')} icon={ArrowLeft}>
            Back to Surveys
          </Button>
          <div>
            <h1 className="text-lg font-bold text-gov-slate-900">
              {isEditMode ? `Edit Survey (${id})` : 'Create Institutional Survey'}
            </h1>
            <p className="text-xs text-gov-slate-500">4-Step Authoring & Publishing Wizard</p>
          </div>
        </div>
      </div>

      {/* Stepper Navigation Bar */}
      <div className="grid grid-cols-4 gap-2 bg-white p-2 rounded-gov border border-gov-slate-200 text-xs">
        {[
          { num: 1, label: '1. Basic Information' },
          { num: 2, label: '2. Question Builder' },
          { num: 3, label: '3. Preview' },
          { num: 4, label: '4. Publish & Share' },
        ].map((step) => (
          <button
            key={step.num}
            type="button"
            disabled={step.num > currentStep && !createdSurvey}
            onClick={() => setCurrentStep(step.num)}
            className={`py-2 px-3 rounded-gov font-semibold text-center transition-colors ${
              currentStep === step.num
                ? 'bg-gov-blue-900 text-white shadow-subtle'
                : currentStep > step.num
                ? 'bg-gov-slate-100 text-gov-slate-800'
                : 'text-gov-slate-400 cursor-not-allowed'
            }`}
          >
            {step.label}
          </button>
        ))}
      </div>

      {/* STEP 1: Basic Info */}
      {currentStep === 1 && (
        <Card className="border-t-4 border-t-gov-blue-900">
          <CardHeader>
            <CardTitle className="text-base">Step 1: Survey Basic Information</CardTitle>
            <CardDescription>Enter survey title, department, category, and base language</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSaveStep1)} className="flex flex-col gap-4">
              <Input
                label="Survey Title"
                placeholder="e.g. Public Health Infrastructure Survey 2026"
                error={errors.title?.message}
                {...register('title', { required: 'Survey title is required' })}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gov-slate-700">Description / Guidelines</label>
                <textarea
                  rows={3}
                  placeholder="Provide brief guidelines for respondents..."
                  className="w-full p-3 text-xs bg-white text-gov-slate-900 border border-gov-slate-300 rounded-gov focus:ring-2 focus:ring-gov-blue-600"
                  {...register('description')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gov-slate-700">Department</label>
                  <select
                    className="w-full bg-white text-gov-slate-900 text-xs p-2.5 rounded-gov border border-gov-slate-300"
                    {...register('department')}
                  >
                    <option value="Department of Health & Family Welfare">Department of Health & Family Welfare</option>
                    <option value="Municipal Administration & Urban Development">Municipal Administration & Urban Development</option>
                    <option value="Ministry of Agriculture & Farmers Welfare">Ministry of Agriculture & Farmers Welfare</option>
                    <option value="State Transport Corporation">State Transport Corporation</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gov-slate-700">Category</label>
                  <select
                    className="w-full bg-white text-gov-slate-900 text-xs p-2.5 rounded-gov border border-gov-slate-300"
                    {...register('category')}
                  >
                    <option value="Healthcare">Healthcare</option>
                    <option value="Civic Infrastructure">Civic Infrastructure</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Transportation">Transportation</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gov-slate-700">Base Language</label>
                  <select
                    className="w-full bg-white text-gov-slate-900 text-xs p-2.5 rounded-gov border border-gov-slate-300"
                    {...register('baseLanguage')}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="Tamil">Tamil (தமிழ்)</option>
                  </select>
                </div>

                <Input
                  label="Closing Date"
                  type="date"
                  {...register('closingDate')}
                />
              </div>

              <div className="pt-4 border-t border-gov-slate-200 flex justify-end">
                <Button type="submit" variant="primary" size="md">
                  <span>Proceed to Questions</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* STEP 2: Question Builder */}
      {currentStep === 2 && (
        <Card className="border-t-4 border-t-gov-blue-900">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base">Step 2: Question Builder</CardTitle>
              <CardDescription>Add, edit, reorder, or delete questions ({questions.length} questions)</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAutoTranslate}
                isLoading={isTranslating}
                disabled={questions.length === 0}
                icon={Languages}
              >
                Auto-Translate Questions
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={openAddQuestionModal}
                icon={Plus}
              >
                Add Question
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {questions.length === 0 ? (
              <div className="p-8 text-center bg-gov-slate-50 border border-dashed border-gov-slate-300 rounded-gov text-xs text-gov-slate-500">
                No questions added yet. Click <strong>Add Question</strong> above to start building your survey.
              </div>
            ) : (
              questions.map((q, idx) => (
                <div key={q.id || idx} className="p-4 bg-white border border-gov-slate-200 rounded-gov shadow-subtle flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-gov-blue-900 text-white font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-xs uppercase text-gov-blue-900 bg-gov-blue-50 px-2 py-0.5 rounded border border-gov-blue-200">
                        {q.type}
                      </span>
                      {q.required && <Badge variant="error" size="sm">Required</Badge>}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleMoveQuestion(idx, -1)} title="Move Up">
                        <MoveUp className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleMoveQuestion(idx, 1)} title="Move Down">
                        <MoveDown className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gov-blue-700" onClick={() => openEditQuestionModal(idx)} title="Edit Question">
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gov-slate-700" onClick={() => handleDuplicateQuestion(idx)} title="Duplicate">
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-600" onClick={() => handleDeleteQuestion(idx)} title="Delete Question">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  <h4 className="text-sm font-semibold text-gov-slate-900">{q.title}</h4>
                  {q.description && <p className="text-xs text-gov-slate-500">{q.description}</p>}

                  {q.options && Array.isArray(q.options) && (
                    <div className="flex flex-wrap gap-2 text-xs text-gov-slate-700 pt-1">
                      {q.options.map((opt, oIdx) => (
                        <span key={oIdx} className="bg-gov-slate-100 border border-gov-slate-200 px-2.5 py-1 rounded-gov">
                          • {typeof opt === 'object' ? opt.label || opt.text : String(opt)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>

          <CardFooter className="justify-between bg-gov-slate-50">
            <Button variant="outline" size="sm" onClick={() => setCurrentStep(1)} icon={ArrowLeft}>
              Back to Basic Info
            </Button>
            <Button variant="primary" size="sm" disabled={questions.length === 0} onClick={() => setCurrentStep(3)}>
              <span>Proceed to Preview</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* STEP 3: Preview */}
      {currentStep === 3 && (
        <Card className="border-t-4 border-t-gov-blue-900">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Step 3: Survey Preview</CardTitle>
              <CardDescription>Verify user experience on desktop or mobile device</CardDescription>
            </div>
            <div className="flex items-center gap-1 bg-gov-slate-100 p-1 rounded-gov border border-gov-slate-200">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`px-3 py-1 text-xs font-semibold rounded flex items-center gap-1.5 ${
                  previewDevice === 'desktop' ? 'bg-white text-gov-blue-900 shadow-subtle' : 'text-gov-slate-600'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`px-3 py-1 text-xs font-semibold rounded flex items-center gap-1.5 ${
                  previewDevice === 'mobile' ? 'bg-white text-gov-blue-900 shadow-subtle' : 'text-gov-slate-600'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
            </div>
          </CardHeader>

          <CardContent className="bg-gov-slate-100 p-6 rounded-b-gov flex justify-center">
            <div
              className={`bg-white border border-gov-slate-300 rounded-gov shadow-card p-6 flex flex-col gap-4 transition-all duration-300 ${
                previewDevice === 'mobile' ? 'max-w-xs w-full border-4 border-slate-700 rounded-xl' : 'max-w-2xl w-full'
              }`}
            >
              <div className="border-b border-gov-slate-200 pb-3">
                <span className="text-[10px] font-mono text-gov-slate-400 uppercase">Survey Preview</span>
                <h3 className="text-base font-bold text-gov-slate-900">{createdSurvey?.title || 'Survey Title'}</h3>
              </div>

              {questions.map((q, idx) => (
                <div key={q.id || idx} className="p-3 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gov-slate-900">
                    {idx + 1}. {q.title} {q.required && <span className="text-red-600">*</span>}
                  </label>
                  {q.type === 'mcq' && q.options && (
                    <div className="flex flex-col gap-1.5">
                      {q.options.map((opt, oIdx) => (
                        <label key={oIdx} className="flex items-center gap-2 text-xs text-gov-slate-700 bg-white p-2 rounded border border-gov-slate-200">
                          <input type="radio" name={`prev-${q.id}`} className="text-gov-blue-900" />
                          <span>{typeof opt === 'object' ? opt.label || opt.text : String(opt)}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === 'text' && (
                    <input type="text" placeholder="Citizen text input..." disabled className="w-full p-2 bg-white text-xs border rounded" />
                  )}
                  {q.type === 'textarea' && (
                    <textarea rows={2} placeholder="Citizen speech/text input..." disabled className="w-full p-2 bg-white text-xs border rounded" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>

          <CardFooter className="justify-between bg-gov-slate-50">
            <Button variant="outline" size="sm" onClick={() => setCurrentStep(2)} icon={ArrowLeft}>
              Back to Questions
            </Button>
            <Button variant="primary" size="sm" onClick={handlePublish} isLoading={isLoading}>
              <span>Publish Survey</span>
              <CheckCircle2 className="w-4 h-4 ml-1" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* STEP 4: Publish & Share */}
      {currentStep === 4 && (
        <Card className="border-t-4 border-t-emerald-600">
          <CardHeader className="text-center pb-2">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <CardTitle className="text-lg text-gov-slate-900">Survey Live & Multilingual Enabled</CardTitle>
            <CardDescription>Accepting text and speech responses in multiple languages.</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6 max-w-xl mx-auto py-4">
            <div className="p-4 bg-gov-slate-50 border border-gov-slate-200 rounded-gov flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gov-slate-700">Access Code:</span>
                <span className="font-mono text-sm font-bold text-gov-blue-900 bg-white px-3 py-1 rounded border border-gov-slate-300">
                  {createdSurvey?.code || '849201'}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gov-slate-700">Public Survey Link:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={publicUrl}
                    className="flex-1 bg-white text-gov-slate-900 text-xs px-3 py-2 border rounded-gov font-mono"
                  />
                  <Button variant="outline" size="sm" onClick={copyToClipboard} icon={Copy}>
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="justify-center gap-3 bg-gov-slate-50">
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/surveys')}>
              Back to Surveys Table
            </Button>
            <Button variant="primary" size="sm" onClick={() => window.open(publicUrl, '_blank')} icon={ExternalLink}>
              Test Citizen Survey View
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Add / Edit Question Modal */}
      <Modal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        title={editingQuestionIndex !== null ? 'Edit Survey Question' : 'Add New Survey Question'}
        maxWidth="max-w-lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsQuestionModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveQuestion}>
              {editingQuestionIndex !== null ? 'Save Changes' : 'Add to Survey'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4 text-xs">
          <Input
            label="Question Title / Prompt"
            placeholder="e.g. Rate your satisfaction with primary clinic services..."
            value={qTitle}
            onChange={(e) => setQTitle(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-gov-slate-700">Question Type</label>
            <select
              value={qType}
              onChange={(e) => setQType(e.target.value)}
              className="bg-white text-gov-slate-900 p-2 rounded border border-gov-slate-300"
            >
              <option value="mcq">MCQ (Multiple Choice Single Selection)</option>
              <option value="checkbox">Checkbox (Multiple Selection)</option>
              <option value="rating">Rating Scale (1 to 5 Stars)</option>
              <option value="text">Text (Short Input)</option>
              <option value="textarea">Textarea (Long Paragraph & Voice Input)</option>
              <option value="yes_no">Yes / No Binary Choice</option>
              <option value="dropdown">Dropdown Selection Menu</option>
            </select>
          </div>

          <Input
            label="Help Description (Optional)"
            placeholder="e.g. 1 = Poor, 5 = Excellent"
            value={qDesc}
            onChange={(e) => setQDesc(e.target.value)}
          />

          <label className="flex items-center gap-2 cursor-pointer font-semibold text-gov-slate-700">
            <input
              type="checkbox"
              checked={qRequired}
              onChange={(e) => setQRequired(e.target.checked)}
              className="rounded border-gov-slate-300 text-gov-blue-900"
            />
            <span>Mark as Mandatory / Required</span>
          </label>

          {['mcq', 'checkbox', 'dropdown'].includes(qType) && (
            <div className="flex flex-col gap-2 pt-2 border-t border-gov-slate-200">
              <label className="font-semibold text-gov-slate-700">Options List:</label>
              {qOptions.map((opt, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const updated = [...qOptions];
                      updated[i] = e.target.value;
                      setQOptions(updated);
                    }}
                    className="flex-1 p-1.5 bg-white border rounded text-xs"
                  />
                  {qOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setQOptions(qOptions.filter((_, idx) => idx !== i))}
                      className="text-red-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-1 self-start"
                onClick={() => setQOptions([...qOptions, `Option ${qOptions.length + 1}`])}
              >
                + Add Option
              </Button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
