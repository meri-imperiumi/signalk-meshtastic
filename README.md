Signal K integration with Meshtastic
====================================

This plugin enables vessels running [Signal K](https://signalk.org) to interact with the [Meshtastic](https://meshtastic.org) mesh network. Meshtastic allows radio communications between relatively inexpensive LoRa devices over long distances. The Signal K Meshtastic plugin allows seeing telemetry and receiving alerts from your vessel while ashore. It can also control vessel features like digital switching over text message.

If desired, telemetry and position information can also be shared between multiple Meshtastic-using vessels, making it effectively a "pseudo-AIS" system.

![Basic Meshtastic communications](https://github.com/meri-imperiumi/signalk-meshtastic/raw/main/doc/meshtastic-bequia.png)

Being a mesh network, there is no need for external telecommunications infrastructure or monthly payments. This means communication between Meshtastic devices onboard and on shore can work just as well in the Finnish Archipelago Sea as in the Tuamotus. In more densely populated places communications may benefit from other Meshtastic users relaying the messages, making it possible to communicate with the boat across a city.

This plugin is designed to work with regular unmodified Meshtastic devices and settings. You can keep your boat and other Meshtastic nodes either in the public channel, or [set up your private mesh](https://meshtastic.org/docs/configuration/tips/#not-sharing-your-location). With a private channel the location of your devices won't be visible to the public, and communications between them will be encrypted.

Many different kinds of Meshtastic devices are available, from basic microcontroller boards to ready-to-go consumer devices. Some are entirely standalone with screens and keyboards, and others need a smartphone app.

[Here is a good introduction](https://tech.gillyb.net/understanding-meshtastic-off-grid-communication-made-simple/) to Meshtastic:
> Picture this: you’re a family is anchored in a bay. Parents are hiking inland, kids are visiting friends on another boat, and you’re on your boat (“Boat Node”) in the middle. When the kids send, “What’s for dinner?”, Meshtastic uses “flood routing” to make sure it reaches everyone.
> Here’s how it works:
> - The kids’ node sends the message.
> - Boat Node receives it and decides, “This is new—let’s pass it on!”
> - Boat Node rebroadcasts the message.
> - Parents’ node, unable to hear the kids directly, receives it through Boat Node.

There's also an [introduction to signalk-meshtastic](https://signalk.org/2025/signalk-meshtastic/) on the Signal K website.

## Status

In production use on several boats.

## Features

* Connect to a Meshtastic node via HTTP or TCP
  * Keep a persistent database of all seen Meshtastic nodes
  * Note: Serial transport support was removed in 1.3.0 to comply with [postinstall deprecation](https://demo.signalk.org/documentation/Developing/Plugins/Publishing_to_The_AppStore.html#important-avoid-install-time-scripts)
* Update Meshtastic node position from Signal K GNSS position
* Send Signal K alerts as Meshtastic text messages to crew
  * MOB alerts (for example from [signalk-mob-notifier](https://github.com/meri-imperiumi/signalk-mob-notifier)) also send a waypoint to the MOB beacon
* Control Signal K with Meshtastic direct messages:
  * Query anchor, depth, wind and house bank state of charge status (_"Status"_). The reply also confirms whether your node is configured as a crew node that receives alerts
    * Further Signal K paths can be added to the reply with a short label, for example `networking.wan.activeLabel` as _"WAN: Cellular"_. Paths the server describes as a ratio are reported as a percentage
    * State of charge is just the first such path, so it can be relabelled, pointed at another battery bank, or removed in the plugin settings. Paths the boat does not measure are left out of the reply
    * Long replies are split into several messages to stay inside what the radio carries, always between lines so each message reads on its own
  * Share Meshtastic waypoints for AIS targets (_"Waypoint DH8613"_)
  * Control digital switching (_"Turn decklight on"_). Opt-in.
    * Switches are looked up under `electrical.switches` by default. Further paths can be added in the plugin settings, for example `electrical.frothfet.channel` for frothfet channels, and individual switches can be given a name of their own that maps to the full path of their state
  * Keep the boat logbook updated (_"Log Changed the engine oil #maintenance"_), entries stored through the [signalk-logbook](https://github.com/meri-imperiumi/signalk-logbook) `logentries` resource API. A hashtag in the text sets the entry category and is removed from the entry text. Entries are authored to the name configured for the sending crew node, falling back to the sender device shortname. Requires the logbook plugin to be installed
  * Any other direct message gets a short reply explaining that the node is automated and which commands it understands, at most once per hour per node. Best effort: Meshtastic only delivers direct messages between nodes that have exchanged public keys
* Share weather station data from Signal K (wind, temperature, etc) over Meshtastic at a configurable interval. Opt-in.
* Show position-sharing Meshtastic nodes as vessels in Freeboard etc. Opt-in.
  * Associate Meshtastic nodes with other (AIS) vessels based on the `Some node name DE <callsign>` pattern

## Planned features

* Guard mode to alert if the tracked dinghy moves
* Keeping a mileage log for the dinghy

## Requirements

* This plugin running inside your Signal K installation
* One [Meshtastic device](https://meshtastic.org/docs/hardware/devices/) running and connected to the same network (typically boat WiFi) as Signal K. This should be an [ESP32 based](https://meshtastic.org/docs/hardware/devices/heltec-automation/lora32/?heltec=v3) device for WiFi connectivity.
* At least one additional Meshtastic device for the crew ashore. [Seeed T1000-e](https://meshtastic.org/docs/hardware/devices/seeed-studio/sensecap/card-tracker/) is a great option, but any battery-powered Meshtastic device will work. Having a device for each crew member is even better. In busy areas these should be set to [`CLIENT_MUTE` role](https://meshtastic.org/blog/choosing-the-right-device-role/)
* Optionally, a Meshtastic GPS tracker device installed in the dinghy
* Optionally, a [Meshtastic mast-top repeater](https://www.printables.com/model/1396221-meshtastic-boat-module-masthead) for greatly increased communications range

LoRa is line-of-sight communications quite similarly to VHF. Communications range would greatly benefit from a Meshtastic repeater installed high in the mast. Similarly, repeaters on nearby hills or high buildings can be helpful. But just with the boat node and the node carried by crew it should be possible to reach ranges of over 1km. We've been able to communicate at over 8km distances in our early tests in Curacao.

**Please note** that this plugin connects to the "boat node" as a client, meaning that while Signal K is running, the regular Meshtastic client app _won't be able to connect to the same device_. It is a good idea to [enable remote administration](https://meshtastic.org/docs/configuration/radio/security/#admin-key) so that you can modify the settings of the device over LoRa.

## Getting started

* Configure your "boat Meshtastic node" device so that it is connected to your boat network
* If you have a valid Ship Station License, add your callsign to the long name of the node. Typical pattern is `<Vessel name> DE <Callsign>`, for example _"Lille Oe DE DH8613"_<br>
  (yes, you need to use `DE` also for non-German vessels. This is radio slang for "this is", not a country code)
* Install and enable this plugin, and set up the connection details (IP address etc)
* Wait for some minutes for the plugin to see nearby Meshtastic nodes
* Configure plugin and set appropriate roles for the crew and dinghy tracker Meshtastic devices

![](https://github.com/meri-imperiumi/signalk-meshtastic/raw/main/doc/config-crew-role.png)

**OpenCPN users:** OpenCPN [has a bug](https://github.com/OpenCPN/OpenCPN/issues/5224#issuecomment-4929856487) that crashes OpenCPN with the long source identifiers sent by this plugin. Disable the "Populate the Meshtastic node that was the source" option in plugin settings to make OpenCPN not crash.

## Migrating to Meshtastic 2.8

Meshtastic 2.8 changes how node numbers work: a node's number is now derived from its public key, so flashing a node with 2.8 changes its number. Other nodes see it as a new node, and the old number lingers in their node lists until it ages out. [Back up your node configuration](https://meshtastic.org/blog/lets-talk-about-2-8/) before upgrading.

This plugin recognizes re-keyed nodes automatically. When a known public key re-appears under a new number, the node's names, vessel association and last-seen time migrate to the new number, the old numbers are recorded in the node's id history, and the old entry is pruned from the node database. A re-keyed node keeps its Signal K vessel identity and history instead of appearing as a brand new vessel.

**Configured node roles are not remapped automatically.** Crew, dinghy and onboard equipment roles authorize commands (including digital switching of real-world circuits), and the node database on boat nodes before 2.8 carries no authenticity: anyone on a shared channel can broadcast a NodeInfo pairing a crew node's public key with a number they control. Migrating a role on that evidence would let one forged packet hand out a permanent crew role. Instead the plugin raises a Signal K notification (_"Meshtastic node ... re-keyed ... Reassign its crew role in the plugin configuration"_) listing every role still pointing at the old number:

* Upgrade your nodes to 2.8 or newer
* Wait for the plugin to see them (minutes after the boat node reconnects)
* Open the notification, and reassign the affected node roles in the plugin configuration to the new numbers
* The notification clears once the configuration no longer references the old numbers

Crew nodes should verify their configuration after upgrading: send _"Status"_ and check that the reply confirms the crew role. Until the role is reassigned, commands sent from the re-keyed node are treated as coming from an unconfigured node.

Other 2.8 changes to be aware of:

* **Position and telemetry broadcasts are off by default.** After upgrading crew and dinghy tracker nodes, turn position and telemetry broadcasting back on, or the plugin stops seeing them move
* **Precise position is not sent on public channels.** Exact locations of your nodes are only shared within private channels. The plugin accounts for this: positions arriving truncated are published with their maximum error as `communication.meshtastic.positionAccuracy` (in meters), and channels configured with zero position precision send no coordinates at all — the plugin ignores those instead of recording a position in the middle of the ocean
* **Long names are limited to 24 bytes.** If you associate nodes with AIS vessels through the `<Vessel name> DE <Callsign>` pattern, keep the name short enough that the callsign survives the limit
* Packet signing is on by default under the _Compatible_ policy, which still accepts unsigned packets from older nodes. Commands are direct messages and always encrypted with the recipient's public key, so they remain functional across the upgrade

## Telemetry sent to Meshtastic

If enabled, your "boat node" will transmit the following telemetry to Meshtastic. This enables tracking various important metrics about your boat also remotely. They are visible in the device details in your Meshtastic app:

![](https://github.com/meri-imperiumi/signalk-meshtastic/raw/main/doc/telemetry.png)

Metrics used:

* Temperature (from `environment.outside.temperature`)
* Relative humidity (from `environment.outside.relativeHumidity`)
* Barometric pressure (from `environment.outside.pressure`)
* Wind direction (from `environment.wind.directionTrue`)
* Wind speed (median of last ten minutes from `environment.wind.speedOverGround`)
* Battery voltage (from `electrical.batteries.house.voltage`)
* Battery current (from `electrical.batteries.house.current`)
* If anchored, distance to anchor (from `navigation.anchor.distanceFromBow`, or `navigation.anchor.currentRadius` if configured in plugin settings)
* If not anchored, distance is water depth (from `environment.depth.belowSurface`)

## Changes

See [Changelog](CHANGELOG.md)
