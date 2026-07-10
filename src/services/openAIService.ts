import { Exercise } from '../types/types';

class OpenAIService {
  private static instance: OpenAIService;
  private apiKey: string | null = null;

  private constructor() {
    // Initialize with API key from environment variable
    this.apiKey = process.env.REACT_APP_OPENAI_API_KEY || null;
  }

  static getInstance(): OpenAIService {
    if (!OpenAIService.instance) {
      OpenAIService.instance = new OpenAIService();
    }
    return OpenAIService.instance;
  }

  setApiKey(key: string) {
    this.apiKey = key;
  }

  async generateExerciseRecommendations(injuryType: string): Promise<Exercise[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not set');
    }

    const prompt = `Generate 3 physiotherapy exercises for ${injuryType} injury. 
    For each exercise, provide:
    - A descriptive name
    - Type (timed or reps)
    - Duration (if timed) or number of reps (if reps)
    - Number of sets
    - Rest period between sets
    - Clear instructions
    
    Format the response as a JSON array of exercises with the following structure:
    {
      "name": string,
      "type": "timed" | "reps",
      "duration"?: number,
      "reps"?: number,
      "sets": number,
      "restBetweenSets": number,
      "instructions": string
    }`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a physiotherapy expert. Generate safe and effective exercises.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate recommendations');
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      // Parse the JSON response
      const exercises = JSON.parse(content) as Exercise[];
      
      // Add unique IDs to each exercise
      return exercises.map(exercise => ({
        ...exercise,
        id: `${injuryType.toLowerCase()}-${exercise.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`
      }));
    } catch (error) {
      console.error('Error generating exercise recommendations:', error);
      throw error;
    }
  }
}

export default OpenAIService; 