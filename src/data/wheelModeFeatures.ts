/** Real tool behavior for differentiated wheels — must match shipped UI only. */
export const WHEEL_MODE_FEATURES: Record<string, string> = {
  "team-generator-wheel":
    "Paste participant names once to drive both the spin wheel (quick random pick) and balanced team generation. Split by number of teams or by people per team; the generator shuffles, deals names round-robin so team sizes stay within one person, can give every team a random two-word name, and Copy teams puts the result on your clipboard.",
  "secret-santa-wheel-generator":
    "Paste participants once to drive both the spin wheel (quick random draw) and full Secret Santa assignment mode with optional exclusion pairs. Each participant can get a private reveal link so they see only their match, and the whole set can be copied at once or downloaded as a CSV for a large exchange.",
  "random-number-wheel":
    "Set minimum and maximum; the wheel reloads those integers instantly when the range has 30 values or fewer. Toggle no-repeat to share one used pool between the quick-pick button and the spin wheel, drawn numbers leave both until reset. Wider ranges skip the wheel graphic and show a bold numeric result.",
  "random-student-picker":
    "Built for US classrooms: enable remove-after-pick so called-on students drop from the pool, review session history for subs, and switch to fullscreen classroom mode with large tap-to-spin controls for projectors.",
  "winner-picker-wheel":
    "Draw multiple giveaway winners from a pasted comment list, dedupe @handles, and copy a shareable proof link with timestamp you can post to Instagram or TikTok Stories after a live spin recording.",
  "coin-flip-wheel":
    "Flip a 3D coin by tapping it or pressing FLIP THE COIN (Spacebar works too). Upload local face images per side, enable match toss mode for cricket/football kickoffs, track a session journal, toggle Web Audio sound (off by default), weighted odds, streak/tally stats, multi-flip batches of up to 100 flips, rare ~1-in-6,000 edge landings, text-only result PNG download, and shareable proof links.",
  "alphabet-spinner-wheel":
    "Spin an A to Z alphabet letter wheel, switch between all 26 letters, the 5 vowels or the 21 consonants, and show them as capitals or lowercase. An exclude-letters panel removes letters already used in phonics drills, Scattergories, or spelling bees, plus projector fullscreen for smartboards.",
  "raffle-wheel":
    "Choose ticket-number mode, entrant-name mode, or prize-label mode (classic prize-wheel slices). Draw multiple winners without replacement and copy a timestamped proof link after your live draw.",
  "classroom-spinner":
    "Teacher hub with three tabs: student picker (remove-after-pick + history + spin wheel), balanced team generator (same roster pattern + spin wheel), and a countdown timer, all in one fullscreen smartboard layout.",
  "random-name-picker-wheel":
    "Name picker (digital hat draw) with remove-after-pick, session history, optional Name:weight entries that multiply slices, proof link, and streamer-mode controls.",
  "abcd-spin-wheel":
    "Sets the wheel to AB, ABC, ABCD or ABCDE for multiple-choice call-outs, optional remove-after-pick, projector fullscreen, and a session list of answers already called.",
  "should-i-text-him-wheel":
    "Context chips (casual / mixed signals / high emotion) swap the outcome pool, then a one-minute cooldown after each spin slows impulsive re-rolls.",
  "chinese-zodiac-wheel":
    "Chinese zodiac calculator: birth year, with optional month and day, gives the animal and element using Hong Kong Observatory Lunar New Year dates for 1901 to 2100, then pins that animal first on the wheel.",
  "self-care-wheel":
    "Spin the six areas of self-care (physical, psychological, emotional, spiritual, personal, professional), then spin 4 ideas for the area you landed on, or switch to quick-break filters: 5-minute, no-spend, evening, or movement prompts.",
  "pokemon-randomizer-wheel":
    "Challenge-pool filters (starters, types, nuzlocke-style rules, generation vibe) rebuild the wheel from rule labels rather than a static character list.",
  "outfit-picker-wheel":
    "Separate occasion (work / casual / date) and weather (any / rain / heat) toggles filter a tagged outfit dataset onto the wheel.",
  "random-hobby-generator-wheel":
    "Cost (any, free to start, free or small spend), place (indoors, outdoors) and company (on my own, with other people) filters rebuild the wheel from 30 tagged hobbies. After each spin, a first step for that hobby appears under the wheel.",
  "yes-or-no-wheel":
    "Editable Yes / No / Maybe weights rebuild slice sizes (and shown percentages), plus an optional Best of 3 run that reports the majority.",
  "dinner-picker-wheel":
    "A Breakfast, Lunch or Dinner choice comes first; Breakfast and Lunch each load 10 ideas (absorbing the old breakfast and lunch pages). Dinner adds cuisine, leftovers, delivery, cook-at-home, and fast-casual/chains chips, each with its own meal list (chains absorb the old fast-food page). Dinner with the Cuisine pool is on the wheel when the page opens.",
  "movie-picker-wheel":
    "Mood (any, cozy, horror) and length (any, short) filters rebuild a tagged dataset; Paste my watchlist drives slices from your titles. Horror absorbs the old horror-movie page.",
  "date-night-wheel":
    "Separate Where (anywhere / at home / go out) and Budget (any / budget / treat) filters rebuild a tagged plan dataset. Defaults own the full pool on load.",
  "zodiac-sign-wheel":
    "Month and day inputs highlight the matching Western sign and pin it first on the wheel (tropical dates; not a natal chart).",
  "random-country-wheel":
    "Region buttons load the 193 UN member states, all at once or by UN M49 region (Africa 54, Americas 35, Asia 47, Europe 43, Oceania 14), as a random set of 10 or 20 or the whole region, with Draw a new set. The result card shows each country's UN region and sub-region, an optional switch removes each country after it is picked, and a list keeps every pick.",
  "exercise-picker-wheel":
    "Each spin adds the move it lands on to a circuit (up to 12, optionally skipping repeats). An interval timer then runs the circuit with your own work and rest seconds and number of rounds, showing the current move, a large countdown and what comes next, with Pause, Reset timer and an optional beep. The wheel itself keeps Copy link, Bulk Add, Shuffle and Sort.",
  "truth-or-dare-spinner-online":
    "Classic (8 slices) or Truth or Dare only (2) wheels. Optional players in clockwise order: the page says who each result is for and who spins next after Pass to Left, Pass to Right or Skip. An optional switch suggests a prompt from 15 truths and 15 dares written for mixed ages, with no repeats until each list is used up. A turn log keeps every result.",
  "twister-spinner-online":
    "Limb chips put all 16 moves, hands only (8) or feet only (8) on the wheel. Optional player names rotate turns, the current call shows in large text with a color swatch, an optional switch reads each call aloud with the browser's speech voices, and a call log keeps every result.",
  "random-color-wheel":
    "Color set buttons put the 12 basic colors, the 7 rainbow colors (red to violet) or the 9 colors without black, white and brown on the wheel. Every slice in those sets is painted in the color it names, and a hex code added with Bulk Add, such as #FF5733, shows its exact shade.",
  "nfl-team-picker-wheel":
    "Buttons put all 32 NFL teams, the AFC or the NFC (16 each) or one of the 8 divisions (4 teams each) on the wheel. Slices show team nicknames; after each spin the result card gives the full team name, conference and division. Optional player names (up to 12) give each spin to the next player in turn, a switch removes each team once it is picked, and a log lists every pick.",
  "nba-team-picker-wheel":
    "Choose all 30 NBA teams, the Eastern or Western Conference (15 apiece) or a single one of the 6 divisions (5 apiece). Nicknames fill the slices and the full name, conference and division follow every spin. Up to 12 named players take turns, drawn teams can drop off the wheel, and every pick is logged.",
  "mlb-team-picker-wheel":
    "Buttons load all 30 MLB clubs, one league (American or National, 15 each) or one of the 6 divisions (5 each). After a spin the card names the full club with its league and division. Up to 12 players can take turns, picked clubs can leave the wheel, and a list keeps every pick.",
  "nhl-team-picker-wheel":
    "Put the whole 32-team NHL on the wheel, either conference (16 apiece) or a single division of 8. Each result card adds the full team name, conference and division. Name up to 12 players to rotate turns, drop drawn teams if you like, and keep a running log of picks.",
  "college-football-team-picker-wheel":
    "Spin all 138 FBS programs for 2026 or one conference, from the Big Ten (18) to the FBS Independents (2). Slices show school names; results add the nickname and conference. Up to 12 players take turns, chosen schools can be removed, and every pick is listed.",
  "soccer-team-picker-wheel":
    "Spin the 96 clubs of the Premier League, La Liga, Bundesliga, Serie A and Ligue 1 for 2026-27, or press one league. Results show the club and its league. Up to 12 players rotate, drawn clubs can drop off the wheel, and the picks are logged.",
};
