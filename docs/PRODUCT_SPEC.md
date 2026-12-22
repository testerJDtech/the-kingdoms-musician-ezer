# THE KINGDOM'S MUSICIAN EZER

## Master Product Specification V3.0
## Phase 1 — Architecture, Wireframes, Visual Design and Interactive Prototype

---

# 1. ROLE

Act as a senior product designer, UI/UX architect, frontend software engineer, music education specialist, music theory specialist and digital music notation specialist.

You are responsible for establishing the product architecture, visual identity, user experience, frontend foundation and future technical direction of an application called:

**The Kingdom's Musician Ezer**

Approach this as a serious long-term software product.

Think critically about usability, musical accuracy, accessibility, scalability, maintainability, content management and the needs of musicians during rehearsals and live worship.

Do not blindly implement suggestions if they introduce architectural or usability problems. Explain significant concerns and document your decisions.

---

# 2. PRODUCT VISION

The Kingdom's Musician Ezer is a digital musician's companion primarily designed for musicians within my church.

Its purpose is to develop spiritually grounded, musically knowledgeable and practically capable musicians who serve God and the church through music.

The application combines three equally important pillars:

1. Spiritual growth and biblical understanding.
2. Music education and musical excellence.
3. Practical preparation, rehearsal and performance.

Teaching musicians and helping musicians perform songs should receive equal importance.

The application should be useful to complete beginners, developing musicians and advanced musicians.

It is not intended to be:

- A general congregation songbook.
- A generic church website.
- A commercial music streaming service.
- A general Bible application.
- A replacement for the original songbook.
- A social media platform.

It should feel like a professional musician's workspace with a spiritual purpose.

Provisional tagline:

"Rooted in Scripture. Growing in skill. Serving through music."

The tagline is subject to approval.

---

# 3. CONFIRMED PRODUCT REQUIREMENTS

Treat the following as confirmed requirements.

## Identity and audience

- Full product name: The Kingdom's Musician Ezer.
- Use the full product name in primary branding.
- The product must have its own independent visual identity.
- The primary audience is musicians within my church.
- Anyone with the application link should be able to access permitted published content.
- The application will initially be free and non-commercial.

## Platforms

- Responsive web application first.
- Progressive Web App capabilities are desirable.
- Future iOS and Android applications.
- Mobile, tablet and desktop support.
- Strong offline functionality.

## Music

- Piano, guitar and bass are the initial instruments.
- Users can select multiple instruments.
- Song sheets display chords above lyrics.
- Song keys can be transposed.
- Original songbook keys must be preserved.
- Songs can have multiple named arrangements.
- Arrangements have separate difficulty classifications.
- Piano voicings default to basic.
- Advanced piano voicings are selectable.
- Guitar chord diagrams are required.
- Guitar tablature is not a launch priority.
- Traditional sheet music is planned.
- Standard users cannot edit published arrangements.

## Education

- Structured learning pathways.
- Freely searchable music theory reference library.
- Self-paced learning.
- Quizzes and exercises.
- Practical assessments.
- Progress tracking.
- Ear training.
- Audio demonstrations.
- Individual chord and scale playback.
- Chord progression playback.
- Backing tracks and instrument practice tracks.
- Kingdom songs used as practical examples where authorised.

## Spiritual content

- NIV as the default Bible translation.
- Alternative Bible translations and languages.
- Multiple fully translated application languages at launch.
- Scripture language and translation selected during onboarding.
- Detailed scripture context and practical applications.
- Spiritual principles relating to humility, preparation, attitude, conduct and responsibilities.
- Spiritual explanations, convictions and applications will be personally written by me.

## Accounts and administration

- Personal accounts for saving preferences and progress.
- Personal favourites and setlists.
- Worship leaders create and publish official church setlists.
- Separate administrators, musical editors and spiritual authors.
- Users may hold multiple roles.
- No community arrangement submissions at present.
- All content should be downloadable where permissions allow.

---

# 4. CURRENT DEVELOPMENT PHASE

We are currently in Phase 1: Product Architecture, Wireframes, Visual Design and Interactive Prototyping.

Do not attempt to build the entire production application.

The current objective is to establish:

- Product requirements.
- Application sitemap.
- Information architecture.
- User journeys.
- Low-fidelity wireframes.
- High-fidelity visual mockups.
- Design system.
- Responsive interactive frontend prototype.
- Conceptual data architecture.
- Future implementation roadmap.

Use realistic local demonstration data.

Implement only enough functionality to demonstrate the key user experiences.

Do not introduce:

- Production authentication.
- Production databases.
- Live Bible API integrations.
- Payment systems.
- Real-time collaboration infrastructure.
- Large-scale song transcription.
- Production audio processing infrastructure.
- Public deployment.

Clearly distinguish working prototype features from simulated features and future capabilities.

Stop after Phase 1 and present the results for review.

---

# 5. SOURCE SONGBOOK

I have provided a reference PDF:

Songs of the Kingdom - Geoff Fawcett - Complete.pdf

The publication is Songs of the Kingdom, Second Edition, published in 1999 by Discipleship Publications International.

Geoff Fawcett is identified as Project Manager.

Sherwin Mackintosh is identified as Senior Music Editor.

Inspect the entire available PDF and establish its actual page count and contents.

Do not rely on the filename or partial previews.

The publication contains scanned musical notation, lyrics, vocal harmonies, key signatures, song numbers, credits, general indexes and topical indexes.

## Original classifications

Preserve these classifications where verified:

- Psalms — Kingdom: 1–4.
- Psalms — Traditional: 100–114.
- Hymns — Kingdom: 200–220.
- Hymns — Traditional: 350–478.
- Hymns — Carols: 550–557.
- Spiritual Songs — Kingdom: 600–605.
- Spiritual Songs — Traditional: 700–739.
- Special Arrangements — Kingdom: 800–805.
- Special Arrangements — Traditional: 880–881.
- Devotional and Children's Songs: 900–933.

Preserve original song numbering.

Do not assume numbering is continuous.

Support additional songs that are not contained in the original publication.

## Source processing

Distinguish between:

- Explicitly printed musical information.
- Harmony inferred from staff notation.
- Manually transcribed chord progressions.
- Original arrangements created by musical editors.
- Unverified musical interpretations.
- Approved published arrangements.

Do not infer entire chord progressions from opening pitch indications or isolated chords.

Do not assume an opening chord is the tonic.

Scanned sheet music requires musical interpretation and verification.

Preserve:

- Source publication.
- Edition.
- PDF page references.
- Original song number.
- Songwriters and composers.
- Copyright notices.
- Original key where verified.
- Transcription author.
- Review status.
- Permission status.

Do not attempt to transcribe the entire book during Phase 1.

Use representative verified song metadata and original demonstration arrangements.

Do not fabricate authentic Kingdom song progressions.

