import type { Interaction } from '@brainage04/web-ui-checks';
import { checkStaticSite } from '@brainage04/web-ui-checks/static-site';
import { expect } from '@playwright/test';

// A click would hand the URL to the developer's desktop mail client.
const email: Interaction = {
  selector: 'a[href^="mailto:"]',
  action: 'custom',
  run: async (_page, link) => {
    await expect(link).toHaveAttribute('href', 'mailto:thomasmcmah21@gmail.com');
    await expect(link).toHaveAccessibleName(/Email Thomas|thomasmcmah21@gmail\.com/);
  },
};

const interactions: Record<string, Interaction[]> = { '/': [email], '/commissions/': [email] };
checkStaticSite({
  interactions,
  setup: async (page, route) => {
    // Reject unplanned protocol links before the kit can activate them.
    const protocols = await page
      .locator('a[href]')
      .evaluateAll((links) =>
        links
          .map((link) => new URL(link.getAttribute('href')!, document.baseURI).protocol)
          .filter((scheme) => !['http:', 'https:'].includes(scheme)),
      );
    expect(protocols).toEqual(interactions[route] ? ['mailto:'] : []);
  },
});
