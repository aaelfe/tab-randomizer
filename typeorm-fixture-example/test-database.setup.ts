import { DataSource } from 'typeorm'
import { Landlord } from '../src/db/entity/Landlord'
import { User } from '../src/db/entity/User'
import { Charge } from '../src/db/entity/Charge'
import { Payment } from '../src/db/entity/Payment'
import { Tenancy } from '../src/db/entity/Tenancy'
import { Listing } from '../src/db/entity/Listing'
import { Application } from '../src/db/entity/Application'

/**
 * Test DataSource using in-memory SQLite for fast, isolated tests.
 * Each test suite gets a fresh database.
 */
export const TestDataSource = new DataSource({
  type: 'sqlite',
  database: ':memory:', // In-memory for speed
  synchronize: true, // Auto-create schema from entities
  dropSchema: true, // Clean slate each time
  entities: [
    Landlord,
    User,
    Charge,
    Payment,
    Tenancy,
    Listing,
    Application,
    // Add all your entities here
  ],
  logging: false, // Set to true for debugging
})

/**
 * Initialize the test database.
 * Call this in your test setup (beforeAll/beforeEach).
 */
export async function initializeTestDatabase(): Promise<DataSource> {
  if (!TestDataSource.isInitialized) {
    await TestDataSource.initialize()
  }
  return TestDataSource
}

/**
 * Clean all tables in the database.
 * Call this between tests to ensure isolation.
 */
export async function cleanDatabase(): Promise<void> {
  if (!TestDataSource.isInitialized) {
    return
  }

  const entities = TestDataSource.entityMetadatas

  for (const entity of entities) {
    const repository = TestDataSource.getRepository(entity.name)
    await repository.query(`DELETE FROM ${entity.tableName}`)
  }
}

/**
 * Close the test database connection.
 * Call this in your test teardown (afterAll).
 */
export async function closeTestDatabase(): Promise<void> {
  if (TestDataSource.isInitialized) {
    await TestDataSource.destroy()
  }
}
