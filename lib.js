/*
 * Gravimetric analysis: from the mass of a weighed precipitate back to the ion it came from.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Gravimetric = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ATOMIC = {
    H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, Mg: 24.305,
    Al: 26.982, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078,
    Fe: 55.845, Ba: 137.327, Ag: 107.868, P: 30.974
  };

  var PRECIPITATES = [
    { key: 'agcl', label: 'كلوريد الفضة', formula: 'AgCl', ionLabel: 'أيون الكلوريد Cl⁻', ionFormula: 'Cl', count: 1, source: 'عينة من كلوريد' },
    { key: 'baso4', label: 'كبريتات الباريوم', formula: 'BaSO4', ionLabel: 'أيون الكبريتات SO₄²⁻', ionFormula: 'SO4', count: 1, source: 'عينة من كبريتات' },
    { key: 'fe2o3', label: 'أكسيد الحديد الثالث', formula: 'Fe2O3', ionLabel: 'الحديد Fe', ionFormula: 'Fe', count: 2, source: 'عينة من حديد' },
    { key: 'caco3', label: 'كربونات الكالسيوم', formula: 'CaCO3', ionLabel: 'الكالسيوم Ca', ionFormula: 'Ca', count: 1, source: 'عينة من كالسيوم' },
    { key: 'mg2p2o7', label: 'بيروفوسفات المغنيسيوم', formula: 'Mg2P2O7', ionLabel: 'المغنيسيوم Mg', ionFormula: 'Mg', count: 2, source: 'عينة من مغنيسيوم' }
  ];

  function fail(message) {
    throw new Error(message);
  }

  function countAtoms(formula) {
    var s = String(formula).replace(/\s+/g, '');
    if (!s) fail('الصيغة فاضية');
    var atoms = {};
    var i = 0;
    while (i < s.length) {
      if (!/[A-Z]/.test(s[i])) fail('فيه حرف مش مفهوم في الصيغة: ' + s[i]);
      var symbol = s[i];
      i += 1;
      while (i < s.length && /[a-z]/.test(s[i])) { symbol += s[i]; i += 1; }
      if (!Object.prototype.hasOwnProperty.call(ATOMIC, symbol)) {
        fail('العنصر غير معروف في الصيغة: ' + symbol);
      }
      var digits = '';
      while (i < s.length && /[0-9]/.test(s[i])) { digits += s[i]; i += 1; }
      var n = digits ? Number(digits) : 1;
      if (n <= 0) fail('عدد الذرات لازم يكون أكبر من صفر');
      atoms[symbol] = (atoms[symbol] || 0) + n;
    }
    return atoms;
  }

  function molarMass(formula) {
    var atoms = countAtoms(formula);
    var total = 0;
    Object.keys(atoms).forEach(function (el) { total += ATOMIC[el] * atoms[el]; });
    if (total <= 0) fail('الصيغة مالهاش كتلة');
    return total;
  }

  function byKey(key) {
    for (var i = 0; i < PRECIPITATES.length; i += 1) {
      if (PRECIPITATES[i].key === key) return PRECIPITATES[i];
    }
    fail('الراسب غير معروف: ' + key);
  }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  // The gravimetric factor: the mass of the ion carried by one gram of the weighed precipitate.
  function factor(key) {
    var item = byKey(key);
    var precipitate = molarMass(item.formula);
    var ion = molarMass(item.ionFormula);
    return (item.count * ion) / precipitate;
  }

  // Mass of the ion in the weighed precipitate, in grams.
  function ionMass(key, precipitateMass) {
    var m = positive(precipitateMass, 'كتلة الراسب لازم تكون أكبر من صفر');
    return m * factor(key);
  }

  // The same as a percentage of the original sample.
  function percentOfIon(key, precipitateMass, sampleMass) {
    var sample = positive(sampleMass, 'كتلة العينة لازم تكون أكبر من صفر');
    var ion = ionMass(key, precipitateMass);
    var percent = (ion / sample) * 100;
    if (percent > 100) fail('الناتج أكبر من 100%، راجع كتلة العينة');
    return percent;
  }

  // The precipitate mass a given percentage would give back.
  function precipitateForPercent(key, percent, sampleMass) {
    var p = Number(percent);
    if (!isFinite(p) || p < 0) fail('النسبة المئوية لازم تكون صفر أو أكبر');
    if (p > 100) fail('النسبة المئوية مش ممكن تزيد عن 100');
    var sample = positive(sampleMass, 'كتلة العينة لازم تكون أكبر من صفر');
    return (p / 100) * sample / factor(key);
  }

  // The ion mass for every precipitate at one weighed mass.
  function table(precipitateMass) {
    var m = positive(precipitateMass, 'كتلة الراسب لازم تكون أكبر من صفر');
    return PRECIPITATES.map(function (item) {
      var f = factor(item.key);
      return { key: item.key, label: item.label, formula: item.formula, factor: f, ionMass: m * f };
    });
  }

  return {
    ATOMIC: ATOMIC,
    precipitates: PRECIPITATES,
    molarMass: molarMass,
    byKey: byKey,
    factor: factor,
    ionMass: ionMass,
    percentOfIon: percentOfIon,
    precipitateForPercent: precipitateForPercent,
    table: table
  };
});
