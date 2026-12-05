import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { PlayerRepository } from '@players/domain/player-repository';
import {
  CreatePlayerPayload,
  ListPlayersFilters,
  Player,
  UpdatePlayerPayload,
} from '@players/domain/player-model';
import { PlayerResponseDto } from './dtos/player-api-dto';
import { PlayerApiMapper } from './player-api-mapper';

/**
 * Adaptador HTTP para /api/v1/players.
 * Implementa el puerto PlayerRepository.
 */
@Service({ autoProvided: false })
export class PlayerHttpAdapter extends PlayerRepository {
  private readonly http = inject(HttpClient);

  override getAll(filters?: ListPlayersFilters): Observable<Player[]> {
    let params = new HttpParams();
    const search = filters?.search?.trim();
    if (search) {
      params = params.set('search', search);
    }
    if (filters?.position) {
      params = params.set('position', filters.position);
    }

    return this.http
      .get<PlayerResponseDto[]>('/players', { params })
      .pipe(map((dtos) => dtos.map(PlayerApiMapper.toDomain)));
  }

  override getById(id: string): Observable<Player> {
    return this.http
      .get<PlayerResponseDto>(`/players/${id}`)
      .pipe(map(PlayerApiMapper.toDomain));
  }

  override create(payload: CreatePlayerPayload): Observable<Player> {
    const dto = PlayerApiMapper.toCreateDto(payload);
    return this.http
      .post<PlayerResponseDto>('/players', dto)
      .pipe(map(PlayerApiMapper.toDomain));
  }

  override update(
    id: string,
    payload: UpdatePlayerPayload
  ): Observable<Player> {
    const dto = PlayerApiMapper.toUpdateDto(payload);
    return this.http
      .patch<PlayerResponseDto>(`/players/${id}`, dto)
      .pipe(map(PlayerApiMapper.toDomain));
  }
}