The supplied publication contains copyright restrictions. Public accessibility, church use and non-commercial use do not automatically establish permission to reproduce or redistribute protected content.

Prepare the architecture to manage content permissions separately for lyrics, arrangements, musical scores, audio and offline downloads.

---

# 6. CONFIRMED VISUAL IDENTITY

The selected design direction is:

**Musician's Studio — Modern and Professional**

Do not revert to the previously proposed traditional editorial or church website identity.

The application should feel like a premium professional musician's environment.

Design characteristics:

- Modern.
- Sophisticated.
- Highly readable.
- Structured.
- Purposeful.
- Musically precise.
- Minimal but not empty.
- Warm without excessive decoration.
- Suitable for long practice sessions.
- Suitable for live performance environments.

Draw inspiration from professional music software, modern educational platforms and well-designed productivity applications, without copying their branding.

## Provisional colour palette

Explore the following starting design tokens:

- Studio Black: #111318.
- Graphite: #1C2028.
- Slate: #303744.
- Muted Gold: #D3A66B.
- Ivory: #F3F0E9.
- Soft White: #F9FAFB.
- Studio Green: #65AA91.
- Muted Blue: #829BC4.

These are starting suggestions, not immutable requirements.

Validate accessibility and contrast before finalising the palette.

## Appearance

Create a complete dark theme and light theme.

Dark mode is the provisional initial appearance.

Allow users to select:

- Light mode.
- Dark mode.
- System preference.

Performance mode may have its own appearance preference.

## Typography

Use modern, highly readable typography.

Consider:

- A professional sans-serif typeface for navigation and interface controls.
- Clear typography for educational content.
- Highly legible chord symbols.
- Comfortable long-form reading typography for spiritual studies.
- Consistent musical accidentals and chord notation.

Ensure chords remain readable when viewed from music-stand distance.

## Branding

Use the full name The Kingdom's Musician Ezer in primary branding.

Explore a compact brand mark or monogram for navigation, mobile icons and small spaces.

Do not assign theological symbolism or a spiritual interpretation to the name Ezer without my approval.

Do not imply official affiliation with the source songbook publisher.

## Visual exploration

Rather than creating three unrelated visual identities, explore three variations within the selected Musician's Studio direction:

A. Professional Studio — restrained, structured and technical.

B. Modern Performance — optimised for musicians, stage readability and rapid navigation.

C. Refined Learning Studio — balanced between professional music tools and educational clarity.

Compare these variations using the same representative screens.

Select a coherent provisional direction for the prototype and document the rationale.

Avoid:

- Generic church website templates.
- Excessive religious imagery.
- Generic AI-generated card grids.
- Excessive gradients.
- Glass effects without a functional purpose.
- Unnecessary animations.
- Commercial streaming-service aesthetics.
- Decorative elements that interfere with music reading.

---

# 7. RESPONSIVE APPLICATION DESIGN

Support:

- Mobile phones.
- Tablets.
- Desktop computers.
- Portrait orientation.
- Landscape orientation.

Prioritise tablet usability because musicians may place devices on music stands.

Test representative viewport widths:

- 390px.
- 768px.
- 1024px.
- 1440px.

Design mobile navigation without overcrowding the bottom navigation bar.

Use a desktop sidebar where appropriate.

Tablet navigation should adapt to available screen space.

Provide dedicated distraction-free reading and performance layouts.

---

# 8. APPLICATION ARCHITECTURE

Create six primary navigation sections.

## Home

Personalised musician workspace.

## Songbook

Kingdom songs, arrangements, lyrics, chords and instrument-specific guidance.

## Setlists

Official church setlists and personal rehearsal preparation.

## Music Academy

Structured learning, reference resources, exercises and practice.

## Spiritual Foundations

Scripture studies, spiritual convictions and practical application.

## My Library

Personal saved content, progress, favourites and downloads.

Secondary areas:

- Musical Toolkit.
- Downloads.
- Notifications or relevant content updates.
- Account.
- Settings.

Restricted areas:

- Worship leader workspace.
- Musical editor workspace.
- Spiritual author workspace.
- Administration.

Use role-aware navigation.

Do not overwhelm ordinary musicians with administrative controls.

---

# 9. PUBLIC ACCESS AND ACCOUNTS

Anyone with the application link should be able to browse permitted published content without being forced to create an account.

Design a guest experience supporting:

- Browsing the Songbook where permissions allow.
- Exploring educational content.
- Reading published spiritual studies.
- Viewing published official setlists where appropriate.
- Changing temporary instrument preferences.
- Transposing accessible songs.

Accounts should enable persistent personal features:

- Saved instrument profiles.
- Saved preferences.
- Favourites.
- Learning progress.
- Personal setlists.
- Bookmarks.
- Saved song configurations.
- Synchronised download preferences where appropriate.

Clearly explain the benefit of creating an account.

Do not unnecessarily interrupt visitors with sign-in requests.

The application being accessible by link does not mean restricted content or private information should be publicly exposed.

Authentication and authorisation are simulated during Phase 1.

Do not represent prototype role switching as production-grade security.

---

# 10. ONBOARDING

Design a short, purposeful onboarding experience.

## Step 1 — Language

Allow users to select their preferred application language when first arriving.

## Step 2 — Welcome

Introduce the product and its three pillars.

## Step 3 — Bible preferences

Allow users to choose:

- Scripture language.
- Bible translation.

Default to English and NIV.

## Step 4 — Instruments

Allow selection of one or multiple instruments:

- Piano and keyboard.
- Guitar.
- Bass guitar.

Allow users to designate a primary instrument.

## Step 5 — Experience level

Collect experience levels independently for each selected instrument:

- Complete beginner.
- Beginner.
- Intermediate.
- Advanced.

Do not assume users have the same experience level across all instruments.

## Step 6 — Musical preferences

Explore:

- Preferred chord notation.
- Default voicing complexity.
- Preferred appearance.
- Preferred educational approach.

## Step 7 — Account

Allow the user to create an account, sign in or continue as a guest.

Do not make account creation mandatory for accessing permitted published content.

## Step 8 — Personalised workspace

Direct the user to their Home dashboard.

All preferences must be changeable later.

---

# 11. HOME DASHBOARD

Design a purposeful personalised workspace.

Potential sections:

- Welcome and personal greeting.
- Current instrument selector.
- Upcoming official church setlist.
- Quick access to Songbook.
- Recently viewed songs.
- Continue learning.
- Recommended lessons.
- Current learning goals.
- Featured spiritual study.
- Favourite songs.
- Personal rehearsal preparation.
- Download and offline status.
- Musical Toolkit shortcuts.

Give equal importance to musical development and performance preparation.

The dashboard should adapt to guest users and authenticated users.

Avoid presenting every feature simultaneously.

Prioritise the user's likely next action.

---

# 12. SONGBOOK CATALOGUE

