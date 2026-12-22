# Audio architecture

## Phase 1
- `src/lib/audio.ts`: Web Audio synthesis for chord/scale playback, interval ear training and the metronome click. Labelled “generated” where heard. No recorded audio exists.
- Practice studio: metronome is real; stems, looping, speed and pitch controls are a representative interface only.

## Target (Phase 4+)
- **Assets:** per-arrangement stems (click, guide vocal, piano, guitar, bass, drums), recorded by the church with rights recorded under the `audio` permission.
- **Playback engine:** Web Audio graph with per-stem gain/mute/solo, sample-accurate loop regions mapped to arrangement sections, time-stretch (speed without pitch change) and pitch-shift for transposed practice, using a vetted DSP library in an AudioWorklet.
- **Sync:** section markers in the arrangement flow align audio with the chord sheet for follow-along highlighting.
- **Delivery:** compressed streaming formats; offline caching only where permitted.
- **Accessibility:** all audio optional; every audio-based exercise has a visual alternative.
