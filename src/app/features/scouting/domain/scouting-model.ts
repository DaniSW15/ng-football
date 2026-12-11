/** Informe técnico de scouting indexado con embeddings vectoriales */
export interface ScoutingReport {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly playerId: string | null;
  readonly matchId: string | null;
  readonly author: string;
  readonly summary: string | null;
  readonly tags: readonly string[];
  readonly createdAt: string;
}

/** Resultado de búsqueda semántica RAG con puntaje de similitud coseno */
export interface ScoredScoutingReport {
  readonly report: ScoutingReport;
  readonly score: number;
}

/** Payload para crear informe (POST /api/v1/scouting/reports) */
export interface CreateScoutingReportPayload {
  readonly title: string;
  readonly content: string;
  readonly playerId: string | null;
  readonly matchId: string | null;
  readonly author: string;
  readonly summary: string | null;
  readonly tags: readonly string[];
}

/** Payload para búsqueda semántica (POST /api/v1/scouting/reports/search) */
export interface SearchScoutingReportsPayload {
  readonly query: string;
  readonly topK: number;
  readonly playerId: string | null;
}

/** Modelo Signal Forms para crear informe de scouting */
export interface CreateScoutingReportFormModel {
  readonly title: string;
  readonly content: string;
  readonly playerId: string;
  readonly matchId: string;
  readonly author: string;
  readonly summary: string;
  readonly tagsText: string;
}

/** Modelo Signal Forms para búsqueda semántica */
export interface SearchScoutingFormModel {
  readonly query: string;
  readonly topK: string;
  readonly playerId: string;
}