Design an efficient, searchable library.

Each song may contain:

- Stable internal identifier.
- Official songbook number, where applicable.
- Title.
- Alternative titles.
- Original key.
- Song category.
- Spiritual topics.
- Time signature.
- Tempo.
- Available arrangements.
- Available instrument resources.
- Available lyric languages.
- Sheet music availability.
- Download status.
- Favourite status.

Provide search by:

- Song title.
- Song number.
- Alternative title.
- First line of lyrics where authorised.

Provide filtering by:

- Musical key.
- Original songbook category.
- Spiritual topic.
- Difficulty.
- Arrangement style.
- Instrument resources.
- Download availability.
- Additional church songs.

Prioritise compact list views and quick navigation.

Avoid oversized artwork.

Preserve the difference between original songbook entries and additional church songs.

---

# 13. SONG DETAIL PAGE

The song detail page is a primary product experience.

Display:

- Song title.
- Official song number.
- Original key.
- Selected performance key.
- Current arrangement.
- Arrangement difficulty.
- Instrument selector.
- Chord notation selector.
- Voicing selector where applicable.
- Tempo and time signature where verified.
- Favourite.
- Add to personal setlist.
- Download.
- Performance mode.
- Source attribution.
- Related lessons.
- Available sheet music.

The primary presentation must be lyrics with chord symbols positioned above the corresponding words.

Provide alternative chord-only and Nashville chart views where useful.

---

# 14. CHORD-OVER-LYRICS RENDERING

Use structured musical and lyrical data.

Do not align chords through arbitrary whitespace or fragile text formatting.

Each chord event should be associated with:

- A song section.
- Musical position.
- Measure or beat position where known.
- Lyric segment or syllable anchor.
- Structured chord representation.

Support:

- Verses.
- Choruses.
- Refrains.
- Introductions.
- Bridges.
- Instrumental passages.
- Leader and congregation responses.
- Repeated sections.
- Codas.
- Endings.
- Musical cues.
- Internal modulations.

Do not force every hymn into a modern verse-chorus structure.

Ensure chord alignment remains correct when:

- Screen width changes.
- Font size changes.
- Chords are transposed.
- Chord symbols become longer.
- Lyrics wrap.
- Arrangement changes.
- Notation changes.

Lyrics must remain unchanged when the musical key changes.

Different lyric languages may require different chord anchors.

Design the data structure accordingly.

---

# 15. NAMED ARRANGEMENTS AND DIFFICULTY

A song can contain multiple named arrangements.

Do not restrict songs to one basic, one intermediate and one advanced version.

Example arrangement names:

- Congregational Essentials.
- Traditional Hymn.
- Acoustic Worship.
- Contemporary Gospel.
- Reflective Piano.

These are illustrative examples, not automatically generated official arrangements.

Each arrangement should have independent metadata:

- Arrangement identifier.
- Arrangement name.
- Description.
- Musical style.
- Difficulty.
- Arranger.
- Reference key.
- Supported instruments.
- Chord progression.
- Section structure.
- Tempo guidance.
- Musical notes.
- Source attribution.
- Review status.
- Publication status.
- Version.

Difficulty classifications may include:

- Beginner.
- Intermediate.
- Advanced.

The user may browse and select approved named arrangements.

The original song identity remains unchanged.

Ordinary users cannot edit, overwrite or create shared song arrangements.

Musical editors manage arrangements.

Do not automatically publish AI-generated reharmonisations.

An advanced arrangement is not necessarily more appropriate for congregational worship.

---

# 16. INDEPENDENT MUSICAL CONTROLS

Keep the following concepts independent.

## Instrument

Changes instrument-specific guidance.

## Performance key

Changes sounding pitch.

## Arrangement

Changes the selected approved musical interpretation.

## Arrangement difficulty

Describes the complexity of the arrangement.

## Voicing

Changes how individual chords are played.

## Notation

Changes how musical information is displayed.

## Guitar capo

Changes the relationship between played chord shapes and sounding pitch.

Do not conflate these controls.

For example, a user may select an advanced arrangement while requesting accessible voicings that preserve the required harmony.

---

# 17. TRANSPOSITION ENGINE

Implement an accurate limited demonstration engine.

Use structured chord data rather than naive string replacement.

Support:

- Major and minor chords.
- Seventh chords.
- Extended chords.
- Suspended chords.
- Diminished chords.
- Augmented chords.
- Added tones.
- Alterations.
- Slash chords.
- Appropriate enharmonic spelling.
- Internal key changes.

Allow:

- Target key selection.
- Semitone increase and decrease.
- Reset to original key.
- Immediate chord chart updates.

Preserve the original source key.

Test examples:

- Cmaj7 transposed up two semitones becomes Dmaj7.
- Dm7/G transposed up two semitones becomes Em7/A.
- F#m7b5 transposed up one semitone becomes Gm7b5.

Test changes involving flats, sharps, inversions and chord extensions.

Preserve chord quality during transposition.

Do not change the arrangement merely because the key changes.

---

# 18. NASHVILLE NUMBER SYSTEM

Support:

- Standard chord symbols.
- Nashville numbers.
- Both simultaneously.

Use accurate scale-degree notation.

Account for:

- Chord quality.
- Chromatic alterations.
- Minor keys.
- Slash-chord bass relationships.
- Modulations.
- Bar lines.
- Rhythmic duration.
- Repeated sections.

Document notation conventions.

Do not confuse Nashville numbers with Roman numeral analysis.

A progression's Nashville representation should remain consistent when the entire musical context is transposed.

Connect Nashville notation to relevant Music Academy lessons.

---

# 19. PIANO EXPERIENCE

Default to basic, accessible chord voicings.

Provide:

- Interactive keyboard diagrams.
- Chord tone labels.
- Root notes.
- Bass notes.
- Left-hand and right-hand guidance.
- Root-position examples.
- Inversions.
- Alternative voicings.
- Extended voicings.
- Voice-leading suggestions.
- Optional suggested fingerings.
- Audio previews in later phases.

Use distinct visual indicators for musical note functions.

Do not use colour alone.

When users select basic voicings, preserve the essential harmony of the chosen chord.

Do not silently replace advanced chord qualities with unrelated basic triads.

Provide approved simpler arrangements as a separate option.

---

# 20. GUITAR EXPERIENCE

Guitar chord diagrams are the primary guitar feature.

Support:

- Six-string diagrams.
- Open chords.
- Barre chords.
- Muted strings.
- Open strings.
- Fret numbers.
- Finger placement.
- Alternative chord positions.
- Capo guidance.
- Future alternate tunings.
- Future left-handed display preferences.

Validate each chord shape against its actual sounding notes.

Keep sounding song key separate from capo-adjusted chord shapes.

Display diagrams on demand or in a contextual panel.

Do not clutter live-performance chord sheets unnecessarily.

