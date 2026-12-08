import { Observable } from 'rxjs';
import {
  CreateRosterPayload,
  Roster,
  UpdateRosterPayload,
} from './roster-model';

/**
 * Puerto (interfaz abstracta) — define el contrato de datos para plantillas.
 */
export abstract class RosterRepository {
  abstract create(payload: CreateRosterPayload): Observable<Roster>;
  abstract getByTeamId(teamId: string, seasonId: string): Observable<Roster[]>;
  abstract update(
    membershipId: string,
    payload: UpdateRosterPayload
  ): Observable<Roster>;
}
