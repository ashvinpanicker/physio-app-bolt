class SpeechService {
  private static instance: SpeechService;
  private synthesis!: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private isAvailable: boolean = false;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private settings = {
    enabled: true,
    volume: 1,
    rate: 1,
    pitch: 1
  };

  private constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
      this.isAvailable = true;
      
      // Load voices
      this.loadVoices();
      
      // Handle voice loading
      if (this.synthesis.onvoiceschanged !== undefined) {
        this.synthesis.onvoiceschanged = this.loadVoices.bind(this);
      }

      // Log initial state
      console.log('SpeechService initialized:', {
        available: this.isAvailable,
        voices: this.voices.length,
        preferredVoice: this.preferredVoice?.name
      });
    } else {
      console.error('Speech synthesis not available in this browser');
    }
  }

  public static getInstance(): SpeechService {
    if (!SpeechService.instance) {
      SpeechService.instance = new SpeechService();
    }
    return SpeechService.instance;
  }

  private loadVoices() {
    if (!this.isAvailable) return;
    
    this.voices = this.synthesis.getVoices();
    
    // Try to find a preferred voice
    if (!this.preferredVoice) {
      // Prefer English voices
      const englishVoice = this.voices.find(voice => 
        voice.lang.startsWith('en-') && voice.localService
      );
      this.preferredVoice = englishVoice || this.voices[0];
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  public getCurrentVoice(): SpeechSynthesisVoice | null {
    return this.preferredVoice;
  }

  public setVoiceSettings(settings: {
    enabled?: boolean;
    volume?: number;
    rate?: number;
    pitch?: number;
    voice?: SpeechSynthesisVoice | null;
  }) {
    this.settings = { ...this.settings, ...settings };
    if (settings.voice !== undefined) {
      this.preferredVoice = settings.voice;
    }
  }

  public isSpeechAvailable(): boolean {
    return this.isAvailable;
  }

  public speak(text: string, interrupt: boolean = false) {
    if (!this.isAvailable || !this.settings.enabled) {
      console.warn('Speech not available or disabled:', {
        available: this.isAvailable,
        enabled: this.settings.enabled
      });
      return;
    }

    if (interrupt) {
      this.stop();
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.preferredVoice) {
        utterance.voice = this.preferredVoice;
      }
      utterance.volume = this.settings.volume;
      utterance.rate = this.settings.rate;
      utterance.pitch = this.settings.pitch;

      // Add event listeners for debugging
      utterance.onstart = () => console.log('Speech started:', text);
      utterance.onend = () => console.log('Speech ended:', text);
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', {
          error: event.error,
          text
        });
        this.isAvailable = false;
      };

      this.synthesis.speak(utterance);
    } catch (error) {
      console.error('Error creating speech utterance:', error);
      this.isAvailable = false;
    }
  }

  public stop() {
    if (!this.isAvailable) return;
    this.synthesis.cancel();
  }

  public announceExerciseStart(exerciseName: string, setNumber: number, totalSets: number) {
    this.speak(`Starting ${exerciseName}. Set ${setNumber} of ${totalSets}.`, true);
  }

  public announceSetComplete() {
    this.speak("Set complete!", true);
  }

  public announceRestPeriod(seconds: number) {
    this.speak(`Rest for ${seconds} seconds.`, true);
  }

  public announceNextSet() {
    this.speak("Starting next set.", true);
  }

  public announceWorkoutComplete() {
    this.speak("Workout complete! Great job!", true);
  }

  public announceCountdown(seconds: number) {
    if (seconds > 0) {
      this.speak(seconds.toString(), true);
    }
  }
}

export default SpeechService;