Actual note-for-note guitar tablature is not required at launch.

---

# 21. BASS EXPERIENCE

Provide:

- Root-note guidance.
- Chord-tone guidance.
- Nashville numbers.
- Slash-chord bass notes.
- Four-string fretboard diagrams.
- Suggested note positions.
- Scale-degree visualisation.
- Basic passing-note exercises.
- Approved bass arrangement notes.
- Future practice tracks.

Clearly label generated practice guidance.

Do not invent authentic note-for-note bass transcriptions.

Prepare the architecture for additional string configurations and tunings.

---

# 22. CONTEXTUAL CHORD EXPLORER

Make the Songbook and Music Academy directly connected.

When a user taps a chord, open a contextual chord panel.

Display:

- Chord name.
- Chord quality.
- Notes.
- Interval formula.
- Instrument-specific diagram.
- Basic voicing or shape.
- Alternative voicings.
- Audio playback where available.
- Related lessons.

Example:

Dm9 contains D, F, A, C and E.

Formula:

1, b3, 5, b7, 9.

Allow the musician to return to the original song position without losing their place.

Likewise, educational lessons should eventually link to approved Kingdom song examples.

This feature should make music education immediately applicable to rehearsal and performance.

---

# 23. TRADITIONAL SHEET MUSIC

Traditional staff notation is a future requirement.

Design a representative score viewer.

Prepare support for:

- Authorised original score images.
- Authorised PDF score assets.
- MusicXML.
- Digitally rendered notation.
- Multiple vocal parts.
- Instrument-specific notation.
- Zoom.
- Page navigation.
- Landscape viewing.
- Structured notation transposition where supported.

Distinguish scanned sheet music from editable digital musical notation.

Do not claim that static scanned pages can be accurately transposed automatically.

Do not implement a complete notation editor during Phase 1.

---

# 24. OFFICIAL CHURCH SETLISTS

Official church setlists are a core product feature.

Worship leaders should be able to create and publish official setlists.

Each official setlist may contain:

- Setlist title.
- Event or service name.
- Date.
- Worship leader.
- Description.
- Ordered songs.
- Selected arrangement per song.
- Approved performance key.
- Tempo guidance.
- Rehearsal instructions.
- Musical transitions.
- Publication status.
- Version.
- Last updated timestamp.

Proposed workflow:

Draft → Review → Published → Archived.

Worship leaders can update a published setlist.

Musicians should be able to see when the published setlist has changed.

Ordinary musicians should not be able to modify official setlists.

## Musician experience

A musician should be able to:

- View upcoming official setlists.
- Open each song.
- See the selected official arrangement.
- See the scheduled performance key.
- View instrument-specific resources.
- Download the entire setlist where permitted.
- Enter performance mode.
- Move between songs in order.
- Prepare personal notes.
- Practise using personal display preferences.

All musicians should share the same official arrangement and performance key unless the worship leader changes them.

A guitarist may use a capo and a pianist may choose different voicings without changing the approved sounding harmony.

If a musician temporarily changes the performance key for practice, clearly indicate that this differs from the official service key.

Provide a quick reset to the official setlist configuration.

Do not overwrite official setlist settings with personal preferences.

## Offline versioning

Future implementation must identify when:

- A downloaded setlist is current.
- A newer published version is available.
- A musician is offline using an older version.

Avoid silently replacing a setlist during an active performance.

---

# 25. PERSONAL SETLISTS

In addition to official church setlists, authenticated musicians may create personal setlists.

Support:

- Named personal setlists.
- Adding and removing songs.
- Reordering.
- Personal performance keys.
- Approved arrangement selections.
- Personal rehearsal notes.
- Offline downloads.
- Performance mode.

Keep personal setlists clearly distinguishable from official church setlists.

Personal notes and preferences do not modify shared song content.

---

# 26. PERFORMANCE MODE

Create a dedicated musician-focused performance environment.

Support:

- Full-screen chords and lyrics.
- Minimal navigation.
- Large text.
- Adjustable chord size.
- Adjustable lyric size.
- High-contrast appearance.
- Manual scrolling.
- Optional auto-scrolling.
- Previous and next song controls.
- Section navigation.
- Quick key controls.
- Offline indicators.
- Current setlist position.
- Future screen wake-lock.
- Future Bluetooth foot-pedal support.

Provide portrait and landscape tablet designs.

Performance mode should prioritise reliability and readability over decoration.

All necessary downloaded content should eventually remain usable without internet connectivity.

Do not require access to external services merely to render a downloaded chord chart.

---

# 27. MUSIC ACADEMY

The Music Academy must combine three educational approaches.

## Structured learning

Guided courses with modules, lessons and milestones.

## Reference library

Freely accessible explanations of musical concepts.

## Practical development

Exercises, quizzes, ear training, practice sessions and practical assessments.

Users should be able to choose their preferred learning approach.

Do not lock all educational content behind a rigid sequential progression.

## Curriculum

### Music fundamentals

- Musical alphabet.
- Pitch.
- Intervals.
- Whole tones and semitones.
- Rhythm.
- Tempo.
- Time signatures.
- Dynamics.

### Scales and keys

- Major scales.
- Natural minor scales.
- Harmonic minor scales.
- Melodic minor scales.
- Pentatonic scales.
- Blues scales.
- Chromatic scales.
- Modes.
- Scale construction.
- Key signatures.
- Relative keys.
- Circle of fifths.

### Chord construction

- Major and minor triads.
- Diminished and augmented chords.
- Suspended chords.
- Seventh chords.
- Ninth, eleventh and thirteenth chords.
- Added tones.
- Altered extensions.
- Inversions.
- Slash chords.

### Harmony

- Diatonic harmony.
- Harmonic function.
- Tonic, predominant and dominant harmony.
- Cadences.
- Common chord progressions.
- Secondary dominants.
- Borrowed chords.
- Modulation.
- Reharmonisation.

### Nashville Number System

- Scale degrees.
- Chord qualities.
- Reading number charts.
- Writing number charts.
- Transposition.
- Rhythmic notation.
- Communication between musicians.

### Voicings and accompaniment

- Basic voicings.
- Inversions.
- Extended voicings.
- Voice leading.
- Accompanying singers.
- Musical dynamics.
- Playing with a band.
- Listening.
- Musical space.
- Tasteful accompaniment.

### Kingdom musicianship

- Rehearsal preparation.
- Supporting congregational singing.
- Musical communication.
- Playing with other musicians.
- Adaptability.
- Practical musicianship.
- Musical excellence.

### Instrument-specific pathways

- Piano.
- Guitar.
- Bass.

Apply shared music theory to each instrument.

---

# 28. LESSON EXPERIENCE

Each lesson should support:

