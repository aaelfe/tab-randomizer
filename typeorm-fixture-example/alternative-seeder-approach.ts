/**
 * ALTERNATIVE APPROACH: Using typeorm-extension with Seeder Classes
 *
 * This approach uses TypeScript classes instead of YAML files.
 *
 * Pros:
 * - Full type safety
 * - Complex logic (calculations, conditionals, loops)
 * - IDE autocomplete and refactoring
 * - Can use factories and helpers
 *
 * Cons:
 * - More boilerplate
 * - Less readable for non-developers
 * - Harder to modify data without code changes
 */

import { DataSource } from 'typeorm'
import { Seeder, SeederFactoryManager, runSeeders } from 'typeorm-extension'
import { Landlord } from '@api/db/entity/Landlord'
import { User, UserType } from '@api/db/entity/User'
import { Listing } from '@api/db/entity/Listing'
import { Tenancy } from '@api/db/entity/Tenancy'
import { Charge } from '@api/db/entity/Charge'
import { Payment } from '@api/db/entity/Payment'

// ============================================================================
// SEEDER CLASSES
// ============================================================================

export class LandlordSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Landlord)

    await repository.insert([
      {
        id: 1,
        company_name: 'Alpha Rentals',
        email: 'alpha@example.com',
        created_at: new Date('2024-01-01'),
        updated_at: new Date('2024-01-01'),
      },
      {
        id: 2,
        company_name: 'Beta Housing',
        email: 'beta@example.com',
        created_at: new Date('2024-01-01'),
        updated_at: new Date('2024-01-01'),
      },
      {
        id: 3,
        company_name: 'Zebra Properties',
        email: 'zebra@example.com',
        created_at: new Date('2024-01-01'),
        updated_at: new Date('2024-01-01'),
      },
      {
        id: 9,
        company_name: 'Excluded Corp',
        email: 'excluded@example.com',
        created_at: new Date('2024-01-01'),
        updated_at: new Date('2024-01-01'),
      },
    ])
  }
}

export class UserSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(User)

    await repository.insert([
      {
        id: 1,
        email: 'john@example.com',
        first_name: 'John',
        last_name: 'Doe',
        user_type: UserType.TENANT,
        created_at: new Date('2024-02-01'),
        updated_at: new Date('2024-02-01'),
      },
      {
        id: 2,
        email: 'jane@example.com',
        first_name: 'Jane',
        last_name: 'Smith',
        user_type: UserType.TENANT,
        created_at: new Date('2024-03-01'),
        updated_at: new Date('2024-03-01'),
      },
      {
        id: 3,
        email: 'bob@example.com',
        first_name: 'Bob',
        last_name: 'Wilson',
        user_type: UserType.TENANT,
        created_at: new Date('2024-04-01'),
        updated_at: new Date('2024-04-01'),
      },
    ])
  }
}

export class ListingSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Listing)

    await repository.insert([
      {
        id: 1,
        landlordId: 1,
        address: '123 Main St',
        city: 'Boston',
        state: 'MA',
        created_at: new Date('2024-01-15'),
      },
      {
        id: 2,
        landlordId: 2,
        address: '456 Oak Ave',
        city: 'Boston',
        state: 'MA',
        created_at: new Date('2024-01-15'),
      },
    ])
  }
}

export class TenancySeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Tenancy)

    await repository.insert([
      {
        id: 1,
        listingId: 1,
        tenantId: 1,
        start_date: new Date('2024-02-01'),
        end_date: null,
        rent_amount: 2000.00,
        created_at: new Date('2024-02-01'),
      },
      {
        id: 2,
        listingId: 2,
        tenantId: 2,
        start_date: new Date('2024-03-01'),
        end_date: null,
        rent_amount: 1800.00,
        created_at: new Date('2024-03-01'),
      },
      {
        id: 3,
        listingId: 1,
        tenantId: 3,
        start_date: new Date('2024-04-01'),
        end_date: null,
        rent_amount: 2000.00,
        created_at: new Date('2024-04-01'),
      },
    ])
  }
}

export class ChargeAndPaymentSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const paymentRepo = dataSource.getRepository(Payment)
    const chargeRepo = dataSource.getRepository(Charge)

    // Insert payments first
    await paymentRepo.insert([
      { id: 1, status: 'succeeded', created_at: new Date('2024-02-05') },
      { id: 2, status: 'succeeded', created_at: new Date('2024-03-05') },
      { id: 3, status: 'pending', created_at: new Date('2024-04-05') },
    ])

    // Then charges
    await chargeRepo.insert([
      {
        id: 1,
        tenancyId: 1,
        paymentId: 1,
        type: 'rent',
        amount: 2000.00,
        created_at: new Date('2024-02-05'),
        paid_at: new Date('2025-02-05'),
        deleted_at: null,
      },
      {
        id: 2,
        tenancyId: 2,
        paymentId: 2,
        type: 'rent',
        amount: 1800.00,
        created_at: new Date('2024-03-05'),
        paid_at: new Date('2025-03-05'),
        deleted_at: null,
      },
      {
        id: 3,
        tenancyId: 1,
        paymentId: 1,
        type: 'deposit',
        amount: 500.00,
        created_at: new Date('2024-02-01'),
        paid_at: new Date('2025-02-01'),
        deleted_at: null,
      },
      {
        id: 4,
        tenancyId: 1,
        paymentId: 1,
        type: 'platform_fee',
        amount: 50.00,
        created_at: new Date('2024-02-05'),
        paid_at: new Date('2025-02-05'),
        deleted_at: null,
      },
      {
        id: 5,
        tenancyId: 2,
        paymentId: 2,
        type: 'platform_fee',
        amount: 45.00,
        created_at: new Date('2024-03-05'),
        paid_at: new Date('2025-03-05'),
        deleted_at: null,
      },
      {
        id: 6,
        tenancyId: 3,
        paymentId: 3,
        type: 'rent',
        amount: 2000.00,
        created_at: new Date('2024-04-05'),
        paid_at: null,
        deleted_at: null,
      },
    ])
  }
}

