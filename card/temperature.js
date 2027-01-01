// Temperature thresholds are written in Celsius; the readings come in the unit of
// the entity (°C or °F), so either side is converted before they are compared.

const isF = (unit) => /^°?\s*F$/i.test(String(unit || "").trim());

export const unitOf = (s) => (s && s.attributes && s.attributes.unit_of_measurement) || "";

export const toCelsius = (v, unit) => (isF(unit) ? ((v - 32) * 5) / 9 : v);
export const fromCelsius = (v, unit) => (isF(unit) ? (v * 9) / 5 + 32 : v);

// A reading in `from` shown in `to`; the same unit (or none given) changes nothing.
export const convertTemperature = (v, from, to) => (!from || !to || isF(from) === isF(to) ? v : fromCelsius(toCelsius(v, from), to));
