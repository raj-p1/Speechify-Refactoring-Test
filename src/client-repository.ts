import { JSONFilePreset } from "lowdb/node";
import { Client } from "./client.js";
import { createLRUCacheProvider } from "./lru-cache.js"

type DatabaseSchema = {
  clients: Client[];
  users: unknown[];
};
export class ClientRepository {
  private dbPromise = JSONFilePreset("db.json", {
    clients: [],
    users: [],
  });
  private cache = createLRUCacheProvider <Client | Client[] > ({
    ttl: 100000,
    itemLimit: 100,
  });

  public async getById(id: string): Promise < Client | null > {
  const cache = this.cache.get(id);
  if(cache && !Array.isArray(cache)) {
  return cache;
}

const db = await this.dbPromise;
const clients = db.data.clients as Client[];

const client = clients.find(c => c.id === id) || null;
if (!client) return null;
this.cache.set(id, client);

return {
  id: client.id,
  name: client.name,
};
  }

  public async getAll(): Promise < Client[] > {
  const cacheKey = "ALL_CLIENTS";

  const cached = this.cache.get(cacheKey);
  if(cached && Array.isArray(cached)) {
  return cached;
}

const db = await this.dbPromise;
const clients = db.data.clients as Client[];
this.cache.set(cacheKey, clients);
return clients;

  }


}
