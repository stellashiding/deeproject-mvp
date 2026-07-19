import { getDatabase } from "../db/mongo.js";

const now = () => new Date();

export class RecordsRepository {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  collection() {
    return getDatabase().collection(this.collectionName);
  }

  async upsert(filter, record) {
    const updatedAt = now();
    await this.collection().updateOne(
      filter,
      {
        $set: { ...record, updated_at: updatedAt },
        $setOnInsert: { created_at: updatedAt }
      },
      { upsert: true }
    );
    return this.collection().findOne(filter, { projection: { _id: 0 } });
  }

  async insertOnce(uniqueFilter, record) {
    const existing = await this.collection().findOne(uniqueFilter, { projection: { _id: 0 } });
    if (existing) return { record: existing, duplicate: true };
    const stored = { ...record, created_at: now() };
    await this.collection().insertOne(stored);
    const { _id, ...publicRecord } = stored;
    return { record: publicRecord, duplicate: false };
  }

  findOne(filter) {
    return this.collection().findOne(filter, { projection: { _id: 0 } });
  }

  findMany(filter, { limit = 100, sort = { created_at: -1 } } = {}) {
    return this.collection()
      .find(filter, { projection: { _id: 0 } })
      .sort(sort)
      .limit(Math.min(Math.max(Number(limit) || 100, 1), 500))
      .toArray();
  }
}
