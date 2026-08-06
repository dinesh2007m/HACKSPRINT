import React from 'react';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { Button } from '../ui/Button';
import { Volume2, VolumeX } from 'lucide-react';

export const SpeechSynthesisButton = ({
  text,
  langCode = 'en',
  label = 'Listen',
  className,
}) => {
  const { isSpeaking, isSupported, speak, stop } = useTextToSpeech();

  if (!isSupported || !text) return null;

  const handleClick = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text, langCode);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      icon={isSpeaking ? VolumeX : Volume2}
      className={className}
      aria-label="Listen to question read aloud"
    >
      {isSpeaking ? 'Stop Audio' : label}
    </Button>
  );
};
