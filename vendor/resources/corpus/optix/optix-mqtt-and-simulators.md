---
id: optix-mqtt-and-simulators
title: MQTT publisher, subscriber and the simulation switch the demos use
domain: optix
level: specialist
basis: [read from SMT_Demo MQTT classes and EnableSimulations, 2026-11-30]
tags: [mqtt, broker, publisher, subscriber, simulation, demo]
applies_to: [optix]
rules: [OPTIX-MQT-01, OPTIX-MQT-02, OPTIX-MQT-03]
---

# MQTT publisher, subscriber and the simulation switch the demos use

`SMT_Demo` talks to a broker in both directions and runs the line on simulated data.
Read `netlogic/smt-mqtt-publisher`, `netlogic/smt-mqtt-subscriber`, and
`model/smt-model-broker-settings` style pages, plus the simulation tags.

## The two directions are two classes (OPTIX-MQT-01)

- `MQTT_Publisher : BaseNetLogic` reads model tags and publishes a JSON payload on a
  topic on a timer or on change. The payload is a small object built in C#, not a
  serialised model dump.
- `MQTT_Subscriber : BaseNetLogic` subscribes, parses the payload, and writes the
  values back into model tags - which is how a remote system drives the demo screen.
- Broker settings live on a broker node under `Model/BrokerSettings` (host, port,
  client id). The demo README notes `mqtt://` only; a TLS broker needs a different
  node configuration, not a different class.

## Simulation is a tag, not a branch in every class (OPTIX-MQT-02)

- `Model/EnableSimulations` is a Boolean the demo reads at the start of each
  simulation class. With it false, the simulators publish nothing and the line is
  driven by whatever the broker sends.
- This is the pattern worth copying: one switch, read in one place per simulator,
  visible on a diagnostics screen. A branch inside each screen is unmaintainable and
  impossible to verify.

## What a session should copy (OPTIX-MQT-03)

1. One publisher class with a topic constant, a payload builder and a publish tick.
2. One subscriber class that validates before it writes: an unparsable payload must
   log and continue, not throw inside the periodic task.
3. A broker node with the settings, and a diagnostics screen that shows connected,
   last message time and last error.
4. A simulation tag, documented on the diagnostics screen.

The bridge cannot create an MQTT connection for you: the broker node and the classes
are authored, then `optix_build` and a runtime restart prove them. `optix_reference
action="read" slug="netlogic/smt-mqtt-publisher"` has the exact calls.