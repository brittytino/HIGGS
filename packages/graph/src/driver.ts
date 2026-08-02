import neo4j, { Driver, Session as Neo4jSession } from "neo4j-driver";

// ─── Singleton Neo4j Driver ───────────────────────────────────────────────────

let driver: Driver | null = null;

export function getDriver(): Driver {
  if (!driver) {
    const uri = process.env.NEO4J_URI;
    const user = process.env.NEO4J_USER;
    const password = process.env.NEO4J_PASSWORD;

    if (!uri || !user || !password) {
      throw new Error(
        "Neo4j configuration missing. Set NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD env vars."
      );
    }

    driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
      maxConnectionPoolSize: 50,
      connectionAcquisitionTimeout: 30000,
      connectionTimeout: 5000,
    });
  }

  return driver;
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}

export function getSession(database?: string): Neo4jSession {
  return getDriver().session({
    database: database ?? process.env.NEO4J_DATABASE ?? "neo4j",
  });
}

/**
 * Run a Cypher query in a managed session.
 * Automatically closes the session after execution.
 */
export async function runQuery<T = unknown>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = getSession();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((r) => r.toObject() as T);
  } finally {
    await session.close();
  }
}

/**
 * Run a Cypher query within a write transaction.
 */
export async function runWriteQuery<T = unknown>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = getSession();
  try {
    const result = await session.executeWrite((tx) => tx.run(cypher, params));
    return result.records.map((r) => r.toObject() as T);
  } finally {
    await session.close();
  }
}

export { Driver, Neo4jSession };
