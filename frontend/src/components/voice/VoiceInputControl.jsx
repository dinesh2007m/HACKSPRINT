import React, { useEffect } from 'react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { Button } from '../ui/Button';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

export const VoiceInputControl = ({
  value = '',
  onChange,
  langCode = 'en',
  placeholder = 'Type your response or use voice input...',
}) => {
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceInput(langCode);

  // Sync speech transcript into input value
  useEffect(() => {
    if (transcript) {
      const combined = value ? `${value} ${transcript}`.trim() : transcript.trim();
      onChange(combined);
      resetTranscript();
    }
  }, [transcript, value, onChange, resetTranscript]);

  const toggleRecording = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Response Textarea */}
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3 bg-white text-gov-slate-900 placeholder:text-gov-slate-400 text-xs sm:text-sm border border-gov-slate-300 rounded-gov focus:ring-2 focus:ring-gov-blue-600 focus:border-gov-blue-600 transition-colors"
      />

      {/* Interim Live Transcript Indicator */}
      {isListening && interimTranscript && (
        <div className="p-2 bg-gov-blue-50 border border-gov-blue-200 rounded text-xs text-gov-blue-900 italic">
          Listening: &quot;{interimTranscript}&quot;...
        </div>
      )}

      {/* Error / Fallback Notification */}
      {error && (
        <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>{error}</span>
        </div>
      )}

      {/* Voice Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {isSupported ? (
          <Button
            type="button"
            variant={isListening ? 'danger' : 'secondary'}
            size="sm"
            onClick={toggleRecording}
            icon={isListening ? MicOff : Mic}
            className={isListening ? 'animate-pulse' : ''}
          >
            {isListening ? 'Stop Recording' : 'Speak Your Answer'}
          </Button>
        ) : (
          <span className="text-xs text-gov-slate-500 italic">
            Voice input unsupported in this browser. Please use text input above.
          </span>
        )}

        <span className="text-[11px] text-gov-slate-500">
          {isListening ? '🎙️ Recording active (speak clearly)' : 'Direct speech-to-text input available'}
        </span>
      </div>
    </div>
  );
};
