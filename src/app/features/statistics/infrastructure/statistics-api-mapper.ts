import { StandingRow, TeamSeasonStats } from '@statistics/domain/statistics-model';
import {
  StandingRowResponseDto,
  TeamSeasonStatsResponseDto,
} from './dtos/statistics-api-dto';

/** Mapeador bidireccional entre DTOs de estadísticas y entidades de dominio */
export class StatisticsApiMapper {
  static toStandingRowDomain(dto: StandingRowResponseDto): StandingRow {
    return {
      position: dto.position,
      teamId: dto.team_id,
      played: dto.played,
      won: dto.won,
      drawn: dto.drawn,
      lost: dto.lost,
      goalsFor: dto.goals_for,
      goalsAgainst: dto.goals_against,
      goalDifference: dto.goal_difference,
      points: dto.points,
    };
  }

  static toTeamStatsDomain(dto: TeamSeasonStatsResponseDto): TeamSeasonStats {
    return {
      teamId: dto.team_id,
      seasonId: dto.season_id,
      matchesPlayed: dto.matches_played,
      wins: dto.wins,
      draws: dto.draws,
      losses: dto.losses,
      goalsScored: dto.goals_scored,
      goalsConceded: dto.goals_conceded,
      goalDifference: dto.goal_difference,
      points: dto.points,
      cleanSheets: dto.clean_sheets,
      winRatePercentage: dto.win_rate_percentage,
      averageGoalsScored: dto.average_goals_scored,
      averageGoalsConceded: dto.average_goals_conceded,
    };
  }
}
