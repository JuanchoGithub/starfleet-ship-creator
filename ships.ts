import { ShipParameters } from './types';
import { stargazerClassShip } from './ships/stargazer';
import { advancedEnterpriseShip } from './ships/advancedEnterprise';
import { galaxyClassShip } from './ships/galaxyClass';
import { enterpriseNX01Ship } from './ships/enterpriseNX01';
import { voyagerShip } from './ships/voyager';
import { excelsiorClassShip } from './ships/excelsior';
import { belisariusShip } from './ships/belisarius';
import { crossfieldClassShip } from './ships/crossfield';

export const STOCK_SHIPS: { [name: string]: ShipParameters } = {
  'Stargazer Class': stargazerClassShip,
  'Advanced Enterprise': advancedEnterpriseShip,
  'Galaxy Class': galaxyClassShip,
  'Enterprise NX-01': enterpriseNX01Ship,
  'Voyager': voyagerShip,
  'Excelsior Class': excelsiorClassShip,
  'Belisarius Class': belisariusShip,
  'Crossfield Class': crossfieldClassShip,
};

export interface StockShipMeta {
  role: string;
  era: string;
}

// Short labels for the stock-ship picker, so designs can be told apart at a glance.
export const STOCK_SHIP_META: { [name: string]: StockShipMeta } = {
  'Stargazer Class': { role: 'Cruiser', era: '23rd' },
  'Advanced Enterprise': { role: 'Heavy Cruiser', era: '23rd' },
  'Galaxy Class': { role: 'Explorer', era: '24th' },
  'Enterprise NX-01': { role: 'Explorer', era: '22nd' },
  'Voyager': { role: 'Escort', era: '24th' },
  'Excelsior Class': { role: 'Cruiser', era: '23rd' },
  'Belisarius Class': { role: 'Dreadnought', era: '24th' },
  'Crossfield Class': { role: 'Science Vessel', era: '23rd' },
};

/** Number of nacelles that are actually shown for a design. */
export const countNacelles = (params: ShipParameters): number =>
  (params.nacelle_toggle ? 2 : 0) + (params.nacelleLower_toggle ? 2 : 0);
