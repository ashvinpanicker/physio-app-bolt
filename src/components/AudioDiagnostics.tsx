import React, { useState, useEffect } from 'react';
import SpeechService from '../services/speechService';

const AudioDiagnostics: React.FC = () => {
  const [speechStatus, setSpeechStatus] = useState<{
    available: boolean;
    voices: number;
    currentVoice: string | null;
  }>({
    available: false,
    voices: 0,
    currentVoice: null
  });

  const speechService = SpeechService.getInstance();

  useEffect(() => {
    // Initial status check
    checkSpeechStatus();
  }, []);

  const checkSpeechStatus = () => {
    const voices = speechService.getVoices();
    const currentVoice = speechService.getCurrentVoice();
    
    setSpeechStatus({
      available: speechService.isSpeechAvailable(),
      voices: voices.length,
      currentVoice: currentVoice?.name || null
    });
  };

  const testSpeech = () => {
    speechService.speak('Testing speech synthesis. Can you hear this?', true);
  };

  const testCountdown = () => {
    for (let i = 3; i > 0; i--) {
      setTimeout(() => {
        speechService.speak(i.toString(), true);
      }, (3 - i) * 1000);
    }
  };

  return (
    <div className="fixed bottom-20 left-4 bg-white p-4 rounded-lg shadow-lg z-50">
      <h3 className="text-lg font-semibold mb-2">Audio Diagnostics</h3>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center">
          <span className="w-32">Speech Available:</span>
          <span className={`font-medium ${speechStatus.available ? 'text-green-600' : 'text-red-600'}`}>
            {speechStatus.available ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex items-center">
          <span className="w-32">Available Voices:</span>
          <span className="font-medium">{speechStatus.voices}</span>
        </div>
        
        <div className="flex items-center">
          <span className="w-32">Current Voice:</span>
          <span className="font-medium">{speechStatus.currentVoice || 'None'}</span>
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={testSpeech}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Test Speech
        </button>
        
        <button
          onClick={testCountdown}
          className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          Test Countdown
        </button>
        
        <button
          onClick={checkSpeechStatus}
          className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
        >
          Refresh Status
        </button>
      </div>
    </div>
  );
};

export default AudioDiagnostics; 