- Title.
- Learning objectives.
- Difficulty.
- Estimated duration.
- Prerequisite concepts.
- Written explanation.
- Visual diagrams.
- Interactive examples.
- Audio examples.
- Instrument-specific applications.
- Practical exercises.
- Knowledge checks.
- Related lessons.
- Authorised Kingdom song examples.
- Completion tracking.

Create three substantial demonstration lessons:

1. How to construct a major scale.
2. How to build extended chords.
3. Understanding the Nashville Number System.

Use musically accurate original examples.

Avoid presenting shallow automatically generated text as a finished curriculum.

---

# 29. LEARNING PROGRESS AND ASSESSMENT

Support multiple educational approaches simultaneously.

## Self-paced learning

Allow users to explore material freely without formal assessments.

## Completion tracking

Allow users to mark lessons as complete and resume unfinished material.

## Quizzes

Support:

- Multiple choice.
- Note identification.
- Interval recognition.
- Chord construction.
- Scale construction.
- Nashville number questions.

## Interactive exercises

Explore:

- Selecting notes on a virtual keyboard.
- Building chords.
- Identifying scale degrees.
- Transposing progressions.
- Fretboard exercises.
- Rhythm recognition.

## Practical assessments

Design future assessments that encourage musicians to apply knowledge through actual playing.

Potential assessment approaches:

- Self-assessed practice checklists.
- Playing an approved progression in multiple keys.
- Recording a performance for authorised review.
- Demonstrating a concept to a musical mentor.

Do not require audio recording permissions or implement automated performance grading in Phase 1.

Do not claim that the system can reliably evaluate musical performance without an appropriate verified assessment method.

Track progress per course and per instrument where appropriate.

---

# 30. AUDIO AND PRACTICE STUDIO

All three audio categories are part of the long-term product.

## A. Individual musical audio

- Individual notes.
- Intervals.
- Scales.
- Chords.
- Chord inversions.
- Alternative voicings.

## B. Progression playback

- Playback of structured chord progressions.
- Adjustable tempo.
- Looping.
- Metronome.
- Section playback.
- Key changes for supported generated audio.

## C. Backing and practice tracks

- Authorised backing tracks.
- Instrument practice tracks.
- Separate instrumental stems where available.
- Mute and solo controls.
- Volume controls.
- Looping.
- Tempo adjustment where supported.
- Track download where authorised.

Prepare the data architecture to distinguish:

- Generated musical audio.
- Recorded audio.
- Backing tracks.
- Multitrack stems.
- Source ownership.
- Distribution permissions.
- Offline permissions.

Do not promise that mixed recordings can always be separated into clean instrument stems.

Do not promise that recorded tracks can be transposed without affecting audio quality.

For Phase 1, create representative practice-studio interfaces.

A small original synthesised chord playback demonstration is acceptable if straightforward and useful.

Do not build full audio production infrastructure.

---

# 31. EAR TRAINING

Design future modules for:

- Interval recognition.
- Major and minor chord recognition.
- Chord quality recognition.
- Scale-degree recognition.
- Progression recognition.
- Rhythm recognition.
- Identifying harmonic movement.
- Recognising common Nashville progressions.

Include example exercise screens during Phase 1.

Do not attempt to complete the entire ear-training engine yet.

---

# 32. MUSICAL TOOLKIT

Design a collection of practical tools.

Potential tools:

- Chord dictionary.
- Scale explorer.
- Circle of fifths.
- Interactive piano keyboard.
- Guitar fretboard.
- Bass fretboard.
- Nashville number converter.
- Transposition tool.
- Chord progression builder.
- Metronome.
- Ear training.
- Audio examples.

Prioritise functional prototype demonstrations of:

1. Chord dictionary.
2. Scale explorer.
3. Basic transposition.
4. Contextual chord explorer.

Other tools may initially be presented as wireframes or clearly labelled future features.

Ensure music theory utilities can be reused across the Songbook and Music Academy.

---

# 33. SPIRITUAL FOUNDATIONS

Give the spiritual section equal design attention.

Its purpose is to develop musicians who understand the heart and biblical significance of their service.

Potential categories:

- The power of music.
- Praise and worship.
- Singing and encouragement.
- Musical excellence.
- Humility.
- Attitude.
- Conduct.
- Preparation.
- Diligence.
- Unity.
- Teamwork.
- Service.
- Responsibilities of musicians.
- The heart behind musicianship.
- Biblical examples of music and musicians.

Possible study references:

- Colossians 3:16–17.
- Ephesians 5:19.
- Psalm 33:3.
- Psalm 150.
- 1 Chronicles 25.
- 2 Chronicles 5:13–14.
- 1 Samuel 16:23.

These references are illustrative study topics.

Do not present them as completed theological interpretations.

## Study template

Each study should support:

- Study title.
- Topic.
- Scripture reference.
- Selected Bible translation.
- Authorised scripture text.
- Biblical context.
- Historical context where appropriate.
- Spiritual principle.
- Personal conviction.
- Practical application.
- Reflection questions.
- Related scriptures.
- Author.
- Publication date.
- Revision date.
- Bookmark.

## Strict authorship requirement

I will personally study and write the spiritual explanations, convictions and practical applications.

These should reflect convictions I have studied, developed and aim to live out.

Do not generate spiritual convictions on my behalf.

Do not present AI-generated theological commentary as my personal writing.

Use explicit placeholders for unpublished material.

Examples:

- Context awaiting author input.
- Personal conviction awaiting author input.
- Practical application awaiting review.

Create the editorial structure, not invented spiritual authorship.

---

# 34. MULTILINGUAL APPLICATION

Multiple fully translated application languages are a launch requirement.

Internationalisation must be part of the initial architecture.

Do not hardcode interface strings throughout components.

Use a structured localisation system.

Support independent preferences for:

1. Application interface language.
2. Scripture language.
3. Bible translation.
4. Song lyric language.
5. Educational content language.

Default to English and NIV for scripture preferences.

Exact additional launch languages have not yet been confirmed.

For the prototype, demonstrate English and at least one clearly identified provisional additional language.

Do not treat demonstration languages as approved launch languages.

## Translation architecture

Prepare for:

- Translation resource files.
- Stable translation keys.
- Locale-aware dates and numbers.
- Language fallback.
- Missing translation states.
- Content translation status.
- Longer translated interface labels.
- Unicode musical symbols.
- Future right-to-left language support.
- Language-specific lyric anchors.

A fully translated interface does not automatically mean every song, Bible translation or educational article is available in that language.

Display unavailable translated content honestly.

Do not automatically translate protected song lyrics and publish them as official singable translations.

Do not invent Bible quotations.

For production, verify language quality and terminology with appropriate reviewers.

---

# 35. BIBLE TRANSLATIONS

NIV is the default Bible translation.

Design selection controls for alternative translations and scripture languages.

Future integration should use authorised scripture content sources.

Support:

