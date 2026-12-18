declare const __PROVIDER__: string;
declare const __DEBUG__: boolean;
declare const __STAGING__: boolean;
declare const __PRODUCTION__: string;
declare const __KMS__: boolean;
declare const __ENABLE_LOGS__: boolean;
declare const __NODE_ENV__: string;
declare const __GAMENAME__: string;
declare const __KUMU_VERSION__: string;
declare const __THREED_VERSION__: string;
declare const __GAME_VERSION__: string;
declare const __FULL_VERSION__: string;

declare module '*.css';

interface ImportMetaEnv {
  readonly DEV: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
