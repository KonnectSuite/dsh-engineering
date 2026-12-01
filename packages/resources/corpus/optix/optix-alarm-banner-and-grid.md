---
id: optix-alarm-banner-and-grid
title: An alarm banner and an alarm grid, as the demo wires them
domain: optix
level: practitioner
basis: [read from FeaturesDemo2 AlarmBannerLogic.cs and the Alarms screens, 2026-11-30]
tags: [alarms, banner, grid, acknowledgement, alarm-types, netlogic]
applies_to: [optix]
rules: [OPTIX-BAN-01, OPTIX-BAN-02, OPTIX-BAN-03]
---

# An alarm banner and an alarm grid, as the demo wires them

`FeaturesDemo2` shows the two halves of an operator alarm surface: a banner that is
always visible and a grid that is the detail. Read `netlogic/features-alarm-banner-logic`
(9302 bytes) and `screens/features-screens-alarms-alarms`.

## The banner is a projection of the alarm model (OPTIX-BAN-01)

- `AlarmBannerLogic : BaseNetLogic` subscribes to the runtime alarm events and keeps
  three strings: the highest-priority active alarm, the count of active alarms, and
  the count of unacknowledged ones.
- It writes them into tags the banner binds to. The banner itself holds no logic; it
  is three labels and a colour strip.
- Acknowledge from the banner sets the acknowledgement on the alarm node, not on a
  copy of the text. A banner that only clears its own label leaves the alarm active.

## The grid asks the runtime, it does not poll the tags (OPTIX-BAN-02)

- A grid widget bound to the alarm collection shows severity, source, time, state and
  acknowledgement columns; the demo orders by time and filters by severity.
- Acknowledging a row calls the alarm node's method (the bridge path is
  `optix_action` `invoke_method`). The grid refreshes from the event stream, not from
  a periodic task that re-reads every row.
- Alarm types are authored under `Alarms/AlarmTypes`; the conditioning that raises them
  lives in the model or a NetLogic, never in the screen.

## The minimum that behaves (OPTIX-BAN-03)

1. Model: a Boolean condition per alarm and a string mirror for the banner text.
2. Alarm type: one per severity you actually use, with an acknowledgement model that
   matches the operator's answer (the demo uses explicit acknowledge).
3. Logic: a periodic task that evaluates conditions, sets the alarm state, and
   publishes `AlarmCount`, `AlarmText`, `AckText`.
4. Screen: banner labels bound to those tags, a grid bound to the collection, and an
   ACK button wired to the acknowledge method.
5. Verify by injecting one fault and watching the banner count, the row state and the
   acknowledgement change together. Two of the three changing is the defect.

The authored judgement around alarm models lives in `optix-alarm-object-model`; the
demo is the worked example, not the rule.