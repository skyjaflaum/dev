import { DurableObject } from 'cloudflare:workers';

export class FixtureRegistry extends DurableObject {
  #lookups = 0;

  resolve(origin) {
    this.#lookups++;
    return origin === this.env.FIXTURE_ORIGIN ? {
      state: 'active', origin, project_id: 'proj_c3_native', object_name: 'c3-native', generation: 3,
    } : null;
  }

  observations() {
    return this.#lookups;
  }
}

export class FixtureOwner extends DurableObject {
  #seeds = 0;

  c3SeedUsers(token, route, lane) {
    if (token !== this.env.FIXTURE_OWNER_TOKEN || route.origin !== this.env.FIXTURE_ORIGIN ||
        route.projectId !== 'proj_c3_native' || route.objectName !== 'c3-native' ||
        route.generation !== 3 || lane !== 'alpha') {
      throw new Error('Unexpected synthetic owner request');
    }
    this.#seeds++;
    return ['user_c3_fixture'];
  }

  observations() {
    return this.#seeds;
  }
}

export default { fetch: () => new Response(null, { status: 404 }) };
