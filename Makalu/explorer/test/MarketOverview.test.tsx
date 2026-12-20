import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
const { useApi } = vi.hoisted(() => ({ useApi: vi.fn() }));
vi.mock('@/lib/api', () => ({ useApi }));
import MarketOverview, { formatUsdPrice, supplyValuation } from '@/components/MarketOverview';
describe('LITHO market overview', () => {
  it('calculates total-supply valuation without losing base units', () => {
    expect(supplyValuation('999999999999999999999999999', '1')).toBe('999,999,999.99');
    expect(supplyValuation('1000000000000000000', '0.123456789012345678')).toBe('0.12');
  });
  it('uses the requested USD presentation and fixed circulation', () => {
    useApi.mockReturnValue({ loading: false, error: null, data: {
      market: { price: '8.7', currency: 'USDT', source: 'Ignite DEX', kind: 'last trade', updatedAt: null },
      totalSupply: '1000000000000000000000000000', bondedTokens: '1', transactionsPerSecond: '0.25',
    } });
    render(<MarketOverview />);
    expect(screen.getByText('$8.70 USD')).toBeInTheDocument();
    expect(screen.getByText('$8,700,000,000 USD')).toBeInTheDocument();
    expect(screen.getByText('60,000,000')).toBeInTheDocument();
    expect(screen.getByText('$522,000,000 USD')).toBeInTheDocument();
    expect(screen.getByText('0.000000000000000001 LITHO')).toBeInTheDocument();
  });
  it('presents the moving Ignite quote as a market price, never a fixed launch price', () => {
    useApi.mockReturnValue({ loading: false, error: null, data: {
      market: { price: '8.510432517279984', currency: 'USDT', source: 'Ignite DEX', kind: 'market price', changePercent24h: 1.217423053927624, updatedAt: '2026-12-20T17:00:00Z' },
      totalSupply: '1000000000000000000000000000',
    } });
    render(<MarketOverview />);
    expect(screen.getByText('LITHO price')).toBeInTheDocument();
    expect(screen.getByText('$8.51 USD')).toBeInTheDocument();
    expect(screen.getByText('Ignite DEX · LITHO/USDT · market price')).toBeInTheDocument();
    expect(screen.getByText('+1.22% (24h)')).toBeInTheDocument();
    expect(screen.queryByText(/launch price/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/fixed/i)).not.toBeInTheDocument();
  });
  it('rounds a long quote to cents', () => {
    expect(formatUsdPrice('6.8271546327296')).toBe('6.83');
    expect(formatUsdPrice('6.7771810550926')).toBe('6.78');
    expect(formatUsdPrice('1234.5')).toBe('1,234.50');
    expect(formatUsdPrice('0.000123456')).toBe('0.0001235');
    expect(formatUsdPrice('0')).toBe('0.00');
    useApi.mockReturnValue({ loading: false, error: null, data: {
      market: { price: '6.8271546327296', currency: 'USDT', source: 'Ignite DEX', kind: 'market price' },
      totalSupply: '1000000000000000000000000000',
    } });
    render(<MarketOverview />);
    expect(screen.getByText('$6.83 USD')).toBeInTheDocument();
    expect(screen.queryByText(/6\.8271546327296/)).not.toBeInTheDocument();
  });
  it('never presents a stale cached quote after a request failure', () => {
    useApi.mockReturnValue({ loading: false, error: 'offline', data: { market: { price: '8.7', currency: 'USDT' } } });
    render(<MarketOverview />);
    expect(screen.queryByText('$8.70 USD')).not.toBeInTheDocument();
    expect(screen.getByText('Waiting for a fresh Ignite or Magma quote')).toBeInTheDocument();
  });
});
