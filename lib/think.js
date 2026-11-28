// Think time: the pause a real shopper takes between two steps. Randomised so VUs never march in lockstep; never used
// to wait for the server (every request is synchronous, so there is nothing to wait for).
import { sleep } from 'k6';
import { THINK } from './config.js';

export function think(min = THINK.min, max = THINK.max) {
  sleep(min + Math.random() * (max - min));
}
