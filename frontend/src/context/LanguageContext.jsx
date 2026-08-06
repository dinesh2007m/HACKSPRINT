import React, { createContext, useState, useEffect } from 'react';

export const LanguageContext = createContext(null);

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
];

export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    return localStorage.getItem('gov_survey_language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('gov_survey_language', currentLanguage);
  }, [currentLanguage]);

  const setLanguage = (code) => {
    const exists = SUPPORTED_LANGUAGES.some((l) => l.code === code);
    if (exists) {
      setCurrentLanguage(code);
    }
  };

  const getLanguageMeta = (code = currentLanguage) => {
    return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        supportedLanguages: SUPPORTED_LANGUAGES,
        getLanguageMeta,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};
