import { GoogleGenAI } from '@google/genai';
import { Incident } from '../../types.js';

let geminiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: key });
  }
  return geminiClient;
}

export class GeminiDisasterAIService {
  /**
   * Generates AI situational analysis and tactical evacuation briefing
   */
  public static async generateTacticalBriefing(params: {
    criticalIncidents: Incident[];
    shelterOccupancyPct: number;
    weatherCondition?: string;
  }): Promise<{ briefing: string; keyDirectives: string[]; isAiGenerated: boolean }> {
    const ai = getGemini();

    if (!ai) {
      // Deterministic tactical briefing generator
      const totalTrapped = params.criticalIncidents.reduce(
        (acc, inc) => acc + (inc.affectedPeople?.total || 1),
        0
      );
      return {
        briefing: `SITREP (Sector 4 Mesh): ${params.criticalIncidents.length} critical priority incidents pending with ${totalTrapped} stranded civilians. Sector shelter capacity is at ${params.shelterOccupancyPct}%. Pre-emptive tactical boat evacuations active in low-lying river view sectors.`,
        keyDirectives: [
          'Prioritize ALS trauma evacuations for cardiac/infant emergencies in Sector 4',
          'Divert incoming citizen evacuations from Tagore Camp to Anna Depot',
          'Deploy Zodiac inflatable boats on VHF Channel 16 for rooftop rescues',
          'Maintain 3-hour water and food buffer reserve at secondary triage camps'
        ],
        isAiGenerated: false
      };
    }

    try {
      const summaryText = params.criticalIncidents
        .slice(0, 5)
        .map(
          i =>
            `- [${i.incidentCode}] ${i.emergencyType} (${i.priorityScore}/100): ${i.description} | Trapped: ${i.affectedPeople.total} (Injured: ${i.affectedPeople.injured}, Kids: ${i.affectedPeople.children})`
        )
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `You are the AI Chief of Operations for RescueGrid (Disaster Command Center).
Analyze these active emergency reports:
${summaryText}
Overall Shelter Occupancy: ${params.shelterOccupancyPct}%

Provide a concise 2-sentence SITREP summary followed by 3 actionable tactical military/EMS directives. Format as:
BRIEFING: <two sentences>
DIRECTIVES:
- <directive 1>
- <directive 2>
- <directive 3>`
      });

      const text = response.text || '';
      const parts = text.split('DIRECTIVES:');
      const briefing = parts[0]?.replace('BRIEFING:', '').trim() || text;
      const directives = parts[1]
        ? parts[1]
            .split('\n')
            .map(l => l.replace(/^-\s*/, '').trim())
            .filter(Boolean)
        : [
            'Deploy tactical paramedic teams to high-risk demographic clusters',
            'Enforce automated shelter diversion to mitigate 90%+ saturation',
            'Stage high-clearance rescue vehicles along flood boundary corridors'
          ];

      return {
        briefing,
        keyDirectives: directives,
        isAiGenerated: true
      };
    } catch (err) {
      console.warn('Gemini API call failed, falling back to deterministic SITREP:', err);
      return {
        briefing: `SITREP (Sector 4): ${params.criticalIncidents.length} critical emergency epicenters identified. Coordinated tactical deployment in effect.`,
        keyDirectives: [
          'Dispatch swift-water rescue craft to critical inundation coordinates',
          'Mobilize emergency trauma medical camps at staging perimeter',
          'Activate automated citizen evacuation SMS broadcasts'
        ],
        isAiGenerated: false
      };
    }
  }

  /**
   * Generates public warning broadcast message tailored to citizens
   */
  public static async draftPublicWarningAlert(hazard: string, sector: string): Promise<string> {
    const ai = getGemini();
    if (!ai) {
      return `EMERGENCY ALERT [${sector}]: Severe ${hazard} warning. Evacuate low-lying areas immediately to designated relief shelters. Emergency boats active on VHF Channel 16. Dial 112 for urgent rescue.`;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Draft an urgent, clear 140-character emergency broadcast warning for citizens in ${sector} experiencing ${hazard}. Include clear evacuation instructions.`
      });
      return response.text?.trim() || `URGENT ALERT: Severe ${hazard} in ${sector}. Evacuate immediately.`;
    } catch {
      return `EMERGENCY ALERT [${sector}]: Severe ${hazard} warning. Evacuate immediately to safe shelter.`;
    }
  }
}
