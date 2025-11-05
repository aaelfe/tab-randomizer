# Quick Reference: TypeORM Fixture Testing

## 🚀 5-Minute Setup

### 1. Install Dependencies
```bash
npm install --save-dev typeorm-fixtures-cli sqlite3 @types/jest ts-jest
```

### 2. Copy Test Setup File
Copy `test-database.setup.ts` to your test directory.

### 3. Create Fixture File
```yaml
# fixtures/users.yml
entity: User
items:
  user1:
    id: 1
    email: test@example.com
    name: Test User
```

### 4. Write Test
```typescript
import { loadFixtures } from 'typeorm-fixtures-cli'
import { TestDataSource, initializeTestDatabase, cleanDatabase } from './test-database.setup'

describe('MyService', () => {
  let dataSource: DataSource

  beforeAll(async () => {
    dataSource = await initializeTestDatabase()
  })

  beforeEach(async () => {
    await cleanDatabase()
    await loadFixtures({
      fixturesPath: 'fixtures',
      dataSource: dataSource,
    })
  })

  it('works with real data', async () => {
    const repo = dataSource.getRepository(User)
    const user = await repo.findOneBy({ id: 1 })
    expect(user.email).toBe('test@example.com')
  })
})
```

## 📋 Common Patterns

### Load Multiple Fixture Files
```typescript
await loadFixtures({
  fixturesPath: 'fixtures',  // Loads all .yml files in directory
  dataSource: dataSource,
})
```

### Load Specific Fixture
```typescript
await loadFixtures({
  fixturesPath: 'fixtures/users.yml',  // Single file
  dataSource: dataSource,
})
```

### Fixture with Relationships
```yaml
entity: Landlord
items:
  landlord1:
    id: 1
    name: Acme Properties

---
entity: Listing
items:
  listing1:
    id: 1
    landlordId: 1  # References landlord1
    address: 123 Main St
```

### Test with Multiple Scenarios
```typescript
describe('different scenarios', () => {
  it('scenario 1: empty database', async () => {
    await cleanDatabase()
    // Test with no data
  })

  it('scenario 2: with fixtures', async () => {
    await cleanDatabase()
    await loadFixtures({ fixturesPath: 'fixtures', dataSource })
    // Test with fixture data
  })

  it('scenario 3: custom data', async () => {
    await cleanDatabase()
    const repo = dataSource.getRepository(User)
    await repo.save({ email: 'custom@example.com' })
    // Test with custom data
  })
})
```

## 🎯 Key Principles

1. **Use real repositories, not mocks**
   ```typescript
   ❌ mockRepo = { find: jest.fn() }
   ✅ repo = dataSource.getRepository(Entity)
   ```

2. **Clean between tests**
   ```typescript
   beforeEach(async () => {
     await cleanDatabase()  // Essential!
     await loadFixtures(...)
   })
   ```

3. **Only mock external services**
   ```typescript
   ✅ mockEmailService = { send: jest.fn() }
   ✅ mockPaymentGateway = { charge: jest.fn() }
   ❌ mockDatabase = { query: jest.fn() }  // NO!
   ```

4. **Test real queries**
   ```typescript
   ✅ const users = await userService.findActive()
   ❌ expect(mockRepo.find).toHaveBeenCalled()
   ```

## ⚠️ Common Mistakes

### Mistake 1: Not cleaning database
```typescript
❌ beforeAll(async () => await loadFixtures(...))
✅ beforeEach(async () => {
     await cleanDatabase()
     await loadFixtures(...)
   })
```

### Mistake 2: Wrong fixture path
```typescript
❌ fixturesPath: './fixtures'  // May not resolve correctly
✅ fixturesPath: path.join(__dirname, '../fixtures')
```

### Mistake 3: Missing foreign keys
```yaml
❌ listing1:
     landlordId: 999  # Landlord doesn't exist!

✅ listing1:
     landlordId: 1  # Matches landlord1.id
```

### Mistake 4: Parallel test execution with SQLite
```json
❌ "jest": { "maxWorkers": 4 }
✅ "jest": { "maxWorkers": 1 }  // SQLite needs sequential
```

## 🐛 Debugging Tips

### Enable SQL logging
```typescript
export const TestDataSource = new DataSource({
  // ...
  logging: true,  // Shows all SQL queries
})
```

### Check loaded data
```typescript
it('debug fixture loading', async () => {
  const users = await dataSource.getRepository(User).find()
  console.log('Loaded users:', users)
  expect(users.length).toBe(3)
})
```

### Validate relationships
```typescript
it('check relationships loaded', async () => {
  const landlord = await dataSource
    .getRepository(Landlord)
    .findOne({ where: { id: 1 }, relations: ['listings'] })

  expect(landlord.listings).toBeDefined()
  expect(landlord.listings.length).toBeGreaterThan(0)
})
```

## 📦 Complete package.json Jest Config

```json
{
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node",
    "setupFilesAfterEnv": ["<rootDir>/tests/jest.setup.ts"],
    "testTimeout": 30000,
    "maxWorkers": 1,
    "collectCoverageFrom": ["src/**/*.ts"],
    "testMatch": ["**/*.test.ts", "**/*.spec.ts"]
  }
}
```

## 🔗 Resources

- [Full Example](./reports-service.test.ts) - Complete working test
- [README](./README.md) - Detailed documentation
- [Alternative Approach](./alternative-seeder-approach.ts) - Using seeder classes
- [TypeORM Docs](https://typeorm.io/) - Official documentation
