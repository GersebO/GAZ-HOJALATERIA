import { describe, it, expect } from 'vitest'
import { safeNext } from '@/utils/safeNext'

describe('safeNext', () => {
  it.each([null, '', 'https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com', '/..//evil.com', 'javascript:alert(1)'])('rechaza %j', (next) => {
    expect(safeNext(next)).toBe('/leads')
  })
  it('conserva rutas internas', () => {
    expect(safeNext('/projects?x=1')).toBe('/projects?x=1')
  })
})
