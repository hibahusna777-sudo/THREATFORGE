export type CoOpPhase = 'waiting' | 'playing' | 'assessment' | 'complete';

export type CoOpPlayer = {
  id: string;
  name: string;
};

export type CoOpRoomSnapshot = {
  type: 'room.snapshot';
  protocolVersion: 1;
  code: string;
  ownerId: string;
  selfPlayerId: string;
  phase: CoOpPhase;
  stepIndex: number;
  stepCount: number;
  wrongAttempts: number;
  players: CoOpPlayer[];
};

export type CoOpServerMessage =
  | CoOpRoomSnapshot
  | {
      type: 'room.presence';
      ownerId?: string;
      players: CoOpPlayer[];
    }
  | {
      type: 'mission.action';
      playerId: string;
      command: string;
      accepted: boolean;
      output: string;
      stepIndex: number;
      phase: CoOpPhase;
      wrongAttempts: number;
    }
  | {
      type: 'mission.assessment';
      playerId: string;
      accepted: boolean;
      phase: CoOpPhase;
      wrongAttempts: number;
    }
  | {
      type: 'room.error';
      code: string;
      message: string;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPlayer(value: unknown): value is CoOpPlayer {
  return isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string';
}

function isPhase(value: unknown): value is CoOpPhase {
  return value === 'waiting' || value === 'playing' || value === 'assessment' || value === 'complete';
}

export function parseCoOpMessage(raw: string): CoOpServerMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || typeof value.type !== 'string') return null;

  if (
    value.type === 'room.snapshot'
    && value.protocolVersion === 1
    && typeof value.code === 'string'
    && typeof value.ownerId === 'string'
    && typeof value.selfPlayerId === 'string'
    && isPhase(value.phase)
    && Number.isInteger(value.stepIndex)
    && Number.isInteger(value.stepCount)
    && Number.isInteger(value.wrongAttempts)
    && Array.isArray(value.players)
    && value.players.every(isPlayer)
  ) {
    return value as CoOpRoomSnapshot;
  }

  if (
    value.type === 'room.presence'
    && Array.isArray(value.players)
    && value.players.every(isPlayer)
    && (value.ownerId === undefined || typeof value.ownerId === 'string')
  ) {
    return value as CoOpServerMessage & { type: 'room.presence' };
  }

  if (
    value.type === 'mission.action'
    && typeof value.playerId === 'string'
    && typeof value.command === 'string'
    && typeof value.accepted === 'boolean'
    && typeof value.output === 'string'
    && Number.isInteger(value.stepIndex)
    && isPhase(value.phase)
    && Number.isInteger(value.wrongAttempts)
  ) {
    return value as CoOpServerMessage & { type: 'mission.action' };
  }

  if (
    value.type === 'mission.assessment'
    && typeof value.playerId === 'string'
    && typeof value.accepted === 'boolean'
    && isPhase(value.phase)
    && Number.isInteger(value.wrongAttempts)
  ) {
    return value as CoOpServerMessage & { type: 'mission.assessment' };
  }

  if (
    value.type === 'room.error'
    && typeof value.code === 'string'
    && typeof value.message === 'string'
  ) {
    return value as CoOpServerMessage & { type: 'room.error' };
  }

  return null;
}

export const COOP_SERVER_URL = process.env.EXPO_PUBLIC_COOP_SERVER_URL?.trim() ?? '';
