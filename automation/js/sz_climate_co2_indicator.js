/**
 * @file Bedroom CO₂ indicator.
 *
 * Mirrors the `sz_climate_co2` sensor readings to the backlight of the very
 * same device (`sz_climate_bkl_*`), so the air quality is visible at a glance:
 * - At night (NIGHT_START_HOUR .. NIGHT_END_HOUR) the backlight is off, to not
 *   disturb the sleep.
 * - Otherwise the color fades smoothly from green at CO2_GREEN_PPM to red at
 *   CO2_RED_PPM, staying green below and red above these levels.
 *
 * The rule runs on every sensor update, but sends a command only when the
 * resulting value really differs from the current one, to keep the MQTT
 * traffic low.
 */

const { rules, triggers, items, time } = require('openhab');

// === Configuration

/** Backlight is switched off starting from this hour. */
const NIGHT_START_HOUR = 22;

/** Backlight is switched on again starting from this hour. */
const NIGHT_END_HOUR = 6;

/** CO₂ level of a fully green indicator, ppm. */
const CO2_GREEN_PPM = 600;

/** CO₂ level of a fully red indicator, ppm. */
const CO2_RED_PPM = 1500;

/** Backlight brightness during the day, percent. */
const DAY_BRIGHTNESS = 50;

// === Configuration end

/** Hue of a fully green indicator, degrees. */
const HUE_GREEN = 120;

/** Hue of a fully red indicator, degrees. */
const HUE_RED = 0;

/** True while the backlight must stay off. */
const isNight = () => {
    const hour = time.toZDT().hour();
    return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
};

/** Indicator hue for the given CO₂ level, degrees, green -> red. */
const hueForCo2 = (co2) => {
    const progress = (co2 - CO2_GREEN_PPM) / (CO2_RED_PPM - CO2_GREEN_PPM);
    const clamped = Math.min(1, Math.max(0, progress));
    return Math.round(HUE_GREEN + (HUE_RED - HUE_GREEN) * clamped);
};

/** Sends a command to the item only if its state differs from the wanted one. */
const sendIfChanged = (item, command) => {
    if (item.state === String(command)) return;
    item.sendCommand(command);
};

rules.JSRule({
    name: 'SZ CO2 indicator',
    id: 'sz-co2-indicator',
    triggers: [triggers.ItemStateUpdateTrigger('sz_climate_co2')],
    execute: () => {
        const backlight = items.getItem('sz_climate_bkl_sw');

        if (isNight()) {
            sendIfChanged(backlight, 'OFF');
            return;
        }

        const co2 = items.getItem('sz_climate_co2').numericState;
        if (co2 === null) {
            console.warn('SZ CO2 indicator: sensor value is not a number, ignored');
            return;
        }

        const color = items.getItem('sz_climate_bkl_color');
        const hue = hueForCo2(co2);

        // Compare the hue only: the brightness is owned by the dimmer item
        if (Math.round(parseFloat(color.state)) !== hue) {
            console.info(`SZ CO2 indicator: ${co2} ppm, hue ${hue}`);
            color.sendCommand(`${hue},100,${DAY_BRIGHTNESS}`);
        }

        sendIfChanged(items.getItem('sz_climate_bkl_dim'), DAY_BRIGHTNESS);
        sendIfChanged(backlight, 'ON');
    },
});
