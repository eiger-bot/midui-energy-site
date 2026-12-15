// Only the Cloudflare Pages and D1 interfaces used by this site's analytics functions.
// No runtime bindings are created here.
interface PagesFunction<Bindings = unknown> {
  (context: {
    request: Request;
    env: Bindings;
    next(): Promise<Response>;
  }): Response | Promise<Response>;
}

interface D1PreparedStatement {
  bind(...values: Array<string | number | null>): D1PreparedStatement;
  run<T>(): Promise<{ success: boolean; results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T>(statements: D1PreparedStatement[]): Promise<Array<{ success: boolean; results: T[] }>>;
}

// The dashboard converts the countries geometry collection from the bundled world atlas.
declare module 'topojson-client' {
  type WorldAtlas = typeof import('world-atlas/countries-110m.json');
  export function feature(topology: WorldAtlas, countries: WorldAtlas['objects']['countries']): {
    type: 'FeatureCollection';
    features: Array<{ type: 'Feature'; properties: { name?: string }; geometry: unknown }>;
  };
}