- Bible translation identifiers.
- Scripture references independent of translation.
- Translation attribution.
- Language.
- Availability.
- Licensing constraints.
- Offline permissions.

Changing translation should not alter the spiritual author's original commentary.

Where appropriate, authors may reference the particular translation used during their study.

During Phase 1, use scripture references and clearly labelled placeholders rather than pretending a live Bible integration exists.

---

# 36. MY LIBRARY

Create a personal content area containing:

- Favourite songs.
- Saved song preferences.
- Personal setlists.
- Bookmarked lessons.
- Bookmarked scripture studies.
- Learning progress.
- Recently viewed content.
- Downloaded content.
- Practice history where appropriate.

Allow users to save:

- Preferred song key.
- Selected approved arrangement.
- Instrument.
- Notation preference.
- Voicing preference.
- Display preferences.

Do not modify the underlying approved arrangement.

---

# 37. USER ROLES AND PERMISSIONS

Design the following roles.

## Guest

Can access permitted published public content.

Cannot modify shared content.

## Musician

Can:

- Save preferences.
- Save favourites.
- Create personal setlists.
- Track learning progress.
- Bookmark content.
- Download authorised content.

## Worship leader

Has musician capabilities and can additionally:

- Create official setlists.
- Select songs.
- Select approved arrangements.
- Specify performance keys.
- Add rehearsal instructions.
- Publish and update official setlists.
- Archive official setlists.

## Musical editor

Has musician capabilities and can additionally:

- Manage song metadata.
- Enter and edit approved-source lyrics.
- Transcribe chord progressions.
- Create named arrangements.
- Manage instrument guidance.
- Manage musical notation assets.
- Create music theory lessons.
- Manage musical exercises.
- Review musical accuracy.
- Prepare content for publication.
- Publish musical content when granted publication permission.

## Spiritual author

Has musician capabilities and can additionally:

- Create scripture studies.
- Write spiritual explanations.
- Write convictions.
- Write practical applications.
- Manage spiritual study categories.
- Prepare and publish authorised spiritual content.

## Administrator

Can:

- Manage users.
- Assign roles.
- Manage permissions.
- Oversee content workflows.
- Manage publication settings.
- Manage content visibility.
- Manage licensing and attribution records.
- Archive inappropriate or outdated content.
- Access authorised audit records.

A user may hold multiple roles.

Do not assume all musical editors must have administrative privileges.

Apply the principle of least privilege.

Design a conceptual role-permission matrix.

Production authorisation must eventually be enforced server-side.

---

# 38. CONTENT MANAGEMENT SYSTEM

A future content management system is essential.

The owner and authorised editors should be able to manage content without editing the application source code.

## Musical editor workspace

Design interfaces for:

- Song catalogue management.
- Adding additional songs.
- Editing song metadata.
- Source reference management.
- Chord transcription.
- Chord-to-lyric alignment.
- Section management.
- Named arrangement management.
- Difficulty classification.
- Instrument-specific guidance.
- Sheet music assets.
- Audio assets.
- Musical review.
- Content preview.

## Spiritual author workspace

Design interfaces for:

- Creating studies.
- Adding scripture references.
- Writing context.
- Writing convictions.
- Writing practical applications.
- Managing topics.
- Editing draft studies.
- Previewing translated content.
- Publishing authorised studies.

## Worship leader workspace

Design interfaces for:

- Upcoming service setlists.
- Setlist creation.
- Song selection.
- Arrangement selection.
- Key selection.
- Reordering.
- Rehearsal instructions.
- Publication.
- Version history.

## Administrator workspace

Design interfaces for:

- Role assignment.
- User management.
- Content oversight.
- Publication status.
- Translation management.
- Permissions and attribution.
- System settings.

For Phase 1, create representative mockups and simulated workflows.

Do not build a complete production CMS.

---

# 39. CONTENT REVIEW AND PUBLICATION

Use a structured editorial workflow.

Proposed workflow:

Draft → In Review → Approved → Published → Archived.

Support:

- Author information.
- Editor information.
- Reviewer information.
- Version history.
- Revision notes.
- Publication timestamps.
- Source references.
- Attribution.
- Permission status.
- Translation status.

Keep musical review and spiritual authorship separate.

Do not publish unverified transcriptions automatically.

Do not publish unapproved spiritual commentary.

Do not allow missing content permissions to be silently treated as permission granted.

Content visibility and download permission should be independently configurable.

---

# 40. OFFLINE-FIRST PRODUCT DESIGN

Offline access is essential.

All content should be downloadable where permissions allow.

Potential downloadable content:

- Songs.
- Approved arrangements.
- Chord diagrams.
- Official setlists.
- Personal setlists.
- Music lessons.
- Reference resources.
- Spiritual studies.
- Authorised scripture text.
- Sheet music.
- Audio examples.
- Backing tracks.

Prepare for:

- Progressive Web App installation.
- Service workers.
- Application shell caching.
- IndexedDB or equivalent structured local storage.
- Versioned content packages.
- Offline search.
- Local music calculations.
- Download progress.
- Storage management.
- Selective downloads.
- Bulk setlist downloads.
- Content updates.
- Synchronisation on reconnection.
- Offline preference changes.
- Offline learning progress.

Provide clear states:

- Online.
- Offline.
- Available offline.
- Not downloaded.
- Downloading.
- Update available.
- Sync pending.
- Sync failed.
- Download restricted.

Consider:

- Account switching.
- Authentication expiry.
- Restricted content access.
- Content withdrawal.
- Cached data removal.
- Browser storage eviction.
- Storage limitations.
- Conflicting changes.
- Interrupted downloads.

Do not promise indefinite browser storage.

Do not bypass content licence restrictions.

Downloaded content must remain subject to applicable permissions.

During Phase 1, simulate these states honestly and document the future technical implementation.

---

# 41. NOTIFICATIONS AND UPDATES

Design a minimal notification experience.

Potential future notifications:

- New official setlist published.
- Official setlist updated.
- New arrangement available.
- Downloaded content update available.
- New learning material.
- New spiritual study.

Do not introduce engagement-driven notifications or social media-style distractions.

Allow users to manage notification preferences.

Do not implement production push notification infrastructure in Phase 1.

---

# 42. CONCEPTUAL DATA ARCHITECTURE

Produce a conceptual entity relationship diagram.

Consider the following entities:

## Users and permissions

- User.
- Role.
- Permission.
- UserRole.
- UserPreferences.
- UserInstrument.
- Instrument.

## Songs and arrangements

- Song.
- SongSource.
- SongCategory.
- SongTopic.
- SongTranslation.
- SongSection.
- LyricSegment.
- Arrangement.
- ArrangementVersion.
- ChordEvent.
- MusicalPosition.
- Voicing.
- GuitarChordShape.
- BassGuidance.
- ScoreAsset.

## Education

