import {
  Player,
  PreferredFoot,
  PrimaryPosition,
} from './player-model';

const POSITION_LABELS: Record<PrimaryPosition, string> = {
  GK: 'Portero (GK)',
  DF: 'Defensa (DF)',
  MF: 'Centrocampista (MF)',
  FW: 'Delantero (FW)',
};

const FOOT_LABELS: Record<PreferredFoot, string> = {
  left: 'Izquierdo',
  right: 'Derecho',
  both: 'Ambidiestro',
};

export function getPositionLabel(position: PrimaryPosition): string {
  return POSITION_LABELS[position] ?? position;
}

export function getPreferredFootLabel(foot: PreferredFoot): string {
  return FOOT_LABELS[foot] ?? foot;
}

export function getPlayerDisplayName(player: Player): string {
  return player.knownName || `${player.firstName} ${player.lastName}`;
}
