import { Observable } from 'rxjs';
import {
  CreatePlayerPayload,
  ListPlayersFilters,
  Player,
  UpdatePlayerPayload,
} from './player-model';

/**
 * Puerto (interfaz abstracta) — define el contrato de datos para jugadores.
 */
export abstract class PlayerRepository {
  abstract getAll(filters?: ListPlayersFilters): Observable<Player[]>;
  abstract getById(id: string): Observable<Player>;
  abstract create(payload: CreatePlayerPayload): Observable<Player>;
  abstract update(
    id: string,
    payload: UpdatePlayerPayload
  ): Observable<Player>;
}
