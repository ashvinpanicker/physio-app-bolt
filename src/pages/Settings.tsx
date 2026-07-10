import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  ArrowLeft, Mic, Volume2, SpeechIcon, 
  HelpCircle, ChevronRight, Trash, AlertCircle 
} from 'lucide-react';
import SpeechService from '../services/speechService';

const Settings: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeechAvailable, setIsSpeechAvailable] = useState(true);
  const speechService = SpeechService.getInstance();

  useEffect(() => {
    setVoices(speechService.getVoices());
    setIsSpeechAvailable(speechService.isSpeechAvailable());
  }, []);

  const handleVoiceToggle = () => {
    dispatch({
      type: 'SET_VOICE_SETTINGS',
      payload: { enabled: !state.voiceSettings.enabled }
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({
      type: 'SET_VOICE_SETTINGS',
      payload: { volume: parseFloat(e.target.value) }
    });
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({
      type: 'SET_VOICE_SETTINGS',
      payload: { rate: parseFloat(e.target.value) }
    });
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({
      type: 'SET_VOICE_SETTINGS',
      payload: { pitch: parseFloat(e.target.value) }
    });
  };

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedVoice = voices.find(voice => voice.voiceURI === e.target.value);
    dispatch({
      type: 'SET_VOICE_SETTINGS',
      payload: { voice: selectedVoice || null }
    });
  };

  const handleTestVoice = () => {
    if (!isSpeechAvailable) return;
    
    // Update speech service settings with current state
    speechService.setVoiceSettings({
      enabled: state.voiceSettings.enabled,
      volume: state.voiceSettings.volume,
      rate: state.voiceSettings.rate,
      pitch: state.voiceSettings.pitch,
      voice: state.voiceSettings.voice || undefined
    });
    
    // Test the voice settings
    speechService.speak("This is a test of the voice settings. You can adjust the volume, rate, and pitch to your preference.", true);
  };

  const handleShowVoiceGuide = () => {
    if (!isSpeechAvailable) return;
    
    const guideText = `
      Voice Command Guide:
      - Say "start" to begin an exercise
      - Say "stop" to pause the current exercise
      - Say "next" to move to the next set or exercise
      - Say "previous" to go back to the previous set or exercise
      - Say "timer 30 seconds" to set a timer
      - Say "10 reps" to set a rep count
      - Say "skip" to skip the current exercise
      - Say "help" to hear this guide again
    `;
    
    speechService.speak(guideText, true);
  };

  const handleClearData = () => {
    dispatch({ type: 'SET_ROUTINES', payload: [] });
    dispatch({ type: 'SET_SESSIONS', payload: [] });
    dispatch({ type: 'SET_CURRENT_ROUTINE', payload: null });
    setShowConfirmClear(false);
    navigate('/');
  };

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft size={20} className="mr-1" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <div className="w-8"></div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Voice Settings</h2>
          
          {!isSpeechAvailable && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="text-yellow-600 mt-0.5 mr-2" size={18} />
                <div>
                  <p className="text-yellow-800 font-medium">Speech synthesis is not available</p>
                  <p className="text-yellow-700 text-sm mt-1">
                    Your browser may not support speech synthesis or it may be blocked. Try using a different browser or check your browser settings.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                  <Mic className="text-blue-600" size={16} />
                </div>
                <span className="text-gray-700">Voice Feedback</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={state.voiceSettings.enabled}
                  onChange={handleVoiceToggle}
                  disabled={!isSpeechAvailable}
                />
                <div className={`w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 ${!isSpeechAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
              </label>
            </div>

            {state.voiceSettings.enabled && isSpeechAvailable && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                        <Volume2 className="text-purple-600" size={16} />
                      </div>
                      <span className="text-gray-700">Volume</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {Math.round(state.voiceSettings.volume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={state.voiceSettings.volume}
                    onChange={handleVolumeChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                        <SpeechIcon className="text-green-600" size={16} />
                      </div>
                      <span className="text-gray-700">Speech Rate</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {state.voiceSettings.rate}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={state.voiceSettings.rate}
                    onChange={handleRateChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mr-3">
                        <Volume2 className="text-orange-600" size={16} />
                      </div>
                      <span className="text-gray-700">Pitch</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {state.voiceSettings.pitch}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={state.voiceSettings.pitch}
                    onChange={handlePitchChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Voice</label>
                  <select
                    value={state.voiceSettings.voice?.voiceURI}
                    onChange={handleVoiceChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  >
                    {voices.map(voice => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleTestVoice}
                  disabled={!isSpeechAvailable || !state.voiceSettings.enabled}
                  className={`w-full px-4 py-2 rounded-lg transition-colors ${
                    !isSpeechAvailable || !state.voiceSettings.enabled
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  Test Voice Settings
                </button>
              </>
            )}
          </div>
        </div>
        
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Help & Support</h2>
          
          <div className="space-y-2">
            <button 
              onClick={handleShowVoiceGuide}
              disabled={!isSpeechAvailable || !state.voiceSettings.enabled}
              className={`flex items-center justify-between w-full p-2 rounded-lg transition-colors ${
                !isSpeechAvailable || !state.voiceSettings.enabled
                  ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                  <HelpCircle className="text-green-600" size={16} />
                </div>
                <span className="text-gray-700">Voice Command Guide</span>
              </div>
              <ChevronRight size={18} className="text-gray-400" />
            </button>
          </div>
        </div>
        
        <div className="p-4">
          <button
            onClick={() => setShowConfirmClear(true)}
            className="flex items-center text-red-600 hover:text-red-800"
          >
            <Trash size={18} className="mr-2" />
            Clear All Data
          </button>
        </div>
      </div>
      
      <div className="text-center text-gray-500 text-sm">
        <p>PhysioAssist v1.0.0</p>
        <p className="mt-1">&copy; 2025 PhysioAssist. All rights reserved.</p>
      </div>
      
      {showConfirmClear && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm mx-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Clear All Data</h3>
            <p className="text-gray-600 mb-4">
              This will permanently delete all your routines, exercises, and workout history. This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearData}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Clear Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;