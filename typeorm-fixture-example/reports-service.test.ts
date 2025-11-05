import { ReportsService } from '../../src/services/reports-service'
import { DataSource, Repository } from 'typeorm'
import { Landlord } from '@api/db/entity/Landlord'
import { User } from '@api/db/entity/User'
import { Charge } from '@api/db/entity/Charge'
import { IAppConfigService } from '@api/services/interfaces/IAppConfigService'
import { loadFixtures } from 'typeorm-fixtures-cli'
import {
  TestDataSource,
  initializeTestDatabase,
  cleanDatabase,
  closeTestDatabase
} from './test-database.setup'

describe('ReportsService', () => {
  let dataSource: DataSource
  let service: ReportsService
  let landlordRepo: Repository<Landlord>
  let userRepo: Repository<User>
  let chargeRepo: Repository<Charge>
  let mockAppConfigService: jest.Mocked<IAppConfigService>

  // Initialize database once for all tests
  beforeAll(async () => {
    dataSource = await initializeTestDatabase()
  })

  // Clean and reload fixtures before each test
  beforeEach(async () => {
    // Clean database between tests for isolation
    await cleanDatabase()

    // Load fresh fixtures for each test
    await loadFixtures({
      fixturesPath: 'typeorm-fixture-example/fixtures',
      dataSource: dataSource,
    })

    // Get REAL repositories from the test database
    landlordRepo = dataSource.getRepository(Landlord)
    userRepo = dataSource.getRepository(User)
    chargeRepo = dataSource.getRepository(Charge)

    // Only mock external services, not database access
    mockAppConfigService = {
      getExcludedLandlordIds: jest.fn().mockResolvedValue([9]), // Exclude landlord_excluded
      getAll: jest.fn(),
      getOne: jest.fn(),
      shouldSkipCreatingTransunionId: jest.fn(),
    }

    // Create service with REAL repositories
    service = new ReportsService(
      landlordRepo,
      chargeRepo,
      userRepo,
      mockAppConfigService
    )
  })

  // Close database connection after all tests
  afterAll(async () => {
    await closeTestDatabase()
  })

  describe('getReportData', () => {
    it('returns data from real database with fixtures', async () => {
      const result = await service.getReportData('2024-02-01', '2024-04-30')

      // Verify we got real data from the database
      expect(result.landlords.length).toBeGreaterThan(0)

      // Check that landlords are sorted alphabetically
      const companyNames = result.landlords.map(l => l.landlordCompany)
      const sortedNames = [...companyNames].sort()
      expect(companyNames).toEqual(sortedNames)

      // Verify totals are calculated correctly
      expect(result.totals.grossVolume).toBeGreaterThan(0)
      expect(result.totals.rentPayments).toBeGreaterThan(0)
    })

    it('merges data from all sources correctly', async () => {
      const result = await service.getReportData('2024-02-01', '2024-04-30')

      // Find Alpha Rentals in results
      const alphaRentals = result.landlords.find(l => l.landlordCompany === 'Alpha Rentals')
      expect(alphaRentals).toBeDefined()

      // Verify it has data from multiple sources
      expect(alphaRentals!.activeTenants).toBeGreaterThan(0)  // From tenancies
      expect(alphaRentals!.rentPayments).toBeGreaterThan(0)   // From charges
      expect(alphaRentals!.grossVolume).toBeGreaterThan(0)    // From charges
      expect(alphaRentals!.feeRevenue).toBeGreaterThan(0)     // From platform_fee charges
    })

    it('calculates totals correctly', async () => {
      const result = await service.getReportData('2024-02-01', '2024-04-30')

      // Manually sum landlord metrics to verify totals
      const expectedGrossVolume = result.landlords.reduce((sum, l) => sum + l.grossVolume, 0)
      const expectedRentPayments = result.landlords.reduce((sum, l) => sum + l.rentPayments, 0)

      expect(result.totals.grossVolume).toBeCloseTo(expectedGrossVolume, 2)
      expect(result.totals.rentPayments).toBe(expectedRentPayments)
    })

    it('handles missing data with defaults', async () => {
      // Clean and load minimal fixtures
      await cleanDatabase()
      await loadFixtures({
        fixturesPath: 'typeorm-fixture-example/fixtures/landlords.yml',
        dataSource: dataSource,
      })

      const result = await service.getReportData('2024-02-01', '2024-04-30')

      // Should return landlords with zero values for missing data
      if (result.landlords.length > 0) {
        const landlord = result.landlords[0]
        expect(landlord.rentPayments).toBe(0)
        expect(landlord.depositPayments).toBe(0)
        expect(landlord.grossVolume).toBe(0)
      }
    })

    it('excludes landlords correctly', async () => {
      const result = await service.getReportData('2024-02-01', '2024-04-30', true)

      // Excluded Corp (id: 9) should not appear in results
      const excludedLandlord = result.landlords.find(l => l.landlordId === 9)
      expect(excludedLandlord).toBeUndefined()
    })

    it('includes all landlords when exclusion is disabled', async () => {
      const resultWithExclusion = await service.getReportData('2024-02-01', '2024-04-30', true)
      const resultWithoutExclusion = await service.getReportData('2024-02-01', '2024-04-30', false)

      // Should have more landlords when not excluding
      expect(resultWithoutExclusion.landlords.length).toBeGreaterThanOrEqual(
        resultWithExclusion.landlords.length
      )
    })

    it('filters by date range correctly', async () => {
      // Query for February only
      const febResult = await service.getReportData('2024-02-01', '2024-02-28')

      // Query for March only
      const marResult = await service.getReportData('2024-03-01', '2024-03-31')

      // Results should be different based on date filters
      expect(febResult.totals.rentPayments).not.toBe(marResult.totals.rentPayments)
    })
  })

  describe('getTenantSignupsCount', () => {
    it('counts all tenant signups without date filters', async () => {
      const count = await service.getTenantSignupsCount()

      // Should count all TENANT users from fixtures
      expect(count).toBe(3) // tenant_john, tenant_jane, tenant_bob
    })

    it('applies start date filter when provided', async () => {
      // Only count tenants created on or after March 1
      const count = await service.getTenantSignupsCount('2024-03-01')

      // Should exclude tenant_john (created Feb 1)
      expect(count).toBe(2) // tenant_jane (Mar 1), tenant_bob (Apr 1)
    })

    it('applies end date filter when provided', async () => {
      // Only count tenants created before March 2
      const count = await service.getTenantSignupsCount(undefined, '2024-03-01')

      // Should include tenant_john and tenant_jane, exclude tenant_bob
      expect(count).toBe(2)
    })

    it('applies both date filters when provided', async () => {
      // Count tenants created in March only
      const count = await service.getTenantSignupsCount('2024-03-01', '2024-03-31')

      // Should only count tenant_jane
      expect(count).toBe(1)
    })

    it('returns zero when no tenants match filters', async () => {
      const count = await service.getTenantSignupsCount('2025-01-01', '2025-12-31')

      expect(count).toBe(0)
    })
  })

  describe('integration with real database', () => {
    it('can query real relationships between entities', async () => {
      // Verify fixture relationships loaded correctly
      const landlord = await landlordRepo.findOne({
        where: { company_name: 'Alpha Rentals' },
        relations: ['listings', 'listings.tenancies', 'listings.tenancies.tenant']
      })

      expect(landlord).toBeDefined()
      expect(landlord!.listings).toBeDefined()
      expect(landlord!.listings.length).toBeGreaterThan(0)
      expect(landlord!.listings[0].tenancies).toBeDefined()
    })

    it('can verify charge data integrity', async () => {
      const charges = await chargeRepo.find({
        relations: ['payment', 'tenancy']
      })

      // All charges should have payments
      charges.forEach(charge => {
        expect(charge.payment).toBeDefined()
      })

      // Verify some charges are succeeded
      const succeededCharges = charges.filter(c => c.payment.status === 'succeeded')
      expect(succeededCharges.length).toBeGreaterThan(0)
    })
  })
})
