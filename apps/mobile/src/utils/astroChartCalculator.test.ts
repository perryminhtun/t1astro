import assert from "node:assert/strict";
import { test } from "node:test";

import { calculateAstroChart, calculateMahabote } from "./astroChartCalculator.ts";

const FIXED = {
  name: "Fixed Birth",
  day: 15,
  month: 6,
  year: 1990,
  time: "06:30",
  placeName: "Yangon",
  lat: 16.8409,
  lon: 96.1735,
  timezone: "Asia/Yangon",
  lang: "en" as const,
};

test("fixed Yangon birth uses Lahiri lagna and Sun/Moon signs", () => {
  const chart = calculateAstroChart(FIXED);
  assert.equal(chart.input.utcIso, "1990-06-15T00:00:00.000Z");
  assert.equal(chart.summary.weekdayName, "Friday");
  assert.equal(chart.lagnaAndPlanets.lagna.signName, "Gemini");
  assert.ok(chart.lagnaAndPlanets.lagna.degreeInSign > 12);
  assert.ok(chart.lagnaAndPlanets.lagna.degreeInSign < 13);
  const sun = chart.lagnaAndPlanets.planets.find((planet) => planet.id === "sun");
  const moon = chart.lagnaAndPlanets.planets.find((planet) => planet.id === "moon");
  assert.equal(sun?.signName, "Taurus");
  assert.equal(moon?.signName, "Aquarius");
  assert.equal(chart.mahabote.status, "ready");
  assert.equal(chart.ayanamsa.name, "Lahiri");
});

test("fixed Yangon birth Mahabote uses Myanmar year 1352 and highlights Yaza", () => {
  const mahabote = calculateMahabote(FIXED);
  assert.equal(mahabote.myanmarYear, 1352);
  assert.equal(mahabote.remainder, 1);
  assert.equal(mahabote.remainderHouse, "ဘင်္ဂ");
  assert.equal(mahabote.birthWeekdayNumber, 6);
  assert.deepEqual(
    mahabote.houses.map((house) => [house.name, house.weekdayNumber]),
    [
      ["ဘင်္ဂ", 1],
      ["အထွန်း", 2],
      ["သိုက်", 3],
      ["မရဏ", 4],
      ["အဓိပတိ", 5],
      ["ရာဇ", 6],
      ["ပုတိ", 0],
    ],
  );
  const owner = mahabote.houses.filter((house) => house.highlighted);
  assert.equal(owner.length, 1);
  assert.equal(owner[0]?.name, "ရာဇ");
  assert.equal(owner[0]?.weekdayNumber, 6);
  assert.equal(mahabote.ownerHouse, "ရာဇ");

  const chart = calculateAstroChart(FIXED);
  assert.equal(chart.summary.mahaboteSummary, "ရာဇ · 6");
  assert.equal(chart.mahabote.myanmarYear, 1352);
});

test("Myanmar year changes on the day after Thingyan atat, and weekday uses Asia/Yangon", () => {
  const before = calculateMahabote({
    day: 16,
    month: 4,
    year: 1990,
    time: "12:00",
    timezone: "Asia/Yangon",
  });
  const after = calculateMahabote({
    day: 17,
    month: 4,
    year: 1990,
    time: "12:00",
    timezone: "Asia/Yangon",
  });
  assert.equal(before.myanmarYear, 1351);
  assert.equal(after.myanmarYear, 1352);

  const utcEvening = calculateMahabote({
    day: 14,
    month: 6,
    year: 1990,
    time: "20:00",
    timezone: "UTC",
  });
  assert.equal(utcEvening.yangonDay, 15);
  assert.equal(utcEvening.yangonMonth, 6);
  assert.equal(utcEvening.yangonYear, 1990);
  assert.equal(utcEvening.birthWeekdayNumber, 6);
  assert.equal(utcEvening.myanmarYear, 1352);
});

test("birth time and coordinates change the lagna", () => {
  const morning = calculateAstroChart(FIXED);
  const noon = calculateAstroChart({ ...FIXED, time: "12:30" });
  const mandalay = calculateAstroChart({
    ...FIXED,
    placeName: "Mandalay",
    lat: 21.9588,
    lon: 96.0891,
  });
  assert.notEqual(
    morning.lagnaAndPlanets.lagna.siderealLongitude.toFixed(3),
    noon.lagnaAndPlanets.lagna.siderealLongitude.toFixed(3),
  );
  assert.equal(noon.lagnaAndPlanets.lagna.signName, "Virgo");
  assert.notEqual(
    morning.lagnaAndPlanets.lagna.siderealLongitude.toFixed(3),
    mandalay.lagnaAndPlanets.lagna.siderealLongitude.toFixed(3),
  );
  const morningSun = morning.lagnaAndPlanets.planets.find((planet) => planet.id === "sun");
  const mandalaySun = mandalay.lagnaAndPlanets.planets.find((planet) => planet.id === "sun");
  assert.equal(morningSun?.signName, mandalaySun?.signName);
});

test("whole-sign house 1 is the lagna sign", () => {
  const chart = calculateAstroChart(FIXED);
  assert.equal(chart.lagnaAndPlanets.houses[0]?.signName, chart.lagnaAndPlanets.lagna.signName);
  assert.equal(chart.lagnaAndPlanets.houses[0]?.house, 1);
  const jupiter = chart.lagnaAndPlanets.planets.find((planet) => planet.id === "jupiter");
  assert.equal(jupiter?.signName, "Gemini");
  assert.equal(jupiter?.house, 1);
});
