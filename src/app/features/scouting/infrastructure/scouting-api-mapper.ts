import {
  CreateScoutingReportPayload,
  ScoredScoutingReport,
  ScoutingReport,
  SearchScoutingReportsPayload,
} from '@scouting/domain/scouting-model';
import {
  CreateScoutingReportRequestDto,
  ScoredScoutingReportResponseDto,
  ScoutingReportResponseDto,
  SearchScoutingReportsRequestDto,
} from './dtos/scouting-api-dto';

/** Mapeador bidireccional entre DTOs de scouting y entidades de dominio */
export class ScoutingApiMapper {
  static toDomain(dto: ScoutingReportResponseDto): ScoutingReport {
    return {
      id: dto.id,
      title: dto.title,
      content: dto.content,
      playerId: dto.player_id,
      matchId: dto.match_id,
      author: dto.author,
      summary: dto.summary,
      tags: [...(dto.tags ?? [])],
      createdAt: dto.created_at,
    };
  }

  static toScoredDomain(dto: ScoredScoutingReportResponseDto): ScoredScoutingReport {
    return {
      report: ScoutingApiMapper.toDomain(dto.report),
      score: dto.score,
    };
  }

  static toCreateDto(payload: CreateScoutingReportPayload): CreateScoutingReportRequestDto {
    return {
      title: payload.title,
      content: payload.content,
      player_id: payload.playerId,
      match_id: payload.matchId,
      author: payload.author,
      summary: payload.summary,
      tags: [...payload.tags],
    };
  }

  static toSearchDto(payload: SearchScoutingReportsPayload): SearchScoutingReportsRequestDto {
    return {
      query: payload.query,
      top_k: payload.topK,
      player_id: payload.playerId,
    };
  }
}
