# Amer Karim · Gravimetric Analysis

From the mass of a weighed precipitate back to the ion it came from, its percentage of the sample, and the way back again. In Arabic.

**Live:** https://amerkarim8.github.io/Amer-Karim-Gravimetric-Analysis/

## What it does

1. **Precipitate to ion.** Pick the precipitate and weigh it, and the page gives the gravimetric factor, the mass of the ion in grams, and the molar masses it used. The factor is `count × M_ion / M_precipitate`, computed from the formulas, not typed in.
2. **The percentage of the sample.** The ion's mass against the original sample's mass, plus the way back: a percentage and a sample mass give the precipitate mass the experiment should weigh.
3. **Comparison.** The same weighed mass across every precipitate in the table.

Precipitates covered, with the ion each one carries: `AgCl` (chloride), `BaSO4` (sulphate), `Fe2O3` (iron, two atoms per formula), `CaCO3` (calcium) and `Mg2P2O7` (magnesium, two atoms per formula).

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Gravimetric.molarMass('AgCl')                 // 143.318
Gravimetric.factor('agcl')                    // 0.24735
Gravimetric.ionMass('agcl', 1)                // 0.24735 g of chloride
Gravimetric.percentOfIon('agcl', 1, 2)        // 12.3676 %
Gravimetric.precipitateForPercent('agcl', 12.3676, 2)  // back to 1 g
```

Every refusal throws with an Arabic message the page shows as it is: a precipitate mass of zero, a sample mass of zero, a result above 100 percent, a percentage above 100, a negative percentage, an unknown precipitate and an unknown element in a formula.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the molar masses of the four weighed precipitates, the chloride factor and two weighed masses, the iron factor counting two atoms per formula, the magnesium factor the same way, a percentage from a weighed precipitate, the percentage going back to the mass it came from, the comparison table against every factor, seven refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without a second copy of the atomic masses.

CI runs the suite on Node 18, 20 and 22 on every push.

## Notes

The factor counts atoms, which is where students usually slip on `Fe2O3` and `Mg2P2O7`, so both are in the table and both are tested.

MIT © Amer Karim
