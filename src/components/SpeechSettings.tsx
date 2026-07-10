import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import SpeechService from '../services/speechService';

const SpeechSettings: React.FC = () => {
  const speechService = SpeechService.getInstance();
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Get available voices
    const availableVoices = speechService.getVoices();
    setVoices(availableVoices);
    setSelectedVoice(speechService.getCurrentVoice());

    // Listen for voices changed event
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      const updatedVoices = speechService.getVoices();
      setVoices(updatedVoices);
    });
  }, []);

  const handleToggleEnabled = () => {
    const newEnabled = !enabled;
    setEnabled(newEnabled);
    speechService.setVoiceSettings({
      enabled: newEnabled,
      volume,
      rate,
      pitch,
      voice: selectedVoice
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    speechService.setVoiceSettings({
      enabled,
      volume: newVolume,
      rate,
      pitch,
      voice: selectedVoice
    });
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value);
    setRate(newRate);
    speechService.setVoiceSettings({
      enabled,
      volume,
      rate: newRate,
      pitch,
      voice: selectedVoice
    });
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPitch = parseFloat(e.target.value);
    setPitch(newPitch);
    speechService.setVoiceSettings({
      enabled,
      volume,
      rate,
      pitch: newPitch,
      voice: selectedVoice
    });
  };

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const voiceName = e.target.value;
    const voice = voices.find(v => v.name === voiceName) || null;
    setSelectedVoice(voice);
    speechService.setVoiceSettings({
      enabled,
      volume,
      rate,
      pitch,
      voice
    });
  };

  const handleTestVoice = () => {
    speechService.speak("Testing voice settings. Can you hear this clearly?", true);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 ${
          enabled ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
        }`}
        aria-label="Speech settings"
      >
        {enabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
      </button>

      {isOpen && (
        <div className="absolute bottom-16 left-0 w-80 bg-white rounded-lg shadow-xl p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Speech Settings</h3>
            <button
              onClick={handleToggleEnabled}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Voice
              </label>
              <select
                value={selectedVoice?.name || ''}
                onChange={handleVoiceChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {voices.map(voice => (
                  <option key={voice.name} value={voice.name}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Volume
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Speech Rate
              </label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={rate}
                onChange={handleRateChange}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pitch
              </label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={pitch}
                onChange={handlePitchChange}
                className="w-full"
              />
            </div>

            <button
              onClick={handleTestVoice}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              Test Voice
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpeechSettings; 