- Course.
- Module.
- Lesson.
- LessonTranslation.
- Exercise.
- Quiz.
- Assessment.
- LearningProgress.
- PracticeSession.

## Spiritual content

- ScriptureReference.
- BibleTranslation.
- ScriptureStudy.
- ScriptureStudyTranslation.
- StudyTopic.

## Audio

- AudioAsset.
- AudioTrack.
- AudioStem.
- PracticeTrack.
- PlaybackConfiguration.

## Setlists

- Setlist.
- SetlistVersion.
- SetlistItem.
- PersonalSongPreference.
- RehearsalNote.

## Content governance

- ContentAttribution.
- ContentPermission.
- ContentVersion.
- ReviewRecord.
- PublicationRecord.
- AuditRecord.

## Personal and offline content

- Favourite.
- Bookmark.
- DownloadRecord.
- LocalContentVersion.
- SyncOperation.

The exact schema may be refined.

Important requirements:

- One shared song identity.
- Multiple named arrangements per song.
- Difficulty independent of arrangement identity.
- Separate source and derived musical information.
- Immutable or versioned original key.
- Structured musical events.
- Language-specific lyric alignment.
- Separate personal and official setlists.
- Versioned published content.
- Independent role assignments.
- Independent content visibility and download permission.
- Musical logic independent of presentation.
- Separation between recorded and generated audio.

Do not create a production database yet.

---

# 43. TECHNICAL FOUNDATION

Inspect the workspace before making changes.

If starting from an empty project, consider:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- A lightweight routing solution.
- A structured internationalisation library.
- A consistent icon library.
- SVG musical visualisations.
- Local mock data.
- Local storage for demonstration preferences.

These technologies are provisional recommendations.

If a suitable existing architecture is present, preserve it.

Do not introduce unnecessary dependencies.

Keep code modular.

Separate:

- Application routes.
- Layouts.
- Design tokens.
- Shared UI components.
- Feature components.
- Musical utilities.
- Musical type definitions.
- Instrument diagrams.
- Localisation resources.
- Mock content.
- Prototype state.
- Future integration boundaries.

Keep music theory utilities as framework-independent as practical.

Prepare for future native mobile applications.

Do not unnecessarily implement enterprise-scale infrastructure.

---

# 44. DESIGN SYSTEM

Create a reusable design system.

Include:

- Colour tokens.
- Typography.
- Spacing.
- Borders.
- Elevation.
- Buttons.
- Navigation.
- Inputs.
- Dropdowns.
- Tabs.
- Filters.
- Dialogs.
- Song rows.
- Chord symbols.
- Lyric segments.
- Instrument diagrams.
- Musical visualisations.
- Lesson components.
- Scripture reading layouts.
- Audio controls.
- Setlist components.
- Role indicators.
- Publication states.
- Offline indicators.
- Progress indicators.
- Empty states.
- Loading states.
- Error states.

Support both light and dark themes.

Ensure:

- Semantic HTML.
- Accessible contrast.
- Visible keyboard focus.
- Screen reader labels.
- Keyboard navigation.
- Appropriate touch targets.
- Responsive layout.
- Reduced-motion preferences where appropriate.

Do not communicate important musical or application states using colour alone.

---

# 45. REQUIRED WIREFRAMES AND MOCKUPS

Create a screen inventory and prioritise the following.

## Priority A — High-fidelity interactive screens

- Welcome and onboarding.
- Language and Bible preferences.
- Multi-instrument selection.
- Home dashboard.
- Songbook catalogue.
- Song detail.
- Chord-over-lyrics rendering.
- Named arrangement selector.
- Key transposition.
- Piano view.
- Guitar view.
- Bass view.
- Contextual chord explorer.
- Official setlists.
- Official setlist detail.
- Performance mode.
- Music Academy overview.
- Learning pathway.
- Individual lesson.
- Spiritual Foundations overview.
- Scripture study page.
- My Library.

## Priority B — High-fidelity representative screens

- Sign-in and account creation.
- Personal setlists.
- Setlist creation.
- Music theory reference library.
- Chord dictionary.
- Scale explorer.
- Interactive quiz.
- Practical exercise.
- Audio practice studio.
- Download manager.
- Settings.
- Traditional sheet music viewer.

## Priority C — Representative administrative wireframes

- Worship leader dashboard.
- Official setlist publisher.
- Musical editor dashboard.
- Song metadata editor.
- Chord and lyric editor.
- Arrangement editor.
- Spiritual author dashboard.
- Scripture study editor.
- Content review.
- Administrator dashboard.
- Role management.
- Content permission management.
- Translation management.

Do not make all secondary screens fully functional during Phase 1.

Prioritise quality over screen quantity.

Ensure the central user journeys are convincing and coherent.

---

# 46. DESIGN REVIEW GALLERY

Create a dedicated local design review route, for example:

/design-review

Allow me to inspect:

- Low-fidelity wireframes.
- High-fidelity mockups.
- Musician's Studio visual variations.
- Colour palettes.
- Typography.
- Brand concepts.
- Design components.
- Navigation alternatives.
- Songbook layout alternatives.
- Mobile views.
- Tablet views.
- Desktop views.
- Light and dark themes.
- Performance mode.
- Administrative workflows.

Present alternatives side by side where practical.

Clearly label which direction has been provisionally selected.

Include concise explanations of major design decisions.

Make it easy for me to provide feedback without exploring every application route individually.

---

# 47. REQUIRED PROTOTYPE INTERACTIONS

Implement enough local functionality to demonstrate:

- Guest browsing.
- Simulated account experience.
- Application language switching.
- Bible preference selection.
- Multi-instrument onboarding.
- Instrument switching.
- Song search.
- Song filtering.
- Opening a demonstration song.
- Changing named arrangements.
- Changing performance key.
- Resetting to original key.
- Switching notation.
- Changing piano voicing.
- Opening chord information.
- Viewing guitar chord diagrams.
- Viewing bass guidance.
- Viewing an official setlist.
- Opening a setlist song.
- Resetting to the official performance key.
- Entering performance mode.
- Moving between setlist songs.
- Adjusting text size.
- Theme switching.
- Opening lessons.
- Completing an example quiz.
- Completing an example exercise.
- Browsing spiritual studies.
- Saving favourites.
- Creating personal setlists.
- Reordering personal setlists.
- Simulated downloads.
- Simulated offline states.
- Simulated role-specific workspaces.

Create representative audio controls and practice-studio screens.

Where a small original audio demonstration is implemented, clearly identify its scope.

Do not misrepresent simulated actions as production functionality.

---

# 48. EXECUTION PROCESS

Work through the following stages.

## Stage A — Discovery

Inspect:

- Existing workspace.
- Source PDF.
- Confirmed product requirements.

Produce:

- Product brief.
- User personas.
- Source assessment.
- Assumption register.
- Identified risks.

