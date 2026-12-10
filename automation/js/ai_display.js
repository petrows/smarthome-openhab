/**
 * @file AI Galoped meter
 *
 */

const { rules, triggers, items } = require('openhab');

// Update AI metrics data
rules.JSRule({
    name: 'AI usage update W',
    id: 'ai-usage-update-w',
    triggers: [triggers.ItemStateUpdateTrigger('claude_session_week_used')],
    execute: () => {
        items.getItem('gds002_progress_w').sendCommand(items.getItem('claude_session_week_used').quantityState);
    },
});

rules.JSRule({
    name: 'AI usage update S',
    id: 'ai-usage-update-s',
    triggers: [triggers.ItemStateUpdateTrigger('claude_session_5h_used')],
    execute: () => {
        items.getItem('gds002_progress_s').sendCommand(items.getItem('claude_session_5h_used').quantityState);
    },
});
