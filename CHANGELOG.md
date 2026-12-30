# Changelog
## [Unreleased]
### Added
- Digital switching is no longer limited to `electrical.switches`: new setting "Signal K paths digital switches are looked up under" (default `electrical.switches`), so switches other plugins publish elsewhere, like frothfet channels under `electrical.frothfet.channel`, can be switched by name. A switch is switched under the first path the server has it under
- New setting "Switch names" mapping a name used in commands to the full Signal K path of a switch state, for short names or switches outside the configured paths
- Switch names in commands may contain hyphens and underscores ("Turn anchor-light on")

## [1.8.1] - 2026-10-14
### Added
- Command replies are threaded to the command message through the Meshtastic reply id, so client apps render them as replies to the crew member's command

### Changed
- The Status command is now crew-only: nodes not configured as crew get the automated node explanation instead of the boat state, and when command signing is required the reply also only arrives in cryptographically verified packets

### Fixed
- Crew-only commands (digital switching, waypoints, log entries) are executed again. The 1.8.0 dispatch restructure replied with the automated node explanation, and executed nothing, whenever a message matched only crew commands, so for crew members switching appeared broken while public commands like Status kept working

## [1.8.0] - 2026-10-12
### Added
- Positions received with reduced precision (Meshtastic 2.8 public channels truncate positions to the precision configured for the channel) are published with their maximum error in meters as `communication.meshtastic.positionAccuracy`, so instrument panels can show the uncertainty instead of a falsely exact fix
- New setting "Require commands to be cryptographically signed": commands that operate the boat (digital switching etc) are only executed when their packet was verified cryptographically — signed with the sending node's key (Meshtastic 2.8 or newer), or PKI-encrypted so only the key holder could have produced it. Unverified packets may carry a forged sender number and are refused. The sending node gets a reply telling it to upgrade to packet signing. The setting is disabled in the plugin configuration when the connected boat node runs firmware older than 2.8 and cannot verify signatures
- Meshtastic 2.8 compatibility: node numbers are now derived from the public key, so a node flashed with 2.8 re-appears under a new number. When a known public key shows up under a new number the plugin migrates the node identity and vessel association to the new number, records the old number in the entry's id history, and prunes the old entry from the node database. Configured node roles are not remapped automatically: the migration raises a Signal K notification telling the admin to reassign them, since a forged NodeInfo cannot then hand out crew privileges over mesh input alone
- New setting `broadcast_channel` selecting the Meshtastic channel index environment metrics and MOB waypoints are broadcast on, so they can be kept off the public primary channel. Replies to commands travel on the channel the command arrived from; direct messages are encrypted for the recipient, so their channel carries no key choice
- The status reply now appends the overall energy outlook from the `signalk-energy-predictor` plugin to the house bank SoC line when that plugin is installed, as "SoC: 100%, surplus" (or rising, stable, deficit, critical). Without the SoC entry in the configured status paths the outlook is left out
- The status reply summarizes the `signalk-status-tiles` plugin tile states when that plugin is installed and has tiles: "Systems: all green" when everything monitored is fine, otherwise which tile ids are red or amber. Tiles in the opportunity or neutral (context inactive) states are ignored

### Fixed
- Positions arriving without coordinates — a Meshtastic 2.8 channel with zero position precision strips the position entirely — are no longer ingested as latitude 0, longitude 0. The same check applies to positions published through the node database

## [1.7.1] - 2026-10-09
### Added
- New crew text command "Log <text>" appending a manual entry to the logbook through the `logentries` resource API, so crew can keep the logbook updated over the mesh. A hashtag in the text like `#maintenance` sets the entry category and is removed from the entry text. Entries are authored to the name configured for the sending crew node, falling back to the sender device shortname. The reply confirms whether the entry was written
- Related Meshtastic node configuration entries can now carry the name of the crew member carrying the node, used as the author of logbook entries sent from it

