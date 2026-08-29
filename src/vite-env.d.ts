/// <reference types="vite/client" />

interface ImportMetaEnv{
  readonly VITE_GOOGLE_MAPS_API_KEY?:string;
  readonly VITE_GOOGLE_PLACES_COUNTRY?:string;
  readonly VITE_GOOGLE_PLACES_LANGUAGE?:string;
  readonly VITE_GOOGLE_PLACES_REGION?:string;
}

interface ImportMeta{readonly env:ImportMetaEnv}
