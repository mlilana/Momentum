/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

// The quote service caches one quote per UTC day in a module-level NodeCache.
// We reset modules before each test so every case gets a fresh, empty cache.
describe('services/quoteService', () => {
  let axiosGet: jest.Mock;
  let getQuoteOfTheDay: typeof import('../../src/services/quoteService').getQuoteOfTheDay;

  beforeEach(() => {
    jest.resetModules();
    axiosGet = jest.fn();
    jest.doMock('axios', () => ({ __esModule: true, default: { get: axiosGet } }));
    getQuoteOfTheDay = require('../../src/services/quoteService').getQuoteOfTheDay;
  });

  afterEach(() => {
    jest.dontMock('axios');
  });

  it('returns a quote from the external API when the request succeeds', async () => {
    axiosGet.mockResolvedValue({
      data: { content: 'Stay consistent.', author: 'Coach' },
    });

    const quote = await getQuoteOfTheDay();

    expect(quote).toEqual({
      content: 'Stay consistent.',
      author: 'Coach',
      source: 'api',
    });
    expect(axiosGet).toHaveBeenCalledTimes(1);
  });

  it('caches the quote so the API is only called once per day', async () => {
    axiosGet.mockResolvedValue({ data: { content: 'Once.', author: 'Me' } });

    const first = await getQuoteOfTheDay();
    const second = await getQuoteOfTheDay();

    expect(first).toEqual(second);
    expect(axiosGet).toHaveBeenCalledTimes(1);
  });

  it('returns a fallback quote when the API request fails', async () => {
    axiosGet.mockRejectedValue(new Error('network down'));

    const quote = await getQuoteOfTheDay();

    expect(quote.source).toBe('fallback');
    expect(typeof quote.content).toBe('string');
    expect(quote.content.length).toBeGreaterThan(0);
    expect(typeof quote.author).toBe('string');
  });
});