## [1.7.0] - 2026-10-03
### Added
- The anchor distance reported in environment metrics can now be read from `navigation.anchor.currentRadius` instead of the default `navigation.anchor.distanceFromBow`
- Direct messages matching no command now get a short reply explaining that the node is automated and listing the commands the sender may use, rate limited to once per hour per node
- New "Status" command replying with anchor, depth, wind and house bank state of charge, including the trailing one and ten minute wind average and maximum when a history provider is available
- The status reply confirms the asking node's configured role and whether it receives alerts, so crew can check their node after a node identity reset
- Further Signal K paths can be included in the status reply with a short label, for example the active WAN connection as "WAN: Cellular". Paths the server describes as a ratio are reported as a percentage, and paths the boat does not measure are left out
- Status replies too long for a single text message are split across several, always between lines

### Fixed
- The plugin's own replies, which the Meshtastic library echoes back as received messages, are no longer run through command handling
- Debug logging for handled messages now names the command instead of serialising the handler object
- Crew lookup no longer throws for configurations with no nodes

### Changed
- Environment metric sending is now configured with an interval in seconds instead of a boolean, defaulting to off as before. Zero disables sending, and configurations that had the boolean enabled keep sending every four minutes

## [1.6.2] - 2026-09-18
### Added
- Digital switching command now understands nested switch paths, enabling control of Cerbo GX internal relays ("turn gx.gxInternalRelay1 on")

## [1.6.1] - 2026-09-08
### Fixed
- Waypoint command no longer crashes with "Unable to handle mesh packet" when requesting a waypoint for a vessel that has a position (the device argument was missing from the waypoint sending call)

### Changed
- Waypoint command now understands vessel names containing spaces
- Requested waypoints are sent to the requester instead of being broadcast

## [1.6.0] - 2026-09-05
### Added
- Alerts that stay cleared now produce a plain text clearing message to crew, with the same hysteresis as the alert messages so rapidly flapping alerts (like bilge sensors) only produce one alert and one clearing message

### Fixed
- Starting with an empty configuration no longer crashes the plugin (configuration is now merged with the schema defaults)
- Pending startup and connection retries are now cancelled when the plugin is stopped, so the plugin no longer resurrects itself after being disabled

## [1.5.0] - 2026-07-18
### Fixed
- Send notifications registry should now expire after some time

### Changed
- All delta source IDs are now cast as strings.

### Removed
- Removed the setting to disable populating delta sources

## [1.4.1] - 2026-07-10
### Fixed
- Added setting to disable populating delta source IDs as that [crashes OpenCPN](https://github.com/OpenCPN/OpenCPN/issues/5224#issuecomment-4929856487)

## [1.4.0] - 2026-06-19
### Added
- Notifications that clear and reissue rapidly are only sent once

### Changed
- Refactored notification and waypoint sending to their own helper functions

## [1.3.0] - 2026-06-16
### Removed
- Removed support for serial connections as they require post-install scripts

## [1.2.4] - 2026-02-15
### Fixed
- Corrupted Node DB file should no longer crash the plugin

## [1.2.3] - 2025-10-15
### Changed
- Nodes that haven't been seen in last two days are no longer registered to Signal K data structure

### Fixed
- Added safeties for various non-numeric telemetry and coordinate values

## [1.2.2] - 2025-10-01
### Changed
- Set "last seen" timestamp of nodes based on packet payloads, not the time they're received
- Send timestamp with telemetry

### Fixed
- Fixed issue with persising node-to-vessel matches from `DE <callsign>`

## [1.2.1] - 2025-09-28
### Fixed
- Fixed issue with Signal K servers that don't have navigation.position set

## [1.2.0] - 2025-09-28
### Added
- Support for Node.js older than 22.x, for example as seen in Venus OS Large

### Changed
- Safety for nodes in DB that don't have a "last seen" timestamp
- Made connection status notifications clearer

## [1.1.2] - 2025-09-25
### Added
- Added support for the new roles from Meshtastic 2.7 (`ROUTER_LATE` and `CLIENT_BASE`)

### Fixed
- Fixed issue with sending a bell with alerts that have sound enabled

## [1.1.1] - 2025-09-18
### Added
- Added support for the proposed Signal K MOB position specification

### Fixed
- Fixed empty response text message to digital switching actions

## [1.1.0] - 2025-09-11
### Added
- Added support for Serial transport with the Meshtastic device

## [1.0.0] - 2025-09-11
### Changed
- Initial release with HTTP and TCP transports