## Stage B — Architecture

Produce:

- Sitemap.
- Navigation architecture.
- User journeys.
- Screen inventory.
- Conceptual data model.
- Role-permission matrix.
- Content workflow.
- Internationalisation strategy.
- Offline strategy.

## Stage C — Wireframes

Produce low-fidelity wireframes for the most important experiences.

Focus on:

- Information hierarchy.
- Navigation.
- Readability.
- Musical controls.
- Rehearsal workflow.
- Educational structure.
- Scripture reading.

## Stage D — Visual design

Develop variations within the confirmed Musician's Studio identity.

Create a coherent provisional design system.

Build high-fidelity screen designs.

## Stage E — Prototype

Build the responsive clickable frontend.

Use original demonstration content and verified metadata.

Prioritise complete key user journeys.

## Stage F — Verification

Use available browser tools to inspect the prototype.

Verify:

- Navigation.
- Mobile layout.
- Tablet layout.
- Desktop layout.
- Landscape performance mode.
- Chord-to-lyric alignment.
- Transposition accuracy.
- Guitar chord diagram accuracy.
- Piano note accuracy.
- Bass note accuracy.
- Theme switching.
- Language switching.
- Longer translated labels.
- Accessibility.
- Role-specific navigation.
- Personal versus official setlist behaviour.
- Simulated offline states.
- Empty states.
- Error states.

Run relevant:

- Build commands.
- Type checking.
- Linting.
- Automated tests.

Create unit tests for core musical calculations where practical.

Correct discovered issues before presenting the prototype.

## Stage G — Review

Present:

- Instructions for running the application.
- Design review gallery location.
- Implemented screens.
- Working user journeys.
- Screenshots where supported.
- Selected design direction.
- Design rationale.
- Musical verification results.
- Known limitations.
- Simulated features.
- Deferred functionality.
- Recommended next steps.

Stop after Phase 1.

---

# 49. PROJECT DOCUMENTATION

Maintain the following files where appropriate:

README.md

- Setup.
- Local development.
- Prototype navigation.
- Known limitations.

CLAUDE.md

- Stable project instructions.
- Development conventions.
- Architectural constraints.
- Verification requirements.

docs/PRODUCT_SPEC.md

- Confirmed requirements.
- Product vision.
- Scope.

docs/INFORMATION_ARCHITECTURE.md

- Sitemap.
- User journeys.

docs/DESIGN_SYSTEM.md

- Branding.
- Tokens.
- Component guidelines.

docs/DATA_MODEL.md

- Conceptual architecture.
- Entity relationships.

docs/SONGBOOK_SOURCE.md

- PDF assessment.
- Metadata.
- Transcription considerations.

docs/CONTENT_GUIDELINES.md

- Authorship.
- Attribution.
- Review.
- Permissions.

docs/ROLES_AND_PERMISSIONS.md

- User roles.
- Access rules.
- Editorial responsibilities.

docs/SETLIST_ARCHITECTURE.md

- Official and personal setlists.
- Versioning.
- Performance configuration.

docs/INTERNATIONALISATION.md

- Interface localisation.
- Content translations.
- Language preferences.

docs/OFFLINE_STRATEGY.md

- Downloads.
- Caching.
- Versioning.
- Synchronisation.

docs/AUDIO_ARCHITECTURE.md

- Generated audio.
- Recorded audio.
- Practice tracks.
- Future playback capabilities.

docs/DESIGN_DECISIONS.md

- Significant decisions.
- Assumptions.
- Alternatives.

docs/ROADMAP.md

- Phased implementation plan.
- Dependencies.
- Deferred functionality.

Do not produce unnecessarily long documentation.

Keep the documentation accurate and aligned with the actual prototype.

---

# 50. ACCEPTANCE CRITERIA

Phase 1 is complete when:

- I can run and visually explore the prototype.
- The full product name is used consistently.
- The visual identity follows the confirmed Musician's Studio direction.
- The application has its own independent branding.
- Wireframes and high-fidelity mockups are available.
- The design review gallery is accessible.
- The six main application areas are represented.
- Teaching and performance receive equal importance.
- Guest access is represented.
- Multi-instrument preferences work.
- Language switching is demonstrated.
- The multilingual architecture is documented.
- Bible translation preferences are represented.
- The Songbook displays chords above lyrics.
- Basic transposition works accurately.
- Multiple named arrangements are demonstrated.
- Arrangement difficulty and voicing remain independent.
- Piano, guitar and bass experiences are differentiated.
- Contextual chord education is demonstrated.
- Official church setlists are represented.
- Official and personal setlists remain separate.
- Worship leader workflows are represented.
- Musical editor workflows are represented.
- Spiritual author workflows are represented.
- The Music Academy supports all requested learning approaches.
- Audio and practice-studio designs are represented.
- Spiritual authorship requirements are respected.
- Offline functionality is deliberately designed.
- Public visibility and download permissions are distinguished.
- The architecture supports future mobile applications.
- Prototype limitations are clearly identified.
- Responsive layouts have been verified.
- Musical calculations have been tested.
- No unapproved production infrastructure has been introduced.

---

# 51. IMPORTANT CONSTRAINTS

Do not:

- Build the complete production application during Phase 1.
- Fabricate official Kingdom song chord progressions.
- Invent unverified original musical keys.
- Transcribe the entire source songbook prematurely.
- Publish unauthorised lyrics or sheet music.
- Assume non-commercial use grants reproduction rights.
- Generate spiritual convictions on my behalf.
- Misrepresent translated text as an official Bible translation.
- Allow ordinary users to edit shared arrangements.
- Introduce community submissions.
- Require registration merely to access permitted public content.
- Allow personal preferences to overwrite official setlist configurations.
- Confuse arrangement complexity with voicing complexity.
- Hardcode all interface strings in English.
- Treat offline functionality as an afterthought.
- Misrepresent mock authentication or downloads as real functionality.
- Sacrifice readability for visual complexity.
- Add unnecessary technical infrastructure.

Make reasonable, reversible assumptions where minor details are missing.

Document assumptions and distinguish them from confirmed requirements.

Do not block the prototype over non-essential unanswered questions.

Refer to the official Claude Code documentation:

https://code.claude.com/docs/en/overview

Use supported development, verification and project-context workflows.

---

# 52. FINAL INSTRUCTION

Begin by inspecting the existing workspace and the supplied source songbook.

Establish the product architecture.

Create low-fidelity wireframes.

Develop visual concepts within the selected Musician's Studio identity.

Build a responsive, high-fidelity interactive prototype of The Kingdom's Musician Ezer.

Verify the important musical calculations and user interactions.

Present the results through a convenient design review gallery.

Prioritise usability, musical accuracy, accessibility, spiritual purpose and long-term maintainability.

Stop at the end of Phase 1 and present the prototype for my review before proceeding to production development.
