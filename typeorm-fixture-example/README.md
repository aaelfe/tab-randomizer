# TypeORM Fixture Loading for Unit Tests - Complete Guide

This directory contains a complete example of how to properly set up TypeORM fixture loading for unit tests.

## 📁 File Structure

```
typeorm-fixture-example/
├── test-database.setup.ts          # Test database configuration
├── reports-service.test.ts         # Example test using fixtures
├── package.json.example            # Required dependencies
├── fixtures/
│   ├── landlords.yml
│   ├── users.yml
│   ├── listings-and-tenancies.yml
│   └── charges-and-payments.yml
└── README.md                       # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install --save-dev typeorm-fixtures-cli sqlite3 jest ts-jest @types/jest
```

### 2. Set Up Test Database

Copy `test-database.setup.ts` to your project's test directory. This provides:
- **In-memory SQLite database** for fast, isolated tests
- **Database lifecycle management** (init, clean, close)
- **Automatic schema synchronization** from your entities

### 3. Create Fixture Files

Create YAML or JSON files in `fixtures/` directory. See the examples in this directory.

**Key points:**
- Use `entity:` to specify the TypeORM entity class name
- Use `items:` to define named fixture objects
- Use IDs to reference relationships between entities
- Dates should be in ISO 8601 format

### 4. Write Tests

See `reports-service.test.ts` for a complete example showing:
- ✅ Using REAL repositories instead of mocks
- ✅ Loading fixtures before each test
- ✅ Testing actual database queries
- ✅ Verifying relationships between entities
- ✅ Database cleanup between tests

## 🎯 Key Differences from Mock-Based Tests

### ❌ OLD WAY (Mocks)
```typescript
// Create mock repositories
mockLandlordRepo = {
  createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder)
}

// Create service with mocks
service = new ReportsService(
  mockLandlordRepo as Repository<Landlord>,
  mockUserRepo as Repository<User>
)

// Complex mock query builder setup
const mockQb = createMockQueryBuilder([...responses])
```

**Problems:**
- Complex mock setup
- Doesn't test real SQL queries
- Misses relationship issues
- Brittle (breaks on query changes)
- Doesn't validate data integrity

### ✅ NEW WAY (Fixtures)
```typescript
// Initialize real test database
dataSource = await initializeTestDatabase()

// Load fixtures
await loadFixtures({
  fixturesPath: 'fixtures',
  dataSource: dataSource,
})

// Use REAL repositories
landlordRepo = dataSource.getRepository(Landlord)
service = new ReportsService(landlordRepo, chargeRepo, userRepo)

// Test actual database behavior
const result = await service.getReportData('2024-02-01', '2024-04-30')
expect(result.landlords.length).toBeGreaterThan(0)
```

**Benefits:**
- Tests real SQL queries
- Validates entity relationships
- Catches database-level bugs
- Easier to maintain
- More confidence in tests

## 📝 Best Practices

### 1. Use In-Memory SQLite for Speed
```typescript
{
  type: 'sqlite',
  database: ':memory:',  // Fast, isolated, no cleanup needed
}
```

### 2. Clean Database Between Tests
```typescript
beforeEach(async () => {
  await cleanDatabase()  // Ensures test isolation
  await loadFixtures(...)
})
```

### 3. Only Mock External Services
```typescript
// ✅ Mock external APIs and services
mockAppConfigService = {
  getExcludedLandlordIds: jest.fn().mockResolvedValue([9])
}

// ❌ Don't mock database repositories
// Use real ones from test database!
```

### 4. Use Named Fixtures for Readability
```yaml
entity: User
items:
  tenant_john:  # Descriptive name
    id: 1
    email: john@example.com
    user_type: TENANT
```

### 5. Test Database Relationships
```typescript
it('can query real relationships', async () => {
  const landlord = await landlordRepo.findOne({
    where: { company_name: 'Alpha Rentals' },
    relations: ['listings', 'listings.tenancies']
  })

  expect(landlord.listings).toBeDefined()
  expect(landlord.listings[0].tenancies).toBeDefined()
})
```

## 🔧 Alternative: typeorm-extension

For a more modern approach, consider `typeorm-extension` (more actively maintained):

```bash
npm install --save-dev typeorm-extension
```

**Create seeder classes:**
```typescript
// src/db/seeds/landlord.seeder.ts
import { DataSource } from 'typeorm'
import { Seeder } from 'typeorm-extension'
import { Landlord } from '../entity/Landlord'

export class LandlordSeeder implements Seeder {
  async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Landlord)
    await repository.insert([
      { id: 1, company_name: 'Alpha Rentals', email: 'alpha@example.com' },
      { id: 2, company_name: 'Beta Housing', email: 'beta@example.com' },
    ])
  }
}
```

**Use in tests:**
```typescript
import { runSeeders } from 'typeorm-extension'

beforeEach(async () => {
  await cleanDatabase()
  await runSeeders(dataSource, {
    seeds: [LandlordSeeder, UserSeeder, ChargeSeeder]
  })
})
```

## 📊 Comparison: Fixtures vs Seeders

| Feature | YAML Fixtures | Seeder Classes |
|---------|--------------|----------------|
| **Ease of use** | ⭐⭐⭐⭐⭐ Very easy | ⭐⭐⭐ Moderate |
| **Type safety** | ⭐⭐ Limited | ⭐⭐⭐⭐⭐ Full TypeScript |
| **Complex data** | ⭐⭐⭐ Good | ⭐⭐⭐⭐⭐ Excellent |
| **Reusability** | ⭐⭐⭐⭐ Good | ⭐⭐⭐⭐⭐ Excellent |
| **Maintenance** | ⭐⭐⭐⭐ Easy | ⭐⭐⭐⭐ Good |

**Recommendation:**
- **YAML fixtures**: Simple tests, quick setup, readable
- **Seeder classes**: Complex logic, type safety, large datasets

## 🐛 Troubleshooting

### Issue: "Entity metadata not found"
**Solution:** Make sure all entities are registered in TestDataSource:
```typescript
entities: [Landlord, User, Charge, Payment, Tenancy, Listing]
```

### Issue: Tests interfere with each other
**Solution:**
1. Clean database between tests: `await cleanDatabase()`
2. Use `maxWorkers: 1` in Jest config for SQLite
3. Reload fixtures in `beforeEach` not `beforeAll`

### Issue: Fixtures not loading
**Solution:**
```typescript
// Check path is relative to project root or absolute
await loadFixtures({
  fixturesPath: path.join(__dirname, 'fixtures'),
  dataSource: dataSource,
})
```

### Issue: Relationship errors
**Solution:** Load fixtures in dependency order:
1. Parent entities first (Landlord, User)
2. Then child entities (Listing, Tenancy)
3. Then dependent entities (Charge, Payment)

## 📚 Further Reading

- [TypeORM Documentation](https://typeorm.io/)
- [typeorm-fixtures-cli](https://github.com/RobinCK/typeorm-fixtures)
- [typeorm-extension](https://github.com/tada5hi/typeorm-extension)
- [Jest Testing Best Practices](https://jestjs.io/docs/testing-frameworks)

## 💡 Summary

**The key insight:** Don't mock what you can test with real data!

By using fixtures with a real (in-memory) database, you get:
- ✅ **Faster development** - Less mock setup
- ✅ **Better tests** - Catch real bugs
- ✅ **Easier maintenance** - Tests break less often
- ✅ **More confidence** - Know your queries work

Your tests become **integration tests** that verify actual database behavior, not just mocked responses.