// ============================================================================
// ADVANCED: FACTORY PATTERN
// ============================================================================

/**
 * Factory function for creating users with default values
 * Useful for creating many similar test objects
 */
export function createUserFactory(overrides: Partial<User> = {}): User {
  return {
    id: Math.floor(Math.random() * 10000),
    email: `user${Date.now()}@example.com`,
    first_name: 'Test',
    last_name: 'User',
    user_type: UserType.TENANT,
    created_at: new Date(),
    updated_at: new Date(),
    ...overrides,
  } as User
}

/**
 * Factory-based seeder for generating large datasets
 */
export class BulkUserSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(User)

    // Generate 100 test users with a loop
    const users = Array.from({ length: 100 }, (_, i) =>
      createUserFactory({
        id: 1000 + i,
        email: `tenant${i}@example.com`,
        first_name: `Tenant${i}`,
      })
    )

    await repository.insert(users)
  }
}

// ============================================================================
// USING SEEDERS IN TESTS
// ============================================================================

/**
 * Example test file using seeder approach
 */
export async function exampleTestSetup(dataSource: DataSource) {
  // Option 1: Run all seeders
  await runSeeders(dataSource, {
    seeds: [
      LandlordSeeder,
      UserSeeder,
      ListingSeeder,
      TenancySeeder,
      ChargeAndPaymentSeeder,
    ],
  })

  // Option 2: Run specific seeders
  const landlordSeeder = new LandlordSeeder()
  await landlordSeeder.run(dataSource)

  const userSeeder = new UserSeeder()
  await userSeeder.run(dataSource)
}

/**
 * Complete test example using seeders
 */
import { ReportsService } from '../../src/services/reports-service'
import { initializeTestDatabase, cleanDatabase, closeTestDatabase } from './test-database.setup'

describe('ReportsService (with seeders)', () => {
  let dataSource: DataSource
  let service: ReportsService

  beforeAll(async () => {
    dataSource = await initializeTestDatabase()
  })

  beforeEach(async () => {
    await cleanDatabase()

    // Run seeders instead of loading YAML fixtures
    await runSeeders(dataSource, {
      seeds: [
        LandlordSeeder,
        UserSeeder,
        ListingSeeder,
        TenancySeeder,
        ChargeAndPaymentSeeder,
      ],
    })

    const landlordRepo = dataSource.getRepository(Landlord)
    const chargeRepo = dataSource.getRepository(Charge)
    const userRepo = dataSource.getRepository(User)

    const mockAppConfigService = {
      getExcludedLandlordIds: jest.fn().mockResolvedValue([9]),
    } as any

    service = new ReportsService(landlordRepo, chargeRepo, userRepo, mockAppConfigService)
  })

  afterAll(async () => {
    await closeTestDatabase()
  })

  it('returns data using seeded fixtures', async () => {
    const result = await service.getReportData('2024-02-01', '2024-04-30')

    expect(result.landlords.length).toBeGreaterThan(0)
    expect(result.totals.grossVolume).toBeGreaterThan(0)
  })

  it('can create custom test data on the fly', async () => {
    // Create additional test data just for this test
    const userRepo = dataSource.getRepository(User)
    const newUser = createUserFactory({
      email: 'special@example.com',
      first_name: 'Special',
    })
    await userRepo.save(newUser)

    const count = await service.getTenantSignupsCount()
    expect(count).toBe(4) // 3 from seeder + 1 just created
  })
})

// ============================================================================
// COMPARISON SUMMARY
// ============================================================================

/*
YAML Fixtures:
  ✅ Simple and readable
  ✅ Easy to edit without code changes
  ✅ Great for non-developers
  ✅ Quick to set up
  ❌ No type safety
  ❌ Limited to static data
  ❌ Hard to generate dynamic data

Seeder Classes:
  ✅ Full TypeScript type safety
  ✅ Can use logic (loops, conditionals)
  ✅ Can generate large datasets
  ✅ IDE support (autocomplete, refactoring)
  ✅ Can use factory patterns
  ❌ More boilerplate
  ❌ Harder for non-developers
  ❌ Requires recompile to change data

RECOMMENDATION:
- Start with YAML fixtures for simplicity
- Move to seeders if you need:
  * Complex data generation
  * Large datasets (100+ records)
  * Dynamic test data
  * Factory patterns
  * Strong typing
*/
