import { chooseBestAction, type AIDifficulty } from '../engine/ai';
import type { EngineAction, GameState } from '../engine/types';

export interface AIWorkerRequest {
  state: GameState;
  difficulty: AIDifficulty;
}

export interface AIWorkerResponse {
  action: EngineAction | null;
}

self.onmessage = (event: MessageEvent<AIWorkerRequest>) => {
  const { state, difficulty } = event.data;
  const action = chooseBestAction(state, difficulty);
  const response: AIWorkerResponse = { action };
  self.postMessage(response);
};
