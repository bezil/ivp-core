import type { App, InjectionKey } from 'vue';
import { createIvpVerifier } from '../verifier';
import type { IvpPluginOptions, IvpVerifier } from '../types';

export const ivpVerifierKey: InjectionKey<IvpVerifier> = Symbol('ivp-verifier');

export function createIvpPlugin(options: IvpPluginOptions = {}) {
  const verifier = createIvpVerifier(options);

  return {
    install(app: App) {
      app.provide(ivpVerifierKey, verifier);
      app.config.globalProperties.$ivp = verifier;
    }
  };
}
