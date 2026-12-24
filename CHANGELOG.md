# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-13

### Added

- First version of the Tank Utility integration, created from the Gladys JavaScript template.
- Propane tanks of a Tank Utility account found automatically, with their level (%) and temperature, read from the cloud.
- `low_level` scene trigger, `refresh_tanks` scene action and `tank_levels` dashboard widget.
- "Test the connection" button, and real catalog descriptions in English, French, German and Spanish.

### Changed

- Checked the SDK: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Fixed

- The `username` config field used the invalid type `text`; it is now `string`, as the store admission check requires.

### Removed

- The demo devices (weather station, plug, light, switch, camera, motion sensor), the Open-Meteo example and their manifest entries.

[Unreleased]: https://github.com/gboulvin/gladys-tank-utility/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tank-utility/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tank-utility/releases/tag/v1.1.0
