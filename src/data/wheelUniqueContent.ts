export type WheelUseCase = { heading: string; body: string };

export type WheelFaq = {
  question: string;
  answer: string;
  /**
   * Optional contextual link rendered as a closing sentence after the answer.
   * Visible page only: FAQPage JSON-LD keeps using `answer` alone, so the
   * structured data stays plain text.
   */
  link?: { href: string; label: string };
};

export type WheelUniqueContent = {
  directAnswer: string;
  useCases: WheelUseCase[];
  faqs: WheelFaq[];
  title: string;
  metaDescription: string;
  h1?: string;
  relatedWheels: { slug: string; anchor: string }[];
  /** Optional extra SSR/content blocks (e.g. buyer-intent sections). */
  supplementalSections?: WheelUseCase[];
  /** Optional step-by-step instructions; replaces the one-line "How to use" text from the CSV. */
  howToSteps?: string[];
};

export const WHEEL_UNIQUE_CONTENT: Record<string, WheelUniqueContent> = {
  "yes-or-no-wheel": {
    directAnswer:
      "A Yes or No Wheel settles binary dilemmas by landing on Yes, No, or Maybe instead of replaying the same mental loop. Hold your question in mind, tap Spin, and let the slice under the pointer become your answer. Each result is independent, so the wheel suits lunch votes, roommate chores, and low-stakes choices where momentum beats perfection.",
    title: "Yes or No Wheel, Maybe Slice Included",
    metaDescription:
      "Weighing a simple yes-or-no call? Spin for Yes, No, or Maybe in seconds and move on without another group chat debate.",
    useCases: [
      {
        heading: "Morning micro-decisions",
        body: "Turn the dilemma into a question with a yes or no answer, such as \"Do I take the earlier train?\", and set Maybe to 0 so there is no fence-sitting slice. One spin ends the loop so you can get on with your morning. The wheel does not know better than you; it simply stops the second-guessing.",
      },
      {
        heading: "Roommate chore standoffs",
        body: "Ask \"Is it my turn to take out the trash tonight?\" and agree on the rule before anyone spins: Yes means the person who asked does it, No means the other person does. Settling the rule first matters, because a result nobody agreed to honour is just another argument.",
      },
      {
        heading: "Group lunch votes",
        body: "Offer one restaurant at a time as a yes or no question. A Yes ends the debate; a No moves the group on to the next option. To let the first suggestion win a little more often, set Yes 3, No 2 and Maybe 0, which gives Yes a 60% chance.",
      },
      {
        heading: "Creative permission slips",
        body: "Writers and artists spin before deleting a paragraph or posting a draft, turning perfectionism into a quick ritual instead of a stall. If the answer makes you wince, that reaction is useful information too.",
      },
      {
        heading: "Teaching basic probability",
        body: "Ask a class to predict how often Yes will come up in ten spins, then compare the result with the percentages shown under \"On the wheel now\". Short runs rarely match those percentages exactly, which makes a good starting point for talking about why small samples look uneven.",
      },
    ],
    howToSteps: [
      "Decide on a question you can answer with yes or no, and agree what each answer will mean before you spin. The wheel does not store questions, so nothing you think or write about the dilemma is saved.",
      "Set the odds. The defaults are Yes 2, No 2 and Maybe 1, which puts five slices on the wheel: 40% Yes, 40% No and 20% Maybe. Each weight can be any whole number from 0 to 10, and a weight of 0 removes that answer, so Maybe 0 gives a strict Yes or No wheel.",
      "Check the \"On the wheel now\" list under the weights. It shows how many slices each answer has and its percentage chance before you spin.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set anywhere from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is your answer.",
      "For a tie-breaker, switch on Best of 3. The page keeps your last three results and reports the majority, or \"tie\" if all three answers are different. Use Reset run when you start a new question.",
    ],
    supplementalSections: [
      {
        heading: "How the weights change your odds",
        body: "Every answer gets as many equal slices as its weight, and your chance of landing on an answer is its slices divided by the total number of slices. Yes 2, No 2 and Maybe 1 makes five slices, so 40%, 40% and 20%. Yes 3, No 1 and Maybe 0 makes four slices, so Yes has a 75% chance and No 25%. Yes 1, No 1 and Maybe 0 makes two equal slices, a plain 50/50 choice. The percentages shown on the page are rounded to whole numbers, and the wheel never has fewer than two slices.",
      },
      {
        heading: "Worked example: Best of 3 with the default weights",
        body: "With the default weights each spin gives Yes 40%, No 40% and Maybe 20%. Over three spins, Yes wins the majority 35.2% of the time, No wins it 35.2% of the time, and Maybe wins it 10.4% of the time. In the remaining 19.2% of runs you get one Yes, one No and one Maybe, which the page reports as a tie. If you want Best of 3 to give a clear winner every time, set Maybe to 0: with only two possible answers, three spins always produce a majority.",
      },
      {
        heading: "How each spin is decided",
        body: "As soon as you press spin, your browser's cryptographic random number generator, crypto.getRandomValues, determines the stopping rotation, with Math.random used only as a fallback on browsers that lack it. The animation is that rotation playing out, so what you watch is the actual selection, not a decoration layered over one already made. The spin timer only changes how long the spin takes, and earlier results never influence the next one. Our How Randomness Works page and the spin wheel fairness study cover the method in more depth.",
      },
      {
        heading: "When a Yes or No wheel is the wrong tool",
        body: "Use it for low-stakes choices where either answer would be fine. Medical, legal, financial and safety decisions deserve real advice. A simple test: if you would be upset by one of the answers, do not spin, because you already know which result you are hoping for.",
      },
    ],
    faqs: [
      {
        question: "Does the Yes or No Wheel include Maybe?",
        answer:
          "Yes. Default weights are Yes 2, No 2, and Maybe 1, so Maybe is on the wheel with a smaller slice. Set Maybe weight to 0 to run a strict Yes/No spin.",
      },
      {
        question: "How do the Yes / No / Maybe weights work?",
        answer:
          "Each weight, from 0 to 10, is how many equal slices that answer gets. Yes 3 and No 1 means Yes has three times the chance of No. The On the wheel now list shows slice counts and percentages before you spin.",
      },
      {
        question: "Is the wheel biased towards Yes?",
        answer:
          "No. With the default weights Yes and No each take 40% of the wheel and Maybe takes 20%. Any bias is one you set yourself with the weights.",
      },
      {
        question: "What is Best of 3?",
        answer:
          "Turn on Best of 3 to keep your last three results and show the majority. Switching it on or off clears the run, and the Reset run button clears it too.",
      },
      {
        question: "Why did Best of 3 say tie?",
        answer:
          "A tie appears only when the three results are all different: one Yes, one No and one Maybe. With the default weights that happens in about 19% of runs. Set Maybe to 0 and a tie becomes impossible.",
      },
      {
        question: "Should I type my question on the wheel?",
        answer:
          "You do not have to, the wheel does not store questions. Many people silently hold the dilemma in mind, spin, and treat the landing slice as the nudge they needed.",
      },
      {
        question: "Is every spin independent?",
        answer:
          "Yes. Each spin uses fresh randomness from your browser's random number generator. Prior results do not change the odds of the next landing, so a streak of No answers does not mean Yes is due.",
      },
      {
        question: "Can couples use this for date-night choices?",
        answer:
          "Yes. Phrase the choice as a question such as \"Do we order Thai tonight?\" and spin once, or rename the entries in the list under the wheel. Your edits to that list stay until you change a weight, which rebuilds the wheel. Agree to honour the outcome before you spin.",
      },
      {
        question: "Is this a yes or no oracle?",
        answer:
          "It works like one in that you ask a question and get Yes, No or Maybe, but the answer is random, drawn by your browser's random number generator. It is not a reading, a prediction or a sign of anything, so use it for small choices and for fun.",
      },
      {
        question: "Will this replace professional advice?",
        answer:
          "No. The wheel is entertainment for everyday choices. Medical, legal, or financial decisions still belong with qualified professionals, not a spinner.",
      },
    ],
    relatedWheels: [
      { slug: "coin-flip-wheel", anchor: "Heads-or-tails coin flip" },
      { slug: "should-i-text-him-wheel", anchor: "Should I text him spinner" },
      { slug: "dinner-picker-wheel", anchor: "Tonight's dinner picker" },
      { slug: "date-night-wheel", anchor: "Couples date night wheel" },
      { slug: "abcd-spin-wheel", anchor: "Multiple-choice ABCD wheel" },
      { slug: "random-day-picker-wheel", anchor: "Random day picker" },
    ],
  },

  "breakfast-picker-wheel": {
    directAnswer:
      "The Breakfast Picker Wheel holds ten everyday breakfasts, from a two minute bowl of yogurt to a cooked omelette, and lands on one so the first decision of the day is made for you. Delete whatever you have no ingredients for before spinning, or replace the list entirely with what is actually in your kitchen. Shift workers use it at odd hours, parents use it to stop the same cereal appearing every morning, and anyone cooking for one uses it to break a three meal rotation.",
    title: "Breakfast Picker Wheel, What to Eat for Breakfast",
    metaDescription:
      "Spin the Breakfast Picker Wheel for a random breakfast idea. Ten real options from quick to cooked, or paste your own list. Free, no signup.",
    useCases: [
      {
        heading: "Weekday mornings on a clock",
        body: "Spin while the kettle boils and start on whatever lands, instead of spending five minutes deciding and then eating toast anyway.",
      },
      {
        heading: "Breaking a cereal rut",
        body: "Delete the option you have eaten three days running, then spin. The wheel can only offer what is left, so the rotation widens by itself.",
      },
      {
        heading: "Cooking for children",
        body: "Let a child spin and accept the result. The wheel, rather than a parent, becomes the one who chose, which removes the negotiation.",
      },
      {
        heading: "Shift work and odd hours",
        body: "Nothing here is tied to a clock, so a breakfast at 4pm after a night shift works exactly the same as one at 7am.",
      },
      {
        heading: "Shopping from the result",
        body: "Spin a few times the night before, note what comes up, and buy for those instead of browsing the aisles without a plan.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default breakfasts: Pancakes, Scrambled eggs on toast, Overnight oats, Yogurt and fruit, Breakfast burrito, Avocado toast, Porridge, Bagel with cream cheese, Omelette and Smoothie bowl.",
      "Delete anything you do not have the ingredients for, so the wheel can only land on something you can actually make.",
      "Press SPIN THE WHEEL. The breakfast under the pointer when it stops is the one to make.",
      "Want the whole week decided at once? Spin, write the result down, delete that option, and spin again, so no breakfast repeats until you reset.",
      "Cooking from your own shelves instead? Replace the entries list with your own breakfasts before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "What are the odds of landing on a specific breakfast?",
        answer:
          "With the default 10 breakfasts, each has an equal 1 in 10 chance, 10%, because every slice is the same size. Deleting options you cannot make raises the odds on everything still on the wheel, so a list trimmed to 4 gives each remaining breakfast a 25% chance.",
      },
      {
        question: "Can I add my own breakfasts?",
        answer:
          "Yes. Edit any slice or paste a new list into the entries panel under the wheel, and the wheel rebuilds from your options rather than the defaults.",
      },
      {
        question: "Are the defaults quick or do they need cooking?",
        answer:
          "Both, deliberately. Yogurt and fruit, overnight oats and a bagel need no cooking at all, while pancakes, an omelette and scrambled eggs do. Mixing them means the wheel sometimes asks for five minutes and sometimes fifteen, which is closer to how real mornings vary.",
      },
      {
        question: "Does it account for allergies or diets?",
        answer:
          "It has no dietary filter and no ingredient data, so it cannot know what you avoid. The practical approach is to delete anything unsuitable once, before the first spin, and the wheel will never offer it for the rest of that visit.",
      },
      {
        question: "Does it remember my edited list?",
        answer:
          "No. Edits last only for the current visit. Reload the page and the original 10 defaults come back, so a list you want to keep is worth writing down elsewhere.",
      },
      {
        question: "Can it plan more than one morning?",
        answer:
          "Only by spinning more than once. It gives one breakfast per spin and has no weekly planner of its own, so building a week means spinning repeatedly and deleting each result as you record it.",
      },
    ],
    supplementalSections: [
      {
        heading: "The ten defaults, and why they are mixed",
        body: "All 10 breakfasts sit on equal slices, each a 1 in 10 chance. The list is split roughly between breakfasts that need no cooking (yogurt and fruit, overnight oats, a bagel, avocado toast, a smoothie bowl) and ones that do (pancakes, scrambled eggs, an omelette, a breakfast burrito, porridge). That balance is the point: a wheel of only quick options would never suggest cooking, and a wheel of only cooked ones would be useless on a weekday.",
      },
      {
        heading: "How the breakfast is chosen",
        body: "The outcome is settled the moment you press spin, not while the wheel is still turning. Your browser's cryptographic random number generator, crypto.getRandomValues, picks the slice immediately, and the animation afterwards only reveals what was already chosen; a browser without that API falls back to Math.random. Every breakfast carries identical weight, so a favourite is never quietly more likely, and yesterday's result has no bearing on today's. The How Randomness Works page sets out the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It holds no recipes, no nutrition information, no calorie counts and no ingredient list, so it names a breakfast and leaves the cooking to you. It also cannot see what is in your kitchen, which is why deleting unavailable options before the first spin matters more here than on most wheels. Any list you paste in lasts for this visit only.",
      },
    ],
    relatedWheels: [
      { slug: "lunch-picker-wheel", anchor: "Lunch ideas wheel" },
      { slug: "dinner-picker-wheel", anchor: "Dinner picker wheel" },
      { slug: "self-care-wheel", anchor: "Morning self-care picker" },
      { slug: "exercise-picker-wheel", anchor: "Morning workout picker" },
      { slug: "random-hobby-generator-wheel", anchor: "Weekend hobby wheel" },
      { slug: "yes-or-no-wheel", anchor: "Quick yes or no call" },
    ],
  },

  "lunch-picker-wheel": {
    directAnswer:
      "The Lunch Picker Wheel carries ten realistic lunches that span what you packed, what is left over and what you would buy out, then picks one so a short break is not spent deciding. Trim the list to what is genuinely available today and spin. Office workers use it to stop defaulting to the same meal deal, people working from home use it to find the leftovers they forgot, and anyone with a half hour break uses it to get the decision out of the way early.",
    title: "Lunch Picker Wheel, What Should I Eat for Lunch",
    metaDescription:
      "Spin the Lunch Picker Wheel for a random lunch idea. Ten real options covering packed, leftovers and bought lunches, or paste your own. Free.",
    useCases: [
      {
        heading: "Short breaks",
        body: "Spin at the start of the break rather than the middle of it, so the time goes on eating instead of scrolling a delivery app.",
      },
      {
        heading: "Using up leftovers",
        body: "Last night leftovers sits on the wheel as a real option, which is usually the thing people forget they have until it has gone off.",
      },
      {
        heading: "Office groups who cannot agree",
        body: "Spin once on a shared screen and take the result as settled, which is faster than a group thread where nobody wants to choose first.",
      },
      {
        heading: "Cutting back on bought lunches",
        body: "Delete the meal deal and the bought options entirely, and the wheel can only land on something already in the house.",
      },
      {
        heading: "Packing the night before",
        body: "Spin in the evening and pack whatever comes up, so the morning involves no decision at all.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default lunches: Sandwich and crisps, Chicken salad, Last night leftovers, Soup and a roll, Rice bowl, Wrap, Pasta salad, Instant ramen, Jacket potato and Supermarket meal deal.",
      "Delete anything that is not genuinely available today, for example the leftovers slice if there are none.",
      "Press SPIN THE WHEEL. The lunch under the pointer when it stops is the one to go with.",
      "Trying to spend less? Remove every bought option first, so the wheel can only choose from food you already have.",
      "Prefer your own list? Replace the entries under the wheel with your usual lunches before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "What are the odds of landing on a specific lunch?",
        answer:
          "With the default 10 lunches, each has an equal 1 in 10 chance, 10%, since every slice is the same size. Removing options changes that immediately: cut the list to 5 and each remaining lunch carries a 20% chance.",
      },
      {
        question: "Why are bought lunches mixed in with packed ones?",
        answer:
          "Because a real lunch decision usually spans all three categories at once. The defaults deliberately mix packed food, leftovers and things you would buy, so the wheel reflects the actual choice rather than an idealised one. Delete a whole category if you only want one of them.",
      },
      {
        question: "Can I use it for a group lunch?",
        answer:
          "Yes, though it picks a dish rather than a venue. Replace the slices with the places your group is willing to go, then spin once and treat it as decided.",
      },
      {
        question: "Does it know what is in my fridge?",
        answer:
          "No. It has no ingredient data and cannot check what you have, which is why the second step is deleting anything unavailable. Once removed, an option cannot come up for the rest of the visit.",
      },
      {
        question: "Does it save my list between days?",
        answer:
          "No. Any edit lasts only for the current visit, and reloading restores the original 10 defaults. A list you want every day is worth keeping in a note and pasting back in.",
      },
      {
        question: "Can it pick lunches for the whole week?",
        answer:
          "Only one per spin. For five different lunches, spin and delete each result as it comes up, which forces five distinct answers rather than the same one twice.",
      },
    ],
    supplementalSections: [
      {
        heading: "Three kinds of lunch on one wheel",
        body: "The 10 defaults are equal slices at 1 in 10 each, and they split across three situations on purpose: food you packed (sandwich, pasta salad, wrap, chicken salad), food already cooked (last night leftovers, soup, jacket potato, rice bowl), and food you would buy or make instantly (instant ramen, supermarket meal deal). Most lunch wheels pick one of those worlds and ignore the other two, which makes them useless on the days you are in a different one.",
      },
      {
        heading: "How the pick is settled",
        body: "Pressing spin hands the decision straight to crypto.getRandomValues, the browser's cryptographic random number generator, which commits to a slice before the wheel has finished moving; Math.random stands in only where that API is unavailable. Each lunch holds the same share of the wheel, so nothing is weighted toward the cheap options or the quick ones unless you change the list yourself. The full explanation lives on the How Randomness Works page.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It does not order food, check prices, read a menu or know what is near you, and it has no nutrition data of any kind. It names one lunch from the list in front of it. Edits and pasted lists hold for the current visit only, so the defaults return on reload.",
      },
    ],
    relatedWheels: [
      { slug: "breakfast-picker-wheel", anchor: "Breakfast ideas wheel" },
      { slug: "dinner-picker-wheel", anchor: "Dinner picker wheel" },
      { slug: "self-care-wheel", anchor: "Break time self-care" },
      { slug: "exercise-picker-wheel", anchor: "Lunch break workout" },
      { slug: "coin-flip-wheel", anchor: "Two way coin flip" },
      { slug: "yes-or-no-wheel", anchor: "Quick yes or no call" },
    ],
  },

  "dinner-picker-wheel": {
    directAnswer:
      "What should I eat for dinner? Spin this food wheel and it picks for you in seconds. It opens with 8 cuisines, and chips swap in leftovers, delivery, cook at home or fast-casual chain ideas, with 10 more each for breakfast and lunch. Swap in the meals your household actually eats, spin once, and cook or order whatever lands.",
    title: "What Should I Eat for Dinner? Food Wheel Spinner",
    h1: "What Should I Eat for Dinner? Food Wheel Spinner",
    metaDescription:
      "What should I eat for dinner? Spin a food wheel of cuisines, leftovers, delivery or home cooking ideas, or switch it to breakfast or lunch.",
    useCases: [
      {
        heading: "Weeknight family meals",
        body: "Open the entries list (it is expanded by default on this page), replace the preset names with six dinners the whole family accepts, and spin each evening. Your edits stay until you switch to a different filter chip, so keep the list you like before you explore the others.",
      },
      {
        heading: "Roommate cooking rotation",
        body: "Type each roommate's signature dish as a slice; whoever's meal lands cooks while the others set the table. Agree before the first spin whether a dish can repeat two nights in a row.",
      },
      {
        heading: "Meal-prep variety",
        body: "Pick the Cook at home chip for six ready-made ideas such as Sheet-pan veggies and protein or One-pot pasta. Spin four times on Sunday and write down the four results so prep covers four distinct dinners.",
      },
      {
        heading: "Dietary reset weeks",
        body: "Replace the preset names with only the meals that fit your plan, such as Mediterranean, vegetarian or low-sodium options, so the randomness stays inside your nutrition goals.",
      },
      {
        heading: "Using up what is in the fridge",
        body: "The Leftovers chip loads six ideas, from Fried rice with leftovers to Clean-out-fridge omelet. Spin when you would otherwise order delivery, and cook whichever slice comes up.",
      },
    ],
    howToSteps: [
      "Choose a meal: Breakfast, Lunch or Dinner (the default). For dinner, then choose a filter chip: Cuisine (the default), Leftovers, Delivery, Cook at home, or Fast-casual / chains. Each chip loads its own list of meal ideas onto the wheel.",
      "Read \"On the wheel now\" under the chips to see the exact list and how many options it holds.",
      "Optional: edit the names in the entries list under the wheel, for example to the six dinners your household actually eats. Your edits stay until you switch to another chip, which loads that chip's list again.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is tonight's dinner.",
      "Agree on a rule before you spin, such as one re-spin allowed or none. Then cook, order or heat up whatever the wheel picked.",
    ],
    supplementalSections: [
      {
        heading: "What is on each wheel",
        body: "Cuisine has 8 options: Italian pasta, Mexican tacos, Thai curry, Japanese bowls, Indian dal and rice, Mediterranean mezze, Chinese stir-fry and American comfort food. Leftovers, Delivery, Cook at home and Fast-casual / chains each have 6. That means each Cuisine option has a 1 in 8 chance (12.5%) and every option on the other four dinner wheels has a 1 in 6 chance (about 16.7%) on every spin. Breakfast and Lunch each hold 10, so each idea there is a 1 in 10 chance (10%). Breakfast runs from Pancakes and Overnight oats to an Omelette and a Smoothie bowl; Lunch from Sandwich and crisps and Soup and a roll to a Jacket potato and a Supermarket meal deal.",
      },
      {
        heading: "How to make the odds your own",
        body: "Every slice is the same size, so the way to favour a meal is to list it more than once. Typing the same dinner on two of six slices gives it a 2 in 6 chance, about 33%. To cut a meal out, press Remove beside its name in the entries list, or press Deactivate to keep it in the list without putting it on the wheel. Keep the list short: with more than about a dozen slices the labels get hard to read on a phone.",
      },
      {
        heading: "How each spin is decided",
        body: "Your browser's cryptographic random number generator, crypto.getRandomValues, picks the stopping rotation the moment you press spin; Math.random only steps in as a fallback on browsers that lack that API. What you see animate is that number playing out, not a separate decision happening behind the scenes. Every dinner option sits in an equal-sized slice, so the order you typed them in has no effect on the odds, and finishing one spin does not influence the next. The full mechanism is documented on our How Randomness Works page.",
      },
      {
        heading: "What this wheel does not do",
        body: "It does not know allergies, dietary needs, what is in your fridge or what anyone dislikes. The preset ideas are generic, so remove anything that is unsafe or unsuitable for your household before you spin.",
      },
    ],
    faqs: [
      {
        question: "What should I eat for dinner tonight?",
        answer:
          "Spin the wheel and go with the slice it lands on. If no cuisine appeals, press Leftovers to use up what is already in the fridge, or Delivery if nobody wants to cook. The wheel only suggests ideas: it does not know allergies or what you have at home, so remove anything unsuitable before you spin.",
      },
      {
        question: "What do the dinner filter chips change?",
        answer:
          "First pick Breakfast, Lunch or Dinner. Breakfast and Lunch each load 10 ideas. Under Dinner, Cuisine, Leftovers, Delivery, Cook at home, and Fast-casual / chains each load a different list: 8 options for Cuisine and 6 for each of the others. Dinner with Cuisine is selected when the page opens.",
      },
      {
        question: "Where did the fast-food wheel go?",
        answer:
          "It redirects here. Use the Fast-casual / chains chip for burger, pizza, chicken sandwich, taco, sandwich shop and coffee-plus-bakery picks.",
      },
      {
        question: "Where did the breakfast and lunch wheels go?",
        answer:
          "They redirect here and open with the matching meal already selected. The Breakfast and Lunch chips hold the same 10 ideas each of those pages had.",
      },
      {
        question: "What if someone hates the result?",
        answer:
          "Agree on a one-respin rule before spinning, or remove disliked options so the wheel only shows meals everyone accepts. Edits to the entries list stay until you switch chips.",
      },
      {
        question: "Are all options equally likely?",
        answer:
          "Yes. Every slice is the same size, so each option has the same chance. With the Cuisine chip that is 1 in 8, with the other dinner chips 1 in 6, and with Breakfast or Lunch 1 in 10. To favour a meal, list it on more than one slice.",
      },
      {
        question: "How many dinner options fit?",
        answer:
          "The page has no fixed limit, but the entries list shows 10 names per page, and the wheel gets hard to read with more than about a dozen slices. A weekly list of 6 to 8 meals works well.",
      },
      {
        question: "What should I eat for lunch?",
        answer:
          "Press Lunch and spin. It holds 10 ideas, from a rice bowl or wrap to a supermarket meal deal, so each has a 1 in 10 chance. Edit the entries to the lunches you can actually get nearby and spin at noon.",
      },
    ],
    relatedWheels: [
      { slug: "outfit-picker-wheel", anchor: "Morning outfit picker" },
      { slug: "date-night-wheel", anchor: "Date night activity picker" },
      { slug: "random-country-wheel", anchor: "Random country for a world-food night" },
      { slug: "self-care-wheel", anchor: "Self-care activity wheel" },
      { slug: "coin-flip-wheel", anchor: "Coin flip for who cooks" },
      { slug: "movie-picker-wheel", anchor: "Post-dinner movie picker" },
    ],
  },

  "movie-picker-wheel": {
    directAnswer:
      "Stuck on what movie to watch? The Movie Picker Wheel answers in one spin. It picks from 20 genre and format ideas, filtered by mood (Any, Cozy, Horror / thriller) and length (Any, Short), or from your own watchlist once you paste the titles in. Couples end veto wars, friend groups settle watch-party picks, and solo viewers stop scrolling and press play.",
    title: "What Movie Should I Watch? Movie Picker Wheel",
    h1: "What Movie Should I Watch? Movie Picker Wheel",
    metaDescription:
      "What movie should I watch? Spin 20 genre ideas filtered by mood and length, or paste your own watchlist and let the wheel pick which title plays first.",
    useCases: [
      {
        heading: "Friday family movie night",
        body: "Choose Cozy, which leaves 9 gentle options such as Family adventure, Gentle animation and Feel-good comedy. Or press Paste my watchlist, let everyone add a title, and let the wheel decide which one opens first.",
      },
      {
        heading: "Genre roulette dates",
        body: "Couples who never agree on horror versus comedy can start from Any mood, which puts all 20 genre and format ideas on the wheel, including horror ones. Agree before spinning that the result stands, then dress the couch accordingly.",
      },
      {
        heading: "Film club rotations",
        body: "Paste the member-nominated titles, one per line, and spin so nobody hosts twice in a row unless the wheel says so. Remove each title once it has been watched.",
      },
      {
        heading: "Short on time",
        body: "Pick Short to keep only options that fit a quick evening: Animated pick, Stand-up special, Under 100 minutes, Two short episodes instead and similar. Combined with Cozy, that leaves 4 options.",
      },
      {
        heading: "Content creator challenges",
        body: "Reviewers spin a random genre each week, forcing fresh takes outside their comfort-watch list. Note the genre first, then pick a title that fits it.",
      },
    ],
    howToSteps: [
      "Choose a mood: Any mood, Cozy, or Horror / thriller. Any mood shows every option on the list, including the horror ones.",
      "Choose a length: Any length or Short. The wheel rebuilds immediately, and \"On the wheel now\" shows the exact options and how many there are.",
      "Or switch to your own list: press Paste my watchlist and type or paste at least two titles, one per line. Those titles become the slices. If you have fewer than two, the wheel shows two reminder slices instead.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is tonight's pick.",
      "The wheel only chooses; it does not stream anything. Open your streaming app or library and play the title or a film that fits the genre.",
    ],
    supplementalSections: [
      {
        heading: "How many options each filter leaves",
        body: "The wheel is built from a list of 20 genre and format ideas, each tagged with a mood and a length. Counts for mood and length: Any mood and Any length 20, Any mood and Short 7, Cozy and Any length 9, Cozy and Short 4, Horror / thriller and Any length 7, Horror / thriller and Short 2. Any mood means no mood filter, so horror ideas appear in that pool. Pick Cozy if you want to be sure no horror comes up.",
      },
      {
        heading: "How to weight a favourite",
        body: "Every slice is the same size, so the way to favour a title or genre is to list it more than once in your watchlist. Typing the same title on two of eight slices gives it a 2 in 8 chance, 25%, instead of 1 in 8, 12.5%. Removing a title takes it out of the draw entirely.",
      },
      {
        heading: "How each spin is decided",
        body: "The instant you hit spin, your browser's built-in cryptographic generator, crypto.getRandomValues, determines how far the wheel turns; Math.random is only a backup on browsers missing that API. The spin you watch is the real selection running, not a visual effect layered on top of an already-made choice. Every title on the wheel occupies an equal slice, so genre or runtime never tilts the odds, and one spin carries no memory into the next. See our How Randomness Works page for the full breakdown.",
      },
      {
        heading: "What this wheel does not do",
        body: "It does not know your streaming catalogue, ratings or age guidance. The preset slices are broad genre and format ideas, not specific films, so check suitability for children yourself before you press play.",
      },
    ],
    faqs: [
      {
        question: "How do mood and length filters work?",
        answer:
          "Mood (Any, Cozy, Horror / thriller) and length (Any, Short) rebuild the wheel from a list of 20 tagged genre and format ideas. Any mood and Any length shows all 20, and the page shows how many options are on the wheel.",
      },
      {
        question: "Does Any mood include horror?",
        answer:
          "Yes. Any mood is the same as no mood filter, so horror ideas can appear. Choose Cozy to keep them off the wheel.",
      },
      {
        question: "Can I paste Netflix titles directly?",
        answer:
          "Yes. Choose Paste my watchlist and enter at least two titles, one per line. Those titles become the slices.",
      },
      {
        question: "Does the wheel stream movies?",
        answer:
          "No. It only selects a title or genre, you still open your streaming app or library to watch.",
      },
      {
        question: "Does it suggest specific movie titles?",
        answer:
          "Not on its own. The built-in slices are 20 kinds of film, such as Feel-good comedy or Creature feature, not named titles. For a random movie picker that lands on an actual film, press Paste my watchlist and enter the titles you are choosing between, one per line.",
      },
      {
        question: "What if we land on something we already saw?",
        answer:
          "Remove watched titles from your watchlist after each spin, or keep a list of unwatched options only.",
      },
      {
        question: "Is re-spinning fair for picky groups?",
        answer:
          "Set a house rule: one spin counts unless everyone agrees to respin. That keeps the tool decisive instead of endless.",
      },
      {
        question: "Can I weight favorites?",
        answer:
          "Yes. Write a title or genre on more than one slice to increase its odds without excluding the other choices.",
      },
    ],
    relatedWheels: [
      { slug: "date-night-wheel", anchor: "Date night plan spinner" },
      { slug: "family-game-night-picker-wheel", anchor: "Family game night picker" },
      { slug: "dinner-picker-wheel", anchor: "Dinner before the movie" },
      { slug: "yes-or-no-wheel", anchor: "Yes-or-no watch decision" },
      { slug: "bedtime-story-picker-wheel", anchor: "Bedtime story picker" },
    ],
  },

  "should-i-text-him-wheel": {
    directAnswer:
      "The Should I Text Him Wheel swaps curated outcome sets with context chips (casual, mixed signals, high emotion), then starts a one-minute cooldown after each spin so you cannot rapid-fire re-rolls when emotions run hot.",
    title: "Should I Text Him Wheel, End the Draft Loop",
    metaDescription:
      "Should I text him? Spin for a next step instead of a plain yes or no, like Send a short hello or Wait until tomorrow. A one-minute cooldown stops re-spins.",
    useCases: [
      { heading: "Post-first-date anxiety", body: "Pick Casual. Its six outcomes mix light contact (send a short hello, react to their story first, ask one low-stakes question) with holding back (wait until tomorrow, draft it but do not send, leave it for now). Half the wheel says go and half says wait, so the spin works as a nudge to stop circling rather than as a verdict." },
      { heading: "Mixed signals nights", body: "Mixed signals loads: send a clarifying question, wait for them to reply first, call instead of texting, delete the draft, text a friend for a sanity check, and sleep on it. Only two of the six involve contacting them (a clarifying question or a call); the rest slow things down or bring in a second opinion." },
      { heading: "High emotion spirals", body: "None of the six High emotion outcomes tells you to send a message: do not text tonight, delete the draft, journal first then decide, wait 24 hours, mute the thread temporarily, or talk in person later. That is deliberate. Strong feelings are the worst moment to hit send, and the one-minute cooldown makes rapid re-spinning harder." },
      { heading: "Friend interventions", body: "Pass the phone, pick the context together, and agree to honour one spin plus the cooldown. Agreeing the rule before the spin matters more than the result itself." },
      { heading: "Drafting before you spin", body: "Write the message in your notes app first, then spin. If the wheel says wait or delete the draft, you still have the wording ready for tomorrow and you have not sent anything you might regret." },
    ],
    howToSteps: [
      "Choose the context that matches how you feel: Casual, Mixed signals or High emotion. Each one loads its own six outcomes onto the wheel, listed under \"On the wheel now\".",
      "Read the six outcomes before you spin and decide that you will take the result seriously for a few minutes. If you already know you will ignore any answer you do not like, it is better not to spin.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is your outcome.",
      "Wait out the cooldown. After a spin the wheel dims and a counter reads \"Cooldown: Ns before the next spin\", counting down from 60 seconds. It is a speed bump against re-rolling until you get the answer you wanted, not a hard lock: reloading the page resets it.",
      "Do the one thing the result says, or nothing at all. If you want different wording, edit the entries list under the wheel; your edits stay until you pick a different context.",
    ],
    supplementalSections: [
      {
        heading: "What is on each wheel",
        body: "Casual: send a short hello, wait until tomorrow, react to their story first, draft it but do not send yet, ask one low-stakes question, leave it for now. Mixed signals: send a clarifying question, wait for them to reply first, call instead of texting, delete the draft, text a friend for a sanity check, sleep on it. High emotion: do not text tonight, delete the draft, journal first then decide, wait 24 hours, mute the thread temporarily, talk in person later. Each wheel has six equal slices, so every outcome has a 1 in 6 chance, about 16.7%. Delete the draft appears in both Mixed signals and High emotion.",
      },
      {
        heading: "How each spin is decided",
        body: "Pressing spin hands the decision to your browser's cryptographic random number generator, crypto.getRandomValues, with Math.random used only if that API is not available. The wheel's animation is the outcome unfolding in real time, not a show staged after the real pick already happened. Every option on a given wheel sits in an equal slice, so the odds hold steady no matter how many times you spin, and whatever landed last time has zero pull on what lands next. Read the full mechanism on our How Randomness Works page.",
      },
      {
        heading: "What this wheel is for, and what it is not",
        body: "It interrupts rumination: it gives you a small, low-stakes reason to stop re-reading a thread and do something else. It is not relationship advice and it cannot tell you how the other person feels. If the situation involves pressure, threats, stalking or you feel unsafe, do not use a wheel; talk to someone you trust or a local support service.",
      },
    ],
    faqs: [
      { question: "What do the context chips change?", answer: "Each chip loads a different curated set of six outcomes (Casual, Mixed signals, or High emotion) onto the wheel before you spin. The outcomes for each chip are listed under \"On the wheel now\"." },
      { question: "What is the cooldown?", answer: "After a spin, the wheel dims and a 60-second countdown runs before you can spin again, so impulsive re-rolls are harder when feelings are loud. It is a speed bump rather than a hard lock, and reloading the page resets it." },
      { question: "Does the wheel ever tell me to send a message?", answer: "Sometimes, depending on the context. Casual includes three outcomes that involve messaging them, Mixed signals includes two (a clarifying question or a call), and High emotion includes none that involve sending a message; its only contact outcome is talking in person later." },
      { question: "Is every outcome equally likely?", answer: "Yes. Each context has six equal slices, so every outcome has a 1 in 6 chance on each spin, and earlier spins never change the odds." },
      { question: "Is this relationship advice?", answer: "No. It is a playful randomizer that interrupts rumination. Trust your boundaries and context." },
      { question: "Can I use it for someone other than him?", answer: "Yes. The outcomes are not gendered, so the wheel works for any person you are deciding whether to text." },
      { question: "Can I rename slices?", answer: "Yes. Edit labels in the entries list after a context loads if you want different wording. Your edits stay until you choose another context." },
    ],
    relatedWheels: [
      { slug: "yes-or-no-wheel", anchor: "Binary yes-or-no wheel" },
      { slug: "date-night-wheel", anchor: "Date night idea wheel" },
      { slug: "outfit-picker-wheel", anchor: "Outfit picker for date night" },
      { slug: "coin-flip-wheel", anchor: "Fifty-fifty coin flip" },
      { slug: "self-care-wheel", anchor: "Self-care instead of texting" },
      { slug: "movie-picker-wheel", anchor: "Stay-in movie night" },
    ],
  },

  "outfit-picker-wheel": {
    directAnswer:
      "This random outfit generator filters a tagged list of outfit ideas with separate occasion and weather toggles. Choose work, casual, or date, then any weather, rain, or heat. The wheel rebuilds to matching looks so mornings stop in one spin.",
    title: "Random Outfit Generator, What Should I Wear Today?",
    h1: "Random Outfit Generator, What Should I Wear Today?",
    metaDescription:
      "Random outfit generator and outfit picker wheel: choose work, casual or date and the weather, then spin to decide what to wear today or tomorrow.",
    useCases: [
      { heading: "Rainy commute mornings", body: "Pick Work and Rain. Eight looks stay on the wheel, including Waterproof shell + jeans and Trench + boots, along with the work outfits that are tagged for any weather. Spin once and the question of what to wear is settled before the umbrella hunt starts." },
      { heading: "Hot weekend plans", body: "Casual and Heat leaves 12 looks, from Tee + jeans and Linen shirt + shorts to Tank + wide pants. The pool drops anything tagged only for rain, so you are not offered a trench coat on a hot day." },
      { heading: "Date night packing", body: "Date with Any weather shows 13 looks, from Nice jeans + statement top to Simple dress + jacket. If you already know the forecast, narrow it: Date and Rain keeps 9 looks, Date and Heat keeps 11." },
      { heading: "Capsule closet days", body: "Replace the preset names with your own clothes in the entries list under the wheel. Your edits stay until you change a filter, so a small wardrobe can still produce a different combination each morning." },
      { heading: "Mornings you are short on time", body: "Set a rule before you spin: you wear what the wheel picks unless it is clearly unsuitable for the day, and you may re-spin once. The point is to remove ten minutes of deliberating, not to find the perfect outfit." },
    ],
    howToSteps: [
      "Choose an occasion: Work, Casual or Date. Casual is selected when the page opens.",
      "Choose the weather: Any weather (the default), Rain or Heat. The wheel rebuilds immediately, and the page shows how many looks match, for example 14 for Casual with Any weather.",
      "Read the list under the filters. The labels are generic ideas such as Blazer + trousers or Hoodie + joggers, so match each one to something you own.",
      "Optional: edit the names in the entries list to your real clothes. Your edits stay until you change a filter, which rebuilds the wheel from the dataset again.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is today's look.",
    ],
    supplementalSections: [
      {
        heading: "How the filters work",
        body: "The wheel is built from a list of 22 outfit ideas, each tagged with the occasions and weather it suits. Rain and Heat keep the looks tagged for that weather and also the looks tagged for any weather, so Rain means \"works when it rains\", not \"only rain gear\". Any weather applies no weather filter at all, so every look tagged for the occasion appears, including rain-only and heat-only ones. Looks per combination, Any weather / Rain / Heat: Work 8 / 8 / 6, Casual 14 / 8 / 12, Date 13 / 9 / 11. One look can belong to several occasions, which is why the three Any weather counts (8, 14 and 13) add up to more than 22.",
      },
      {
        heading: "How each spin is decided",
        body: "Press spin, and your browser's cryptographic random number generator, crypto.getRandomValues, immediately settles the stopping rotation, with Math.random stepping in only on browsers that lack it. That rotation is what the animation shows you, not a separate choice made afterward. Every look on the wheel has the same size slice, so the same chance, and earlier spins never influence the next one. Our How Randomness Works page covers the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It does not know your wardrobe, the temperature in degrees, your office dress code or what suits you. Treat the result as a prompt to stop deliberating and swap anything that does not fit the day. The list is a fixed set of everyday ideas, not a personal style recommendation.",
      },
    ],
    faqs: [
      { question: "How do occasion and weather work together?", answer: "Both choices filter one list of 22 outfit ideas. Only looks tagged for that occasion, and for that weather or for any weather, stay on the wheel. The page shows how many looks match." },
      { question: "Does Rain show only rain outfits?", answer: "No. Rain keeps rain-tagged looks and also looks tagged for any weather, so Work with Rain has 8 looks. Pick Any weather to see everything tagged for the occasion." },
      { question: "How many outfits are there?", answer: "The list has 22 outfit ideas in total. Each filter combination leaves between 6 and 14 of them on the wheel, depending on the occasion and weather you choose." },
      { question: "What should I wear tomorrow?", answer: "Set tomorrow's occasion and the weather you expect, such as Work and Rain, and spin tonight. The wheel only offers looks tagged for that occasion and weather, so you can lay the outfit out before bed." },
      { question: "Can it tell me what color to wear?", answer: "No, this wheel picks outfit types, not colors. To pick a color at random, spin the Color Wheel Spinner, which paints every slice in the color it names.", link: { href: "/random-color-wheel", label: "Color Wheel Spinner" } },
      { question: "Does the wheel know my wardrobe?", answer: "No inventory tracking. You interpret each label with whatever hangs in your closet, or replace the names with your own clothes." },
      { question: "What occasions are available?", answer: "Work, Casual, and Date. Pair any of them with Any weather, Rain, or Heat." },
      { question: "Can I edit the resulting list?", answer: "Yes. After a filter loads its looks, edit the names in the entries list under the wheel if you want personal outfits. Changing a filter rebuilds the list and replaces your edits." },
    ],
    relatedWheels: [
      { slug: "date-night-wheel", anchor: "Date night outfit pairing" },
      { slug: "should-i-text-him-wheel", anchor: "Text-or-wait relationship wheel" },
      { slug: "self-care-wheel", anchor: "Self-care morning ritual" },
      { slug: "yes-or-no-wheel", anchor: "Wear-it-or-change yes-no wheel" },
      { slug: "dinner-picker-wheel", anchor: "Dinner after you get dressed" },
      { slug: "movie-picker-wheel", anchor: "Movie night stay-in look" },
    ],
  },

  "date-night-wheel": {
    directAnswer:
      "The Date Night Wheel assigns couple activities, bowling, stargazing, cooking together, arcade nights, from a shared list so neither partner carries the planning burden alone. Customize slices with local spots, spin on Saturday afternoon, and treat the result as the plan unless you both agree to respin. Long-distance pairs spin over video chat and sync activities in parallel cities.",
    title: "Date Night Wheel, Shared Plans, Zero Debate",
    metaDescription:
      "Both of you saying I don't know what to do? Spin romantic and playful date ideas and leave the house with a plan already picked.",
    useCases: [
      {
        heading: "New relationship icebreakers",
        body: "Early daters can pick Budget to keep expensive dinners off the wheel. That leaves 14 low-cost ideas such as Coffee date, Walk and dessert, Library date and Free park picnic, so the first few dates stay low-pressure.",
      },
      {
        heading: "Anniversary surprises",
        body: "One partner can switch to Treat night, which leaves 5 bigger ideas: Nice dinner reservation, Spa-style night in, Concert or show, Dessert tasting flight and Cooking class kit. Spin together, then book the one that lands.",
      },
      {
        heading: "Budget-conscious months",
        body: "Choose Budget and keep Where on Anywhere to spin only the 14 low-cost plans. Combine it with At home for 8 ideas or Go out for 7.",
      },
      {
        heading: "Rainy weekend backups",
        body: "Switch Where to At home and Budget to Any budget for 10 indoor ideas such as Board game night, Puzzle night, Living-room picnic and Cooking class kit, without checking a weather app.",
      },
      {
        heading: "Planning in turns",
        body: "Take turns being the person who picks the filters, and let the other person press SPIN THE WHEEL. Neither partner carries all of the planning, and the result belongs to both of you.",
      },
    ],
    howToSteps: [
      "Choose where: Anywhere (the default), At home, or Go out.",
      "Choose a budget: Any budget (the default), Budget, or Treat night. The wheel rebuilds immediately, and the page shows how many plans match, for example 14 for Anywhere with Budget.",
      "Read the list under the filters and delete or edit any plan that does not suit you in the entries list under the wheel. Your edits stay until you change a filter.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is your plan.",
      "Agree before you spin whether the result is final, then do it. The wheel only picks an idea; you still book any tickets or tables yourself.",
    ],
    supplementalSections: [
      {
        heading: "How many plans each filter leaves",
        body: "The wheel is built from 23 date ideas, each tagged with where it happens and its budget. Plans per combination, Any budget / Budget / Treat night: Anywhere 23 / 14 / 5, At home 10 / 8 / 2, Go out 14 / 7 / 3. Some plans fit more than one place, such as Free park picnic, which is tagged for both at home and going out.",
      },
      {
        heading: "How each spin is decided",
        body: "Your browser's cryptographic random number generator, crypto.getRandomValues, settles the rotation as soon as you press spin, falling back to Math.random only where that API is unavailable. The animation is that result playing out, not a preview of a decision made elsewhere. Every plan has an equal chance, so with the full list of 23 each plan has about a 4.3% chance, and with At home and Treat night each of the 2 plans has 50%. Earlier spins never influence the next one. The full mechanism is covered on our How Randomness Works page.",
      },
      {
        heading: "What this wheel does not do",
        body: "It does not know your location, opening hours, budget amounts or accessibility needs. The budget tags are rough categories, not prices, so check costs before you commit. Skip any idea that does not suit one of you.",
      },
    ],
    faqs: [
      {
        question: "How do the Where and Budget filters work?",
        answer:
          "They independently filter a list of 23 tagged date ideas. At home plus Budget shows 8 low-cost indoor plans; Go out plus Treat night shows 3 bigger outings. Both default to Anywhere / Any budget so all 23 plans are on the wheel when the page opens.",
      },
      {
        question: "Can we mix at-home and going-out ideas?",
        answer:
          "Yes. Leave Where on Anywhere to keep both. Budget is a separate filter, so a cheap night out is only mixed with a treat-night reservation if you choose Any budget.",
      },
      {
        question: "What if one partner hates the result?",
        answer:
          "Set a one-time veto before spinning or remove disliked options from the list. Edits to the list stay until you change a filter.",
      },
      {
        question: "Does it book reservations?",
        answer:
          "It only picks the activity, you still call the restaurant or buy tickets after the spin.",
      },
      {
        question: "Is every plan equally likely?",
        answer:
          "Yes. Every slice is the same size, so each plan on the wheel has the same chance, and earlier spins never change the odds.",
      },
      {
        question: "Can long-distance couples use it?",
        answer:
          "Spin the same wheel on a video call and do parallel activities like simultaneous cooking or synced movie streams. Pick the Anywhere and Budget filters, then edit the list so every plan can be done from two different cities.",
      },
    ],
    relatedWheels: [
      { slug: "dinner-picker-wheel", anchor: "Dinner before date night" },
      { slug: "movie-picker-wheel", anchor: "Movie after your date" },
      { slug: "self-care-wheel", anchor: "Couples self-care wheel" },
      { slug: "zodiac-sign-wheel", anchor: "Check your date's zodiac sign" },
      { slug: "yes-or-no-wheel", anchor: "Go-out-or-stay-in wheel" },
      { slug: "outfit-picker-wheel", anchor: "What to wear on date night" },
    ],
  },

  "coin-flip-wheel": {
    directAnswer:
      "The Coin Flip Wheel is a digital heads-or-tails toss with CSS 3D animation, variable flip physics, and a rare edge landing (about 1 in 6,000). Tap the coin or press FLIP THE COIN; upload local face images per side; use match toss mode for cricket or football kickoffs; track a session journal; toggle Web Audio sound (off by default); and share proof links. Outcomes are chosen with crypto.getRandomValues before the animation plays, so physics and sound never change the result.",
    title: "Coin Flip Wheel, Heads or Tails Online",
    metaDescription:
      "Flip a 3D coin online: tap to flip, match toss mode, edge landings, local face images, session journal, optional sound, weighted odds, and proof links.",
    useCases: [
      {
        heading: "Board game first-player picks",
        body: "Add a short question, flip once, and share the result card or proof link so everyone sees the same outcome.",
      },
      {
        heading: "Pickup sports kickoffs",
        body: "Rename sides Team A and Team B, use blue/gold presets, and track streak stats across the match.",
      },
      {
        heading: "Couples debate tiebreakers",
        body: "Type the question above the coin, flip, and download a text-only PNG without uploading photos to any server.",
      },
      {
        heading: "Classroom probability labs",
        body: "Shift the weight slider to 70/30, run multi-flip batches, and compare empirical totals to the displayed odds.",
      },
    ],
    howToSteps: [
      "Optional: type a question of up to 120 characters, such as \"Who goes first?\". It appears above the coin and is saved with the result.",
      "Optional: choose a Face preset (Classic gold with Heads and Tails, Blue / Gold, Check / Cross with Yes and No, or the thumbs-up and thumbs-down set) or type your own text for Side A and Side B. You can also add your own image to either side; images stay on your device.",
      "Optional: move the Weighted odds slider to change Side A's chance anywhere from 1% to 99%. The label next to it always shows the exact odds, for example 70% Heads / 30% Tails.",
      "Flip: tap the coin, press FLIP THE COIN, or press Space when no text box is selected. The result appears under the coin, and the tally and streak counters update.",
      "For a match toss, switch on Match toss mode, choose which side calls and which side they call, then flip. The caller wins the toss if the coin lands on the side they called; otherwise the other side wins.",
      "For many flips at once, set Multi-flip count between 1 and 100 and press the Flip N times button, where N is your count. Up to 20 flips play one by one; larger batches spin the coin once and then show every result. The page lists the sequence and the totals for each side. Reset stats clears the counters.",
    ],
    supplementalSections: [
      {
        heading: "What a fair coin looks like over a few flips",
        body: "On a fair 50/50 setting, 10 flips give exactly 5 of each side only 24.6% of the time, and 4 to 6 of one side 65.6% of the time, so uneven short runs are normal. Streaks are common too: in 20 flips there is a 45.8% chance of at least one run of 5 or more identical results, and in 50 flips there is a 54.4% chance of a run of 6 or more. A streak on its own is not evidence that the coin is biased.",
      },
      {
        heading: "What weighted odds do",
        body: "The slider sets the chance of Side A on every flip, and Side B gets the rest. At 70/30, Side A wins on average 7 flips in 10, but a short run can still look off: Side A wins 7 or more of 10 flips only about 65% of the time, and 5 or fewer about 15% of the time. Weighted flips are useful for demonstrations and games with handicaps, not for fair decisions between people.",
      },
      {
        heading: "Edge landings",
        body: "About 1 flip in 6,000 (roughly 0.017%) lands on its edge, and the coin stands upright with a Flip again button. In 50 flips the chance of seeing at least one edge is about 0.8%, and in 100 flips about 1.7%. Edge results do not count toward either side's tally, are not affected by the weighted odds, and are skipped in a multi-flip batch.",
      },
      {
        heading: "How each flip is decided",
        body: "Before the animation starts, the page draws the result with your browser's cryptographic random number generator (crypto.getRandomValues, with Math.random only as a fallback in browsers that lack it): first whether the coin lands on its edge, then which side. The spinning and the sound are visual only and cannot change a result that has already been drawn. Our How Randomness Works page and the spin wheel fairness study explain the method in more depth.",
      },
    ],
    faqs: [
      {
        question: "Can I upload photos for each coin face?",
        answer:
          "Yes. Each side has a Use your own image button in the controls card. Images stay on your device (PNG, JPEG, or WebP under 5 MB), are downscaled locally, and never upload to our servers.",
      },
      {
        question: "How do I flip the coin?",
        answer:
          "Tap the coin, click FLIP THE COIN below it, or press Space when no input is focused. All three paths use the same fair draw.",
      },
      {
        question: "What is match toss mode?",
        answer:
          "Enable Match toss mode to name both sides, pick who calls, and choose heads or tails before the flip. The page announces who wins the toss, useful for cricket, football, or playground kickoffs, and includes toss details in proof links.",
      },
      {
        question: "How do I flip a coin 100 times?",
        answer:
          "Type 100 in Multi-flip count and press Flip 100 times. The coin spins once, then the page lists all 100 results in order with the total for each side. On a fair coin, exactly 50 of each comes up only about 8% of the time, while anything from 40 to 60 heads happens about 96.5% of the time, so a split such as 46 to 54 is normal.",
        link: {
          href: "/dice-roller",
          label: "Dice Roller for several dice and a total",
        },
      },
      {
        question: "Can the coin land on its edge?",
        answer:
          "Rarely, about 1 in 6,000 flips, matching real-world physics. An edge result shows the coin standing upright, offers Flip again, and does not count toward either side's tally or weighted odds.",
      },
      {
        question: "How does randomness work on this page?",
        answer:
          "Each flip draws from crypto.getRandomValues before the animation starts. Weighted odds only change the side probabilities among heads and tails; edge landings are separate. Animation length and spin count are visual only. Read more at /how-randomness-works and our /spin-wheel-fairness-study.",
      },
      {
        question: "How does weighted flip work?",
        answer:
          "Move the slider to set Side A win percentage; the label always shows the exact odds (e.g. 70% Heads / 30% Tails). Randomness still uses crypto.getRandomValues and edge landings stay at ~1 in 6,000.",
      },
      {
        question: "Does the coin make sound?",
        answer:
          "Optional Web Audio toss and landing sounds are generated in-browser, no large downloads. Sound defaults off for classrooms and offices; use the Sound off/on toggle next to the flip button after your first click.",
      },
      {
        question: "What is the session journal?",
        answer:
          "An in-memory list of this tab's flips: question, both labels, winner, toss winner if applicable, and time. Copy it as plain text or clear it anytime. Nothing is saved to disk or uploaded; refresh clears it.",
      },
      {
        question: "What is on the downloadable result image?",
        answer:
          "Question, both labels, winner, UTC timestamp, odds if weighted, and the site URL. Custom uploaded face images are not included in exports or proof links.",
      },
      {
        question: "What does the proof link contain?",
        answer:
          "Question, both labels, winner, toss caller/call/winner when match toss mode was used, UTC time, crypto RNG method, and odds if weighted, encoded in the URL with no server lookup. Proof pages are noindex.",
      },
    ],
    relatedWheels: [
      { slug: "yes-or-no-wheel", anchor: "Yes-no-maybe decision wheel" },
      { slug: "random-number-wheel", anchor: "Number range picker" },
      { slug: "winner-picker-wheel", anchor: "Giveaway winner picker" },
      { slug: "abcd-spin-wheel", anchor: "ABCD quiz guess wheel" },
      { slug: "random-student-picker", anchor: "Classroom student picker" },
      { slug: "nfl-team-picker-wheel", anchor: "NFL team wheel for game day" },
    ],
  },

  "exercise-picker-wheel": {
    directAnswer:
      "The Exercise Picker Wheel assigns your next move, pushups, squats, planks, yoga flows, from a list you control, keeping home workouts from repeating the same three exercises. Spin between sets for circuit training, let PE teachers call warm-ups randomly, or run fitness challenges with friends. Edit slices anytime to match injury limits or available equipment.",
    title: "Exercise Picker Wheel, Random Workout Moves",
    metaDescription:
      "Same gym routine every Tuesday? Spin pushups, cardio, yoga, or custom moves and build a fresh circuit in under a minute.",
    useCases: [
      {
        heading: "Living-room HIIT circuits",
        body: "Spin five times to fill the circuit under the wheel, set the work and rest seconds you want, and press Start timer to run through the moves without a separate timer app.",
      },
      {
        heading: "PE warm-up roulette",
        body: "Coaches project the wheel so each class period starts with a different dynamic stretch or agility drill.",
      },
      {
        heading: "Accountability group chats",
        body: "Friends screenshot their spin results nightly and post completion videos before midnight.",
      },
      {
        heading: "Physical therapy variety",
        body: "Therapists load approved mobility drills so patients randomize homework without skipping boring-but-important reps.",
      },
    ],
    faqs: [
      {
        question: "Can beginners limit difficulty?",
        answer:
          "Delete advanced slices and keep walking, wall pushups, and gentle stretches until strength improves.",
      },
      {
        question: "How do I add rep counts?",
        answer:
          "Include numbers in slice text, 10 squats, 30-second plank, so each spin specifies volume.",
      },
      {
        question: "Can it time my circuit?",
        answer:
          "Yes. Spin to fill the circuit, set work and rest seconds (work 5 to 600, rest 0 or 5 to 600) and 1 to 10 rounds, and press Start timer. It runs each move in order with a rest between moves and none after the last one, shows the total time before you start, and can beep at each change.",
      },
      {
        question: "Does it track calories?",
        answer:
          "No metrics here, pair the wheel with your watch or fitness app for burn estimates.",
      },
      {
        question: "Can I save separate leg-day and arm-day wheels?",
        answer:
          "Edit the list for leg day, press Copy link, and bookmark that URL; repeat for arm day with a different list. Each link encodes its own entries directly in the URL, not in browser storage, so the two bookmarks stay independent and work even on a different device.",
      },
      {
        question: "Will my edited list still be here if I come back tomorrow?",
        answer:
          "Only if you bookmarked the Copy link URL for it. This page does not save edits to browser storage between visits; reloading it, or opening it fresh another day, returns the original 8 default moves.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 8 default moves, Pushups, Squats, Cardio, Planks, Lunges, Burpees, Yoga, and Weight Lifting, each with an equal 12.5% chance.",
      "Edit the list to match your equipment, injury limits, or workout split: type over any entry, press Remove next to one, or use Bulk Add Entries to paste up to 400 lines at once.",
      "Use Shuffle to reorder the list, Sort to alphabetize it, or Clear all to start from an empty wheel.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute.",
      "The move under the pointer when the wheel stops is added to the circuit under the wheel. Keep spinning to add more, up to 12. With Skip moves already in the circuit switched on, a repeat is not added and the page asks you to spin again.",
      "Set Work and Rest in seconds and the number of Rounds, then press Start timer. The timer shows the current move, a large countdown and what comes next, and you can press Pause or Reset timer at any point.",
      "Press Copy link once you have edited the list to bookmark or share that exact set of moves; the entries are encoded directly in the link.",
    ],
    supplementalSections: [
      {
        heading: "What this page does not do",
        body: "It does not know your fitness level, health or injuries, and it gives no advice on how long or how hard to work. The 30 seconds of work and 15 of rest it starts with are only placeholders to change. If you have an injury or a medical condition, check with a doctor or physiotherapist before starting a new routine. The circuit and the timer settings are not saved: reloading clears them, and Copy link saves only the list on the wheel.",
      },
      {
        heading: "How each spin is decided",
        body: "Your browser's cryptographic random number generator, crypto.getRandomValues, settles the rotation the moment you press spin, with Math.random stepping in only on browsers that lack that API. The spin itself is the real pick playing out, not a preview of a decision made elsewhere. Every move on the wheel takes an equal-sized slice, so with the default 8 moves each has about a 12.5% chance, and trimming the list to 4 moves would give each a 25% chance instead. Earlier spins have no effect on the next one. The full mechanism is documented on our How Randomness Works page.",
      },
    ],
    relatedWheels: [
      { slug: "self-care-wheel", anchor: "Recovery self-care wheel" },
      { slug: "random-number-wheel", anchor: "Rep count number wheel" },
      { slug: "team-generator-wheel", anchor: "Workout team generator" },
      { slug: "random-student-picker", anchor: "PE class student picker" },
      { slug: "random-day-picker-wheel", anchor: "Workout day scheduler" },
      { slug: "random-hobby-generator-wheel", anchor: "Try a new active hobby" },
    ],
  },

  "zodiac-sign-wheel": {
    directAnswer:
      "The Zodiac Sign Wheel randomly highlights one of twelve Western star signs, Aries through Pisces, for party games, astrology study, or social posts, and it can also look up the tropical sign for any month and day you type in. Spin during sleepovers to assign faux readings, let classroom groups research whichever sign lands, or type a birthday to pin that sign first on the wheel before spinning for something else. Each sign occupies an equal slice, so every spin gives every constellation the same chance regardless of which one is highlighted.",
    title: "Zodiac Wheel Spinner: Random Zodiac Sign or Find Yours",
    metaDescription:
      "Spin the wheel for a random zodiac sign, Aries to Pisces, each on an equal slice. Or type a birthday to see its star sign, with a full zodiac dates table.",
    useCases: [
      {
        heading: "Sleepover personality games",
        body: "Guests spin, then act out stereotypes of the assigned sign while others guess which one landed. Typing a guest's real birthday first, pressing Show sign, and spinning afterward turns the same wheel into a quick who-am-I round before the acting starts.",
      },
      {
        heading: "Content prompt calendars",
        body: "Creators spin weekly to decide which sign gets a dedicated TikTok or Reel that week. Since highlighting a sign only reorders the list and never changes its odds, a creator cannot rig the week's topic by entering a birthday first; the spin stays an honest 1 in 12 draw either way.",
      },
      {
        heading: "Classroom research prompts",
        body: "Students spin a sign and present one historical figure or myth tied to that constellation, or a teacher types a student's birthday to pin their real sign first and spin for a classmate's sign as a comparison.",
      },
      {
        heading: "Compatibility icebreakers",
        body: "Pairs spin two signs, one each, and compare popular compatibility charts for laughs, not life decisions. Looking up both birthdays first with Show sign is faster than spinning twice if the point is the comparison rather than the randomness.",
      },
      {
        heading: "Checking a birthday without spinning at all",
        body: "The month and day lookup works on its own. Type a birthday and press Show sign to see the tropical sign immediately; spinning the wheel afterward is optional if all you needed was the lookup.",
      },
    ],
    howToSteps: [
      "To spin for a random sign, press SPIN THE WHEEL directly. All twelve signs load as equal slices as soon as the page opens, so no setup is required.",
      "To look up a specific birthday instead, enter the month (1 to 12) and day (1 to 31) in the Birth date card, then press Show sign.",
      "The matching tropical sign is named on the page and moved to the first position in the \"On the wheel now\" list and on the wheel itself. This only reorders the list; it does not resize any slice or change the odds.",
      "If the month or day you typed is outside 1 to 12 or 1 to 31, or if you clear the fields, no sign is highlighted and the list returns to its default order.",
      "Deactivate or remove a sign from the entries list under the wheel if you want a game to cover only unused signs on later spins.",
      "Scroll down for the zodiac dates table, the ruling-planet table, and the party-game dare list absorbed from this page's earlier companion pages, useful reference while you play.",
    ],
    supplementalSections: [
      {
        heading: "How the birth date lookup works",
        body: "Each sign is stored as a start and end month and day (for example Leo runs July 23 to August 22). Typing a month and day checks it against all twelve ranges and highlights the one that matches, the same boundary dates shown in the Zodiac Sign Dates table further down this page. Tracing the lookup directly: July 27 matches Leo, March 20 matches Pisces, and March 21, one day later, matches Aries, so the Pisces-to-Aries boundary falls exactly where the dates table says it does.",
      },
      {
        heading: "What happens with a date that is not real",
        body: "The lookup checks that the month is 1 to 12 and the day is 1 to 31, but it does not check whether that day actually exists in that month. Typing February 30 is accepted by the form and still returns a sign (Pisces, the same as February 19 to March 20), because the check only compares the numbers you typed against each sign's start and end day, not against a real calendar. Enter a genuine birthday for a meaningful result.",
      },
      {
        heading: "Highlighting a sign never changes its odds",
        body: "Show sign only moves the matching sign to the front of the list; the wheel still has twelve equal slices, so every sign keeps the same 1 in 12 chance on the next spin whether it was highlighted or not. This is the same rule the Chinese Zodiac Wheel's birth-year lookup follows, and it applies even if you look up several birthdays in a row before spinning.",
      },
      {
        heading: "Leap years and the day 29 edge case",
        body: "The lookup only reads the month and day you type, never the year, so it treats February 29 the same in every year, leap or not. February 29 falls after the Pisces start date of February 19, so it correctly returns Pisces regardless of whether that February actually has 29 days.",
      },
    ],
    faqs: [
      {
        question: "Which signs appear on the wheel?",
        answer:
          "All twelve Western signs: Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, and Pisces. That list is on the wheel as soon as the page loads.",
      },
      {
        question: "Is a star sign the same as a zodiac sign?",
        answer:
          "Yes, they are two names for the same twelve signs. Star sign is the everyday term in the UK, Ireland and Australia, while zodiac sign is more usual in the US, and both mean Aries through Pisces exactly as listed here. So asking for a random star sign and asking for a random zodiac sign are the same request, and this wheel answers either one. Sun sign is a third name for it, used when someone needs to separate it from the moon and rising signs that a full birth chart adds.",
      },
      {
        question: "Does the wheel know my birth date?",
        answer:
          "Only if you type it in. Enter month and day, then Show sign, and the matching tropical sign is named on the page and pinned first on the wheel. This is not a natal chart and nothing you type is saved or sent anywhere.",
      },
      {
        question: "Does entering my birthday give my sign better odds on the spin?",
        answer:
          "No. Show sign only reorders the list so your sign appears first; the wheel keeps twelve equal slices, so every sign still has the same 1 in 12 chance on the next spin.",
      },
      {
        question: "What if I enter a date that does not exist, like February 30?",
        answer:
          "The form accepts any day from 1 to 31 for any month without checking the real length of that month, so an impossible date like February 30 still returns a sign (Pisces) instead of an error. Use a real birthday for a meaningful result.",
      },
      {
        question: "Where exactly is the cutoff between two signs, like Pisces and Aries?",
        answer:
          "March 20 is the last day of Pisces and March 21 is the first day of Aries in this tool, matching the Zodiac Sign Dates table further down the page. Every sign boundary on the wheel follows that same table.",
      },
      {
        question: "Can I remove signs already used in a game?",
        answer:
          "Delete or deactivate a sign after it is picked so the remaining spins cover only unused options.",
      },
      {
        question: "Does this calculate my birth chart?",
        answer:
          "No natal chart. Month and day only highlight a tropical sign for games and prompts.",
      },
      {
        question: "Is Chinese zodiac included?",
        answer:
          "This wheel focuses on Western signs; use the Chinese Zodiac Wheel for Rat-through-Pig animals, looked up by birth year instead of month and day.",
      },
    ],
    relatedWheels: [
      { slug: "chinese-zodiac-wheel", anchor: "Chinese zodiac animal wheel" },
      { slug: "date-night-wheel", anchor: "Astrology date night ideas" },
      { slug: "self-care-wheel", anchor: "Daily wellness spinner" },
      { slug: "yes-or-no-wheel", anchor: "Quick yes-no decision wheel" },
      { slug: "random-name-picker-wheel", anchor: "Name picker for party games" },
    ],
  },

  "daily-horoscope-wheel": {
    directAnswer:
      "The Daily Horoscope Wheel delivers a playful daily theme, Lucky Day, Romantic Energy, Stay Cautious, in one spin instead of reading long horoscope columns. Treat it like a morning prompt card: spin once, note the vibe, and carry that intention through meetings or errands. It does not replace professional charts; it offers a quick ritual for lighthearted fortune flavor.",
    title: "Daily Horoscope Wheel, One-Spin Day Themes",
    metaDescription:
      "Skip the lengthy horoscope sites. Spin once for a fun daily theme like Lucky Day or Focus on Health and start your morning with a prompt.",
    useCases: [
      {
        heading: "Morning journal prompts",
        body: "Writers spin, then freewrite for five minutes about how Romantic Energy might show up at work.",
      },
      {
        heading: "Office Slack rituals",
        body: "Teams post a shared spin result each Monday to kick off the week with an inside joke.",
      },
      {
        heading: "Wellness check-ins",
        body: "Therapists' clients spin between sessions as a low-stakes mood conversation starter, not a diagnosis.",
      },
      {
        heading: "Storytime with kids",
        body: "Parents spin Unexpected Surprise and invent a bedtime tale around that theme.",
      },
    ],
    faqs: [
      {
        question: "Do I need my birth date?",
        answer:
          "No birth data required, themes apply generally, not by natal chart.",
      },
      {
        question: "What themes ship by default?",
        answer:
          "Lucky Day, Unexpected Surprise, Stay Cautious, Romantic Energy, Financial Gain, Focus on Health, Great News Coming, and Relax and Chill.",
      },
      {
        question: "Can I spin more than once a day?",
        answer:
          "You can, though many users treat the first spin as their daily card for consistency.",
      },
      {
        question: "Is this predictive astrology?",
        answer:
          "It is entertainment. Real forecasts need full chart work from qualified astrologers.",
      },
    ],
    relatedWheels: [
      { slug: "zodiac-sign-wheel", anchor: "Western zodiac sign spinner" },
      { slug: "chinese-zodiac-wheel", anchor: "Chinese horoscope animals" },
      { slug: "self-care-wheel", anchor: "Wellness self-care wheel" },
      { slug: "random-color-wheel", anchor: "Color-of-the-day wheel" },
      { slug: "yes-or-no-wheel", anchor: "Yes-no daily decisions" },
      { slug: "random-day-picker-wheel", anchor: "Pick a focus day" },
    ],
  },

  "chinese-zodiac-wheel": {
    directAnswer:
      "This Chinese zodiac calculator finds your animal from your birth date. Type a year, and add the month and day for an exact answer: the animal changes at Lunar New Year, between 21 January and 20 February, and the page uses the Hong Kong Observatory's date for every year from 1901 to 2100. The answer also gives the element, such as Fire Goat for 2027, and moves your animal to the first slice of the twelve-animal wheel.",
    title: "Chinese Zodiac Calculator and Wheel, Find Your Animal",
    h1: "Chinese Zodiac Calculator and Wheel, Find Your Animal",
    metaDescription:
      "Chinese zodiac calculator: enter a birth date for your animal and element, using Lunar New Year dates for 1901 to 2100. 2027 is the Fire Goat.",
    useCases: [
      { heading: "Lunar New Year classroom units", body: "Students type their birth year, press Show animal, and see their animal pinned first on the wheel. Classmates born in January or February add their month and day, so the page checks that year's Lunar New Year date for them. Each student can then present customs or traits linked to that animal." },
      { heading: "Restaurant promotion nights", body: "Owners look up the year of the table host and feature a zodiac-themed dish special. Spinning the twelve-animal wheel with the whole table gives everyone a quick, shared moment before ordering." },
      { heading: "Family reunion games", body: "Relatives enter their birth dates and the page shows lines such as \"Born 20 March 1958: Dog (Earth Dog)\". Spin the wheel afterwards to pick whose animal everyone talks about next." },
      { heading: "Museum scavenger hunts", body: "Visitors work out their animal, then find one artifact related to that creature in the gallery. The wheel gives groups a random animal to hunt for when nobody wants to go first." },
      { heading: "Checking one year quickly", body: "You do not need to spin to use the lookup. Type any year from 1901 to 2100 and press Show animal: 1994 gives Dog, 2000 gives Dragon and 2026 gives Horse, together with the date that animal's year begins." },
    ],
    howToSteps: [
      "Type a four-digit year between 1901 and 2100 into the Birth year box.",
      "For an exact answer, also type the month (1 to 12) and the day. Leave both empty to check the year only.",
      "Press Show animal. The line under the boxes gives the animal and element, for example \"Born 5 February 2027: Horse (Fire Horse)\", and names the Lunar New Year date that decided it. That animal moves to the first slice of the wheel.",
      "If you only want a random animal, skip the lookup and spin the twelve-animal wheel as it is.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The animal under the pointer when the wheel stops is the result.",
    ],
    supplementalSections: [
      {
        heading: "How the calculator works",
        body: "The twelve animals repeat in a fixed cycle, counted from 1900, a Rat year: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog and Pig. A new animal starts on Lunar New Year, the first day of the first lunar month, which falls between 21 January and 20 February. The page stores that date for every year from 1901 to 2100, taken from the Hong Kong Observatory's Gregorian-Lunar calendar conversion tables, so a birthday on 5 February 2027 gives Horse and 6 February 2027 gives Goat. The element comes from the last digit of the zodiac year: 0 or 1 Metal, 2 or 3 Water, 4 or 5 Wood, 6 or 7 Fire, 8 or 9 Earth.",
      },
      {
        heading: "The 12 Chinese zodiac animals in order, with recent years",
        body: "Rat 2020 (from 25 January), Ox 2021 (12 February), Tiger 2022 (1 February), Rabbit 2023 (22 January), Dragon 2024 (10 February), Snake 2025 (29 January), Horse 2026 (17 February), Goat 2027 (6 February), Monkey 2028 (26 January), Rooster 2029 (13 February), Dog 2030 (3 February) and Pig 2031 (23 January). Each animal comes back every 12 years, so 2032 is a Rat year again, starting on 11 February 2032.",
      },
      {
        heading: "Does pinning an animal change the odds?",
        body: "No. Pressing Show animal only moves that animal to the first slice so it is easy to find. All twelve slices are the same size, so each animal has a 1 in 12 chance, about 8.3%, on every spin. The animation is the selection: the wheel picks a random total rotation with your browser's cryptographic random number generator (crypto.getRandomValues, with Math.random only as a fallback) and the animal at the pointer is the result.",
      },
      {
        heading: "What this wheel does not do",
        body: "It does not give personality readings, fortunes or compatibility, and it is meant for games, classes and curiosity rather than predictions. Dates before 1901 or after 2100 are not covered. Traditions vary between cultures and regions: the Goat in this list is called the Sheep or the Ram in some places, and some astrologers start the animal year at Lichun, the start of spring around 4 February, rather than at Lunar New Year.",
      },
    ],
    faqs: [
      { question: "How does the Chinese zodiac calculator work?", answer: "Type a birth year from 1901 to 2100, and the month and day if you know them, then press Show animal. The page compares the date with that year's Lunar New Year and gives the animal and element. For example, 10 February 1994 gives Dog (Wood Dog) and 9 February 1994 gives Rooster, because Lunar New Year 1994 was on 10 February." },
      { question: "What is the Chinese zodiac animal for 2027?", answer: "The Goat, also called the Sheep or Ram, and its element is Fire, so 2027 is a Fire Goat year. It begins on Lunar New Year, 6 February 2027, and runs until 25 January 2028, the day before the Monkey year starts." },
      { question: "Is the result exact for January and February birthdays?", answer: "Yes, when you enter the month and day. The page uses the Hong Kong Observatory's Lunar New Year date for each year from 1901 to 2100. With the year alone, it tells you the date that year's animal starts and which animal applies if you were born before it." },
      { question: "What happens if I type a year outside 1901 to 2100?", answer: "The page asks for a year from 1901 to 2100 and nothing is highlighted. Its Lunar New Year dates only cover that range." },
      { question: "Does my animal have a better chance on the wheel?", answer: "No. Show animal only moves your animal to the first slice. All twelve animals have the same 1 in 12 chance on every spin." },
      { question: "What are the 12 Chinese zodiac animals in order?", answer: "Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog and Pig. The cycle repeats every 12 years: 2020 was a Rat year and 2031 is a Pig year." },
      { question: "How is this different from Western zodiac?", answer: "Chinese astrology uses a twelve-year animal cycle, not monthly sun signs. Use the Western zodiac wheel for month-and-day signs." },
    ],
    relatedWheels: [
      { slug: "zodiac-sign-wheel", anchor: "Western star sign wheel" },
      { slug: "secret-santa-wheel-generator", anchor: "Holiday gift exchange wheel" },
      { slug: "random-name-picker-wheel", anchor: "Name picker for party games" },
      { slug: "yes-or-no-wheel", anchor: "Quick yes-no decision wheel" },
      { slug: "date-night-wheel", anchor: "Date night idea wheel" },
      { slug: "self-care-wheel", anchor: "Wellness self-care wheel" },
    ],
  },

  "random-name-picker-wheel": {
    directAnswer:
      "The Random Name Picker Wheel is a digital hat draw: paste names, spin, and optionally remove the winner so the next pick comes from the remaining slips. Turn on weighted entries with Name:weight lines when someone deserves extra chances, review session history for substitutes, then share a proof link for livestreams.",
    title: "Random Name Picker Wheel, Pick a Name Online",
    metaDescription:
      "Paste names, spin a fair name picker wheel, remove winners after each pick, add optional weights, and keep session history for class or stream giveaways.",
    useCases: [
      {
        heading: "Classroom participation",
        body: "Paste the roster, keep Remove after pick on (it is on by default), and work through the list until everyone has had a turn. The wheel never drops below two names, so when only two students are left, call the second one yourself.",
      },
      {
        heading: "Meeting speaker order",
        body: "Paste the attendees and spin repeatedly with Remove after pick on, so the same volunteer does not always go last. The numbered Session history under the wheel doubles as the speaking order: 1 is the first name drawn, 2 the second, and so on.",
      },
      {
        heading: "Baby shower and party hat draws",
        body: "Type each gift-giver once and spin to decide who opens the next present, the way you would draw slips from a hat. Copy link opens the wheel with the same names filled in, which helps if a guest joins by video call and wants to see the list.",
      },
      {
        heading: "Weighted livestream shoutouts",
        body: "Creators can give subscribers extra chances by writing a weight after the name, such as Alex:3. With four other names at weight 1, Alex holds 3 of 7 slices, about a 43% chance. Use Streamer mode for a plain background that is easy to capture in OBS.",
      },
      {
        heading: "Giveaway rules everyone can follow",
        body: "Write the rules before you draw: one entry per person, who is eligible, and how many winners. Then paste the final list, spin on camera, and share the proof link so entrants can see the winner, the number of entries and the time of the draw.",
      },
    ],
    howToSteps: [
      "Type or paste one name per line in the Names box. You need at least two names, and the wheel updates as you type.",
      "Decide whether winners should leave the wheel. Remove after pick is on by default, which works like keeping drawn slips out of the hat. Switch it off if the same name may win more than once.",
      "Optional: switch on Weighted entries and add a weight after a name, for example Alex:3. A colon, asterisk, vertical bar or the letter x all work as the separator. Weights run from 1 to 20, and a name without a weight counts as 1.",
      "Look at the duplicate notice under the box. If a name appears twice, the page says so and each copy gets its own slice. With Remove after pick on, a winning name removes every copy of it, so give two people with the same first name different labels, such as Sam K. and Sam R.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The name under the pointer when the wheel stops is the winner, and it is added to Session history.",
      "To show the result to others, use Copy link to open the wheel with the same names, Streamer mode for a plain background layout, or Get proof link after a spin. Links you copy contain the names in the address itself, so only share them with people who are allowed to see the list.",
    ],
    supplementalSections: [
      {
        heading: "How weighted entries change the odds",
        body: "A weight is the number of equal slices a name gets, so its chance is its slices divided by all slices on the wheel. Five names at weight 1 give everyone 20%. If one of them is written as Alex:3, there are seven slices and Alex has a 3 in 7 chance, about 43%, while each other name has 1 in 7, about 14%. Large weights add many slices, so keep them modest on a long list.",
      },
      {
        heading: "How each spin is decided",
        body: "The browser's cryptographic random number generator, crypto.getRandomValues, is what actually picks the rotation the instant you press spin, with Math.random used only as a fallback. The animation plays that rotation out, and the name at the pointer is the winner. The spin timer only changes how long the spin takes, and with equal slices every name has the same chance on every spin. Our How Randomness Works page and the spin wheel fairness study go into the method in more depth.",
      },
      {
        heading: "What the proof link shows, and what it does not",
        body: "The proof link records the winner, the number of entries, the time of the draw and the method label inside the link itself. It is a convenient record to post in a chat or a story, not a tamper-proof certificate, because anyone can build a link of the same shape. For giveaways where trust matters, screen-record the whole draw, show the list before you spin, and keep the rules public.",
      },
    ],
    faqs: [
      {
        question: "What is remove-after-pick?",
        answer:
          "When enabled, the chosen name drops from the pool after each spin so later rounds only include remaining people, the same fairness rule as emptying a hat. The wheel never drops below two names, so the last two stay on the wheel.",
      },
      {
        question: "How do weighted entries work?",
        answer:
          "Toggle Weighted entries and write Name:weight on a line (Alex:3). That name gets three equal slices. Weights run from 1 to 20. Leave the toggle off for classic equal chances.",
      },
      {
        question: "Can the same name be picked twice?",
        answer:
          "Only if Remove after pick is off. With it on, a winning name leaves the wheel, including every copy of the same name, so label two people with the same name differently. The one exception is the final pair: the wheel never drops below two names, so once two remain they both stay and either can be drawn again.",
      },
      {
        question: "Where is session history?",
        answer:
          "Every completed spin appends to the Session history list under the wheel, numbered in the order the names were drawn, so you can see who already went without guessing. Clear history empties the list.",
      },
      {
        question: "Are my names saved or uploaded?",
        answer:
          "The page does not upload your list. When you spin, it sends an anonymous spin counter request that contains no names. Links you copy, such as the share link or the proof link, carry the names inside the address, so treat them like the list itself.",
      },
      {
        question: "Is this the same as a pick-out-of-a-hat generator?",
        answer:
          "Yes. This page is the hat-style name draw: paste slips, spin, remove winners, or weight a few names when the rules call for it.",
      },
      {
        question: "Can I prove the spin for a raffle?",
        answer:
          "Use the proof link after a spin, which records the winner, entry count and time. It is a record rather than a tamper-proof certificate, so screen-record the draw as well if others will want evidence.",
      },
    ],
    relatedWheels: [
      { slug: "random-student-picker", anchor: "Classroom student picker" },
      { slug: "winner-picker-wheel", anchor: "Social giveaway winner wheel" },
      { slug: "team-generator-wheel", anchor: "Random team generator" },
      { slug: "secret-santa-wheel-generator", anchor: "Secret Santa name draw" },
      { slug: "raffle-wheel", anchor: "Raffle and prize draw wheel" },
      { slug: "classroom-spinner", anchor: "Classroom spinner hub" },
    ],
  },

  "random-number-wheel": {
    directAnswer:
      "This random number generator picks a whole number from a minimum to a maximum you set, such as 1 to 6, 1 to 10 or 1 to 100. Ranges of 30 numbers or fewer spin on a wheel graphic, and larger ranges give a plain numeric result. Optional no-repeat mode keeps one shared pool of unused numbers for both the Pick random number button and the spin wheel, so a number drawn either way will not come up again until you reset it or change the range. Use it for board-game substitutes, bingo-style calls, or classroom math warm-ups.",
    title: "Random Number Generator Wheel, 1 to 100 or Any Range",
    h1: "Random Number Generator Wheel, 1 to 100 or Any Range",
    metaDescription:
      "Random number generator with a wheel. Pick a number from 1 to 6, 1 to 100 or any range you set, with an optional no-repeat mode for draws.",
    useCases: [
      {
        heading: "Bingo caller replacement",
        body: "Set the range to 1 to 75 and turn on no-repeat mode so every call stays unique until the card fills. Seventy five numbers is above the 30-number wheel limit, so calls appear as a plain numeric result rather than a spin.",
      },
      {
        heading: "Tabletop RPG dice substitute",
        body: "Set 1 to 20 for a d20 roll when physical dice roll under the couch mid-session. That range fits on the visual wheel, so the group still gets the suspense of watching it spin.",
      },
      {
        heading: "Statistics sampling demos",
        body: "Set a small range such as 1 to 10, turn on no-repeat, and draw the full pool in front of a class. Once the pool empties, Pick random number shows a message instead of a result, which is itself a clean way to demonstrate sampling without replacement.",
      },
      {
        heading: "Prize ticket draws on stage",
        body: "Map the range to the lowest and highest ticket numbers sold, then spin on stage so the audience sees the same pointer and wheel every raffle ticket holder can watch.",
      },
      {
        heading: "Quick number ranges without typing them out",
        body: "Unlike a plain name wheel, nobody has to paste a list of numbers. Typing two fields, minimum and maximum, builds the whole entry list automatically, including negative ranges such as negative 10 to 10 for a thermometer-reading game.",
      },
    ],
    howToSteps: [
      "Enter a Minimum and a Maximum in the mode card. Both accept negative numbers, and if Maximum is smaller than Minimum, the tool swaps them automatically rather than showing an error.",
      "For a range of 30 numbers or fewer, every integer loads onto the visual wheel and the Manage Entries list immediately, with no extra button to press.",
      "For a range larger than 30 numbers, the wheel graphic is hidden and the page shows how many numbers are in range; press Pick random number for a plain numeric result instead of a spin.",
      "Turn on No repeat if you want each number to come up once. Drawn numbers leave a shared pool used by both the button and the wheel, and the page shows a running count of how many have already been drawn.",
      "Press Pick random number for an instant pick, or spin the wheel (when it is shown) for the same draw with a visual spin first.",
      "Press Reset used to clear the no-repeat pool and draw the full range again, or change Minimum or Maximum, which clears the pool automatically.",
    ],
    supplementalSections: [
      {
        heading: "Minimum and Maximum can be entered in either order",
        body: "Typing a larger number in Minimum than in Maximum does not produce an error. The tool always uses the smaller of the two values as the low end of the range and the larger as the high end, so entering Minimum 10 and Maximum 1 still produces the same 1 to 10 range as entering them the usual way around.",
      },
      {
        heading: "When the wheel graphic appears and disappears",
        body: "The wheel only shows when the range is 30 numbers or fewer and at least 2 numbers are still available to draw. That second condition matters with no-repeat mode on: narrowing a small range down to its last undrawn number removes the wheel graphic, since a wheel needs at least two slices to mean anything, but Pick random number keeps working and still returns that last number correctly.",
      },
      {
        heading: "What happens if Minimum and Maximum are the same number",
        body: "Setting both fields to the same value, such as Minimum 5 and Maximum 5, defines a range of exactly one number. The status line reads \"Set a valid min to max range with at least two integers\" because the wheel needs at least two slices to display, but Pick random number still works in this case and simply returns that one number every time you press it.",
      },
      {
        heading: "How the no-repeat pool interacts with range changes",
        body: "The no-repeat pool and the currently shown result both reset automatically the moment you change Minimum or Maximum, even by one. There is no need to press Reset used after changing the range; it only matters if you want to redraw the same range from a fresh pool without changing the numbers.",
      },
    ],
    faqs: [
      {
        question: "How do I set min and max values?",
        answer:
          "Use the Minimum and Maximum fields in the mode card. For ranges of 30 or fewer, those integers load onto the visual wheel and Manage Entries list as soon as you change either field, with no extra button needed.",
      },
      {
        question: "How do I pick a random number between 1 and 100?",
        answer:
          "Type 1 in Minimum and 100 in Maximum. That is 100 numbers, more than the 30 the wheel graphic can show, so the wheel is hidden. Press Pick random number and the result appears as a plain number, with each of the 100 numbers at a 1% chance. For 1 to 6 or 1 to 10, the wheel stays on screen and you can spin it.",
      },
      {
        question: "How do I pick a number from 1 to 6?",
        answer:
          "Type 1 in Minimum and 6 in Maximum. Six numbers fit on the wheel, so it shows six equal slices and each number has a 1 in 6 chance, about 16.7%, the same as one roll of a six-sided die. 1 to 20 works the same way for a d20. To roll several dice at once and see the total, use the Dice Roller.",
        link: {
          href: "/dice-roller",
          label: "Dice Roller",
        },
      },
      {
        question: "How do I call bingo numbers with it?",
        answer:
          "Set Minimum 1 and Maximum 75 for 75-ball bingo, or 1 to 90 for 90-ball bingo, and turn on No repeat. Press Pick random number for each call: a drawn number leaves the pool, so nothing is called twice, and the page counts how many have been drawn. It does not add the B, I, N, G, O letters or show a board of called numbers, so the caller says the letter and the players mark their cards.",
      },
      {
        question: "What if I type a larger number in Minimum than in Maximum?",
        answer:
          "The tool swaps them automatically and uses the smaller value as the low end of the range, so you do not need to retype the fields in a particular order.",
      },
      {
        question: "What does no-repeat mode do?",
        answer:
          "Drawn numbers leave one shared pool used by both Pick random number and the spin wheel until you tap Reset used or change the range. That prevents duplicate picks in one session.",
      },
      {
        question: "When do I see a spinning wheel instead of a big number?",
        answer:
          "Ranges of 30 numbers or fewer, with at least 2 numbers still available to draw, show every integer on the visual wheel. Larger ranges, and a no-repeat pool narrowed down to its last number, show the result as a plain number instead.",
      },
      {
        question: "Can Minimum and Maximum be negative?",
        answer:
          "Yes. A range such as negative 10 to 10 works the same as any positive range; the pool simply includes the negative integers too.",
      },
      {
        question: "What happens when no-repeat mode runs out of numbers?",
        answer:
          "Pick random number shows a message telling you every number in range has been used and to reset to draw again, rather than repeating a number or showing an error.",
      },
      {
        question: "Do I need to press Reset used after changing the range?",
        answer:
          "No. Changing Minimum or Maximum clears the no-repeat pool and the shown result automatically. Reset used is only for redrawing the same range again without changing it.",
      },
      {
        question: "Is this cryptographically secure for high-stakes lotteries?",
        answer:
          "It suits classrooms and parties. Regulated lotteries need certified hardware; this is a visual browser tool.",
      },
    ],
    relatedWheels: [
      { slug: "coin-flip-wheel", anchor: "Binary coin flip" },
      { slug: "winner-picker-wheel", anchor: "Raffle winner name wheel" },
      { slug: "abcd-spin-wheel", anchor: "Letter answer ABCD wheel" },
      { slug: "alphabet-spinner-wheel", anchor: "A-Z letter spinner" },
      { slug: "yes-or-no-wheel", anchor: "Weighted yes or no wheel" },
      { slug: "nba-team-picker-wheel", anchor: "Random NBA team generator" },
    ],
  },

  "team-generator-wheel": {
    directAnswer:
      "This random team generator splits a pasted list of names into random teams, either by how many teams you want or by how many people you want on each team, and also spins the same list for a single random pick. It shuffles with an unbiased draw and deals names round-robin, so team sizes never differ by more than one person, and a preview shows the sizes before you generate. Paste PE, workshop, or gaming names once, generate the teams, give them random names if you like, copy them as text, and skip captains arguing over who picks first.",
    title: "Random Team Generator, Split Names into Teams or Groups",
    h1: "Random Team Generator, Split Names into Teams or Groups",
    metaDescription:
      "Random team generator: split names into random teams, groups or pairs by team count or size, and give each team a random name, such as Cosmic Otters.",
    useCases: [
      {
        heading: "PE class scrimmages",
        body: "Gym teachers paste the roster, choose four teams, and generate balanced groups each period. With 24 students and 4 teams, every team gets exactly 6 players, since 24 divides evenly.",
      },
      {
        heading: "Corporate retreat tables",
        body: "HR pastes attendee names, generates table groups, and breaks silos before brainstorming sessions. Running Generate teams again on the same list reshuffles everyone from scratch, so a second session does not repeat the first session's groupings.",
      },
      {
        heading: "Discord squad nights",
        body: "Admins paste eight players and generate two stacks so rank grinders cannot stack every ace on one side. If two players share the same in-game handle, keep them as separate lines; the tool treats each line as its own participant and will not merge matching names into one slot.",
      },
      {
        heading: "Science fair judging pairs",
        body: "Teachers generate random judge pairs so no student knows who evaluates their board beforehand. With an odd number of judges, press Teams and type half the roster, rounded down, in Number of teams: 9 judges become 4 teams, one of three and three pairs, so nobody judges alone.",
      },
      {
        heading: "Project groups of three",
        body: "A teacher with 26 students wants groups of about three. Choosing Per team and typing 3 shows the plan before anything is shuffled: 26 names, 9 teams: 3, 3, 3, 3, 3, 3, 3, 3, 2. No group is ever bigger than the number typed; when the class does not divide evenly, the leftover is spread so the smaller groups have one person fewer, never a group of one stranded at the end.",
      },
      {
        heading: "A roster bigger than the field's visible maximum",
        body: "The Number of teams field's spinner arrows stop at 20, but typing a larger number directly still works for a big roster; the real ceiling is always your participant count, not the number shown next to the spinner.",
      },
    ],
    howToSteps: [
      "Paste the roster into Participant names, one person per line. Duplicate names are not merged here, each line is its own team slot, so give two people the same label only if you want them treated as separate participants with that label.",
      "Choose how to split: Teams to set the number of teams, or Per team to set how many people go on each team. In Teams mode, typing 1 or 0 still produces 2 teams, and asking for more teams than people is capped at one team per person. In Per team mode, the tool makes just enough teams that none is bigger than your number, and always at least 2. The line under the field shows the resulting team sizes before you generate.",
      "Press Generate teams. The roster is shuffled with the same unbiased draw used elsewhere on the site, then dealt round-robin so team sizes differ by at most one person.",
      "Read the team cards, or press Copy teams to put every team on your clipboard as plain text, one line per team, ready to paste into a chat or a document. With n participants split into k teams, the remainder of n divided by k tells you how many teams get one extra person.",
      "Need just one random pick instead of full teams? Spin the wheel shown below the team controls; it draws from the same roster without creating any teams.",
      "Edit the roster, either in the Participant names box or the wheel's own entry list, and press Generate teams again. Any previously generated teams clear automatically the moment you change a name.",
    ],
    supplementalSections: [
      {
        heading: "Splitting by people per team",
        body: "In Per team mode the number of teams is the roster size divided by your number, rounded up, so no team ends up larger than you asked for. 10 people in teams of 3 gives 4 teams of 3, 3, 2 and 2, rather than 3 teams with one team of 4. If your number is as large as the whole roster, you still get 2 teams, because one team of everyone is not a split. Typing 1 puts every person on their own team.",
      },
      {
        heading: "Exactly how team sizes are decided",
        body: "After the shuffle, names are dealt one at a time into each team in turn, so with n participants and k teams, n divided by k teams get one extra person and the rest get the even share. Testing the underlying split function directly confirms the exact counts: 8 participants into 2 teams gives 4 and 4, and 7 participants into 3 teams gives 3, 2 and 2, never a team left with zero or a team stacked unfairly larger than the rest.",
      },
      {
        heading: "The 20-team number is a soft limit on the field, not a hard cap",
        body: "The Number of teams input's up and down arrows stop at 20, which fits ordinary classroom and office rosters, but typing a bigger number directly is not blocked by that field. The only real ceiling the tool enforces is one team per participant, so a 40-person roster can still be split into more than 20 teams if you type the number in rather than clicking the arrows.",
      },
      {
        heading: "Random team names",
        body: "With Give teams random names switched on, each team is named with one of 25 adjectives and one of 25 nouns, 625 names in all, such as Stellar Narwhals or Jolly Comets. Up to 25 teams, no two teams share either word. The names were written for this page, are family friendly, and are checked so none matches a real team nickname in the site's NFL, NBA, MLB, NHL, college football or European soccer lists. The names are drawn with the same random source as the teams, and pressing New names changes only the names, not who is on each team.",
      },
      {
        heading: "Duplicate names are kept separate, unlike some other tools on this site",
        body: "Team Generator does not merge repeated names the way the Secret Santa assignment mode does. If \"Sam\" appears twice in your roster, both lines are shuffled and dealt as two separate participants, which may or may not place them on the same team. Use distinct labels, such as a last initial, if it matters which team each Sam ends up on.",
      },
      {
        heading: "Reshuffling does not remember earlier results",
        body: "Each press of Generate teams runs an independent shuffle of the full roster; it does not avoid repeating a pairing from an earlier run or try to balance who played with whom over multiple sessions. For a series that should mix people up across weeks, keep a simple note of past groupings yourself if that matters for your group.",
      },
    ],
    faqs: [
      {
        question: "How does the spin wheel work with team generation?",
        answer:
          "The same participant list fills the wheel for a simple random spin and feeds Generate teams for a balanced multi-team split.",
      },
      {
        question: "How many teams can I create?",
        answer:
          "At least 2 and at most one team per participant. In Teams mode the field's arrows stop at 20, but typing a larger number works for bigger rosters; the real limit is always your participant count. In Per team mode you set the team size instead and the tool works out the number of teams.",
      },
      {
        question: "What happens if I type 1 or 0 for the number of teams?",
        answer:
          "The tool still creates 2 teams. It never generates fewer than 2, regardless of what number you type.",
      },
      {
        question: "Can I choose how many people go on each team instead?",
        answer:
          "Yes. Choose Per team and type the size, for example 4. The tool makes enough teams that none has more than 4 people, spreads any leftover so team sizes differ by at most one, and shows the sizes under the field before you press Generate teams.",
      },
      {
        question: "Can I copy the teams?",
        answer:
          "Yes. After generating, press Copy teams. Each team goes on its own line, such as Team 1 (3): Alex, Sam, Riley, so you can paste the list into a group chat, an email, or a slide.",
      },
      {
        question: "Can it give teams random names?",
        answer:
          "Yes. Switch on Give teams random names before or after you press Generate teams, and each team gets a two-word name such as Cosmic Otters or Brave Owls instead of Team 1 and Team 2. Names never repeat within one set of teams, New names swaps them without reshuffling anyone, and Copy teams includes them.",
      },
      {
        question: "Can it make random pairs?",
        answer:
          "Yes. For an even roster, press Per team and type 2 in People per team: 10 names become 5 pairs. For an odd roster, press Teams instead and type half the roster, rounded down, in Number of teams: 9 names become 4 teams, one of three and three pairs. Per team with 2 on 9 names would make 5 teams and leave one person on their own.",
      },
      {
        question: "Does it balance skill levels automatically?",
        answer:
          "No. Random assignment spreads players evenly over many runs by chance, not by skill; for strict skill balance, order star players manually across teams yourself before generating.",
      },
      {
        question: "Are duplicate names merged into one team slot?",
        answer:
          "No. Each line in the roster is treated as its own participant, even if the text matches another line exactly, so a repeated name can land on either team independently.",
      },
      {
        question: "Does the team split stay fair if the roster does not divide evenly?",
        answer:
          "Yes. Teams differ by at most one person. With 7 participants split into 3 teams, for example, one team gets 3 and the other two get 2 each, never a team of 1 or a team left empty.",
      },
      {
        question: "Can I reuse the same roster weekly?",
        answer:
          "Paste the same list each time, or keep the tab open. Each Generate teams press reshuffles from scratch and does not remember or avoid earlier weeks' groupings.",
      },
      {
        question: "Can I still just spin for one random pick instead of full teams?",
        answer:
          "Yes. The spin wheel below the team controls uses the same roster and gives a single random result without creating any teams.",
      },
    ],
    relatedWheels: [
      { slug: "random-student-picker", anchor: "Pick students for teams" },
      { slug: "random-name-picker-wheel", anchor: "Name picker for captains" },
      { slug: "classroom-spinner", anchor: "Classroom spinner hub" },
      { slug: "nba-team-picker-wheel", anchor: "NBA team draw for 2K nights" },
      { slug: "nfl-team-picker-wheel", anchor: "NFL team draw for Madden nights" },
      { slug: "secret-santa-wheel-generator", anchor: "Holiday gift assignments" },
    ],
  },

  "winner-picker-wheel": {
    directAnswer:
      "The Winner Picker Wheel draws one or more giveaway winners from a pasted list of Instagram or TikTok handles, cleaning up duplicates and formatting automatically, then spins once per winner and auto-removes each pick so prize tiers never repeat a name. Paste @handles, set how many winners you need, spin on camera, and use the proof and share controls to back up your announcement. This covers the random draw only; US sweepstakes still need written official rules and are not something this page provides legal advice on.",
    title: "Winner Picker Wheel, IG and TikTok Draws",
    metaDescription:
      "Paste commenter @handles, remove duplicate entries, spin live, and screen-record proof for Instagram or TikTok giveaway winners.",
    useCases: [
      {
        heading: "Instagram comment giveaways",
        body: "Export eligible usernames, paste them in with or without the @ sign, spin on camera, and post the recording to your Story. Typing a name without an @ still works, the tool adds one automatically.",
      },
      {
        heading: "TikTok live prize drops",
        body: "Hosts spin between songs so chat sees the exact moment a handle wins merch. Set Winners to draw to 1 for a single quick pick between songs, no need to wait for a removal animation.",
      },
      {
        heading: "Multi-tier prize rounds",
        body: "Set Winners to draw to the number of prizes, such as 3 for grand prize plus two runner-ups, and spin repeatedly. Each picked name is removed automatically after about a second, so later spins only draw from people who have not already won, down to the last two remaining entrants.",
      },
      {
        heading: "Local business raffles",
        body: "Coffee shops paste receipt numbers or emails, spin at closing time, and email the clip to participants. Commas also separate entries, so a comma-separated export works without reformatting into one name per line first.",
      },
      {
        heading: "A single clean pick with no setup",
        body: "Leave the paste box empty and the wheel still works, loaded with six example handles so you can test the spin, timing, and proof link before pasting your real entrant list.",
      },
    ],
    howToSteps: [
      "Paste your entrant list into the box, one handle per line or separated by commas. Leave it blank to try the tool first; six example handles load automatically until you paste your own.",
      "Each entry is formatted to start with exactly one @ sign, even if you typed it without one or with several. Duplicate handles are detected without case sensitivity and removed, and the page shows how many were removed.",
      "Set Winners to draw. For more than one winner, each spin removes the picked name automatically; for exactly one winner, no removal happens since the draw finishes after a single spin.",
      "Spin the wheel. If Winners to draw is more than 1, keep spinning. Each new unique name is added to the Winners list until it reaches the number you asked for.",
      "The proof and share controls appear once the Winners list is complete. Use Reset draw at any point to clear the current winners and spin again from the full list.",
      "Screen record the spins as your own evidence for followers; the proof link is a timestamped record of the draw, not a replacement for that recording or for written contest rules.",
    ],
    supplementalSections: [
      {
        heading: "How @handle cleanup works",
        body: "Typing a name with no @ sign, one @ sign, or several in a row all normalize to exactly one leading @. Duplicate detection then compares handles without case sensitivity, so \"@Alex\" and \"@alex\" count as the same entrant; whichever spelling appears first in your pasted list is the one that stays on the wheel, and the later copy is dropped silently from the count shown under the box.",
      },
      {
        heading: "Why remove-after-pick stops at two remaining entries",
        body: "When Winners to draw is more than 1, a picked name is removed from the wheel about 1.2 seconds after the spin stops, but removal pauses once only two entrants remain. That is the same rule the Random Name Picker Wheel uses: the wheel never empties itself down to one or zero names, so the final two entrants stay available even if the draw technically still needs more unique winners.",
      },
      {
        heading: "Asking for more winners than you have entrants",
        body: "Because removal stops at two remaining names, a draw that asks for more unique winners than there are entrants on the list can never finish. For example, setting Winners to draw to 5 with only 3 unique handles pasted means the Winners list can reach at most 3 names; the proof and share controls, which only appear once the list reaches the number requested, will never show up. Keep Winners to draw at or below your entrant count.",
      },
      {
        heading: "The Winners to draw field has the same soft limit as other tools here",
        body: "Its spinner arrows stop at 20, matching the Team Generator Wheel and Random Number Wheel fields, but typing a bigger number directly is not blocked by the field itself. The number that actually matters is your entrant count, for the reason above, not the 20 shown next to the arrows.",
      },
    ],
    faqs: [
      {
        question: "How do I handle duplicate entries?",
        answer:
          "You do not need to. Duplicate @handles are detected without case sensitivity and removed automatically as soon as you paste the list, and the page shows how many were removed.",
      },
      {
        question: "What proof should I save for followers?",
        answer:
          "Screen record the full spin, note the date, and share the clip or a hosted link in your winner announcement post. The built-in proof link is a timestamped record of the draw, not a substitute for that recording.",
      },
      {
        question: "Does this satisfy US contest disclosure rules?",
        answer:
          "No. You still need written official rules covering eligibility, odds and \"no purchase necessary\" wording, and should consult counsel for a regulated promotion; this page only randomizes the pick.",
      },
      {
        question: "Can I pick multiple winners in one session?",
        answer:
          "Yes. Set Winners to draw to the number you need and keep spinning. Each unique name is removed from the wheel after its pick, down to the last two entrants, and added to the Winners list until it is full.",
      },
      {
        question: "What happens if I ask for more winners than I have entrants?",
        answer:
          "The draw cannot complete. Removal stops once two entrants remain, so the Winners list can never reach a target higher than your entrant count, and the proof controls only appear once that target is met.",
      },
      {
        question: "Can Winners to draw go above the 20 shown on the field?",
        answer:
          "Yes, typing a larger number directly still works. The field's arrows stop at 20, but the real limit on how many winners you can draw is your entrant count, not that number.",
      },
      {
        question: "What happens if I clear the paste box?",
        answer:
          "The wheel falls back to six example handles rather than showing an empty wheel, so you always have something to test a spin with.",
      },
      {
        question: "Does it pull comments automatically from Instagram?",
        answer:
          "No API import. You paste the eligible list you exported or copied from the platform yourself.",
      },
    ],
    relatedWheels: [
      { slug: "random-name-picker-wheel", anchor: "General random name picker" },
      { slug: "secret-santa-wheel-generator", anchor: "Holiday name assignment" },
      { slug: "raffle-wheel", anchor: "Multi-winner prize draw" },
      { slug: "coin-flip-wheel", anchor: "Coin-flip tiebreaker" },
      { slug: "random-number-wheel", anchor: "Numbered ticket draw" },
    ],
  },

  "pick-out-of-a-hat-generator": {
    directAnswer:
      "The Pick Out of a Hat Generator replaces crumpled paper slips with a digital draw that feels like reaching into a top hat. Paste names or ticket numbers, spin, and reveal one random entry while optionally removing it from the pool for the next round. PTA raffles, podcast giveaways, and coffee clubs use it when nobody brought a real hat.",
    title: "Pick Out of a Hat, Digital Name Draw",
    metaDescription:
      "Forgot the paper slips? Paste names into our magic hat spinner, draw winners fairly, and remove picks so nobody wins twice.",
    useCases: [
      {
        heading: "School carnival booths",
        body: "Volunteers spin for prize bucket numbers while kids watch the colorful wheel instead of a fishbowl.",
      },
      {
        heading: "Podcast listener drawings",
        body: "Hosts paste Patreon names, spin on-air, and read the winner live with audible drumroll energy.",
      },
      {
        heading: "Office coffee fund",
        body: "Teams spin monthly to pick who buys beans, removing names until everyone contributes once.",
      },
      {
        heading: "Wedding reception games",
        body: "MCs spin among guest table numbers for bouquet-adjacent mini prizes.",
      },
    ],
    faqs: [
      {
        question: "How is this different from Wheel of Names?",
        answer:
          "Same fair random engine, this page frames the experience as a classic hat draw for users searching that phrase.",
      },
      {
        question: "Can I put numbers instead of names?",
        answer:
          "Yes. Ticket stubs, bingo cards, or seat numbers work as slice text.",
      },
      {
        question: "What happens after someone wins?",
        answer:
          "Remove or deactivate that entry so subsequent draws only include remaining slips.",
      },
      {
        question: "Does it work on a phone at the event?",
        answer:
          "The responsive layout fits phones held by emcees walking the crowd.",
      },
    ],
    relatedWheels: [
      { slug: "random-name-picker-wheel", anchor: "Wheel of Names picker" },
      { slug: "winner-picker-wheel", anchor: "Giveaway winner spinner" },
      { slug: "secret-santa-wheel-generator", anchor: "Secret Santa hat draw" },
      { slug: "random-number-wheel", anchor: "Numbered ticket spinner" },
      { slug: "instagram-wheel-picker", anchor: "Social media comment draw" },
      { slug: "coin-flip-wheel", anchor: "Quick hat-or-tails flip" },
    ],
  },

  "nfl-team-picker-wheel": {
    directAnswer:
      "This random NFL team generator is a wheel of all 32 NFL teams, and one press narrows it to the AFC, the NFC or a single division such as the NFC North. Each spin shows the full team name with its conference and division. Type up to 12 player names and the page hands each spin to the next player, and the remove switch takes every team off once it is drawn, so a Madden tournament never deals the same team twice.",
    title: "Random NFL Team Generator, Spin All 32 NFL Teams",
    h1: "Random NFL Team Generator, Spin All 32 NFL Teams",
    metaDescription:
      "Random NFL team generator and NFL team wheel: spin all 32 teams, the AFC or NFC, or one division, and hand out teams for Madden with no repeats.",
    useCases: [
      {
        heading: "Madden tournaments",
        body: "Type every player's name, switch on Remove each NFL team, and spin once per player. Nobody gets to pick their favourite, and nobody ends up with the same team as someone else.",
      },
      {
        heading: "Playoff party pools",
        body: "Give each guest a random team before the playoffs start. With Remove switched on, each of the 32 teams goes to one person only, and the log under the wheel is the record of who has whom.",
      },
      {
        heading: "Division rivalry nights",
        body: "Press a division button, such as NFC North or AFC West, to put just those 4 teams on the wheel and settle which rivalry game to watch or replay first.",
      },
      {
        heading: "Fantasy league side bets",
        body: "League members each spin for an NFL team to follow for the week, a light extra game that sits alongside the real fantasy draft rather than replacing it.",
      },
      {
        heading: "Geography and map lessons",
        body: "Teachers spin a team and ask students to find its city on a map. The result card gives the full name, such as Jacksonville Jaguars, so the city is always part of the answer.",
      },
    ],
    howToSteps: [
      "Open the page. All 32 NFL teams are on the wheel, shown by nickname so every name fits a slice.",
      "To narrow it down, press AFC (16) or NFC (16), or one of the 8 division buttons, such as AFC East (4). Press All 32 teams to bring everyone back.",
      "Optional: type player names under Players, one per line or separated by commas, up to 12. Each spin then goes to the next name in order.",
      "Optional: switch on Remove each NFL team after it is picked, so the same team cannot come up twice.",
      "Press SPIN THE WHEEL. The result card shows the full team name, its conference and division, and the player it went to. Every pick is added to the Teams picked list.",
    ],
    supplementalSections: [
      {
        heading: "What each button puts on the wheel",
        body: "All 32 teams gives each team a 1 in 32 chance, about 3.1%, on every spin. AFC or NFC puts 16 teams on the wheel, 1 in 16 or 6.25% each, and a division puts 4, so each has a 1 in 4 chance, 25%. With Remove switched on, the odds rise for the teams still on the wheel after each pick.",
      },
      {
        heading: "How the team list was checked",
        body: "The 32 teams and their conferences come from the NFL's own teams page, and the 8 divisions from its division standings page, both read on 22 December 2026. The wheel shows nicknames such as Commanders or Buccaneers because a slice holds at most 20 characters and some full names are longer; the full name appears in the result card after the spin.",
      },
      {
        heading: "How a spin is settled",
        body: "When you press spin, your browser's cryptographic random number generator, crypto.getRandomValues, picks the stopping point straight away, with Math.random only as a fallback in browsers without it. The spinning animation shows that result rather than deciding it, and every team on the wheel has an equal slice.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no logos, rosters, ratings, schedules or live scores, and it does not know which teams are in the playoffs. Player names, picks and edits last only for the current visit. This page is not affiliated with or endorsed by the NFL or any team; team names are used only to identify the teams.",
      },
    ],
    faqs: [
      {
        question: "Does the wheel include all 32 NFL teams?",
        answer:
          "Yes. All 32 teams load when the page opens, checked against the NFL's own teams page on 22 December 2026. Press AFC, NFC or a division button to spin a smaller group.",
      },
      {
        question: "How do I spin for one conference or division?",
        answer:
          "Press AFC (16) or NFC (16) for a conference, or a division button such as NFC West (4). The wheel reloads with just those teams. Press All 32 teams to go back to the full league.",
      },
      {
        question: "How do I give each player a different team?",
        answer:
          "Type the players' names under Players, one per line or separated by commas, and switch on Remove each NFL team after it is picked. Each spin goes to the next name in order, and a team that has been drawn leaves the wheel, so no two players get the same team. The wheel always keeps at least 2 slices, so a single division of 4 teams gives different teams to 3 players; use a conference or all 32 for bigger groups.",
      },
      {
        question: "What are the odds of landing on a specific team?",
        answer:
          "With all 32 teams, each has a 1 in 32 chance, about 3.1%. With one conference it is 1 in 16, 6.25%, and with one division 1 in 4, 25%. Every slice is the same size.",
      },
      {
        question: "Why does the wheel show nicknames instead of full names?",
        answer:
          "A slice holds at most 20 characters, and names such as Washington Commanders are longer. The result card shows the full name, conference and division after every spin.",
      },
      {
        question: "Can I spin college football teams instead?",
        answer:
          "Yes, with your own list. Press Clear all in the entries list, paste one team per line into Bulk Add Entries and press Add all lines to wheel. The conference and division details only appear for the 32 NFL teams.",
      },
      {
        question: "Is this an official NFL tool?",
        answer:
          "No. It is an independent spinner and is not affiliated with or endorsed by the NFL or any team. Team names are used only to identify the teams.",
      },
    ],
    relatedWheels: [
      { slug: "nba-team-picker-wheel", anchor: "NBA team generator wheel" },
      { slug: "team-generator-wheel", anchor: "Split players into teams" },
      { slug: "coin-flip-wheel", anchor: "Coin toss for kickoff" },
      { slug: "random-number-wheel", anchor: "Draft slot numbers" },
      { slug: "college-football-team-picker-wheel", anchor: "Random college football team" },
      { slug: "mlb-team-picker-wheel", anchor: "Random MLB team generator" },
    ],
  },
  "nba-team-picker-wheel": {
    directAnswer:
      "This random NBA team generator spins all 30 NBA teams, or just the Eastern or Western Conference, or one division such as the Pacific. After every spin the result card names the full team, such as Golden State Warriors, along with its conference and division. Add up to 12 player names and each spin goes to the next player, and the remove switch takes every team off once it is drawn, so an NBA 2K tournament or a party pool never hands out the same team twice.",
    title: "Random NBA Team Generator, Spin All 30 NBA Teams",
    h1: "Random NBA Team Generator, Spin All 30 NBA Teams",
    metaDescription:
      "Random NBA team generator: spin all 30 teams, one conference or one division. Add players to hand out teams for NBA 2K or a pool, with no repeats.",
    useCases: [
      {
        heading: "NBA 2K tournaments",
        body: "List the players, turn on Remove each NBA team, then spin one time for every person in the room. Everyone gets a different team, and nobody can claim the strongest roster by picking first.",
      },
      {
        heading: "Playoff and bracket pools",
        body: "Hand out teams to friends before the season or the playoffs. With all 30 teams and Remove on, each team goes to one person, and the Teams picked list keeps the record.",
      },
      {
        heading: "Conference-only drafts",
        body: "Press Eastern Conference or Western Conference to put 15 teams on the wheel, useful when a league or a video game mode only uses one side of the bracket.",
      },
      {
        heading: "Team to follow for the season",
        body: "New basketball fans who have no team yet can spin once and follow whichever team comes up, a low-pressure way to start watching games.",
      },
      {
        heading: "Classroom and club quizzes",
        body: "Spin a team and ask the group for its city or division. The result card gives the answer, so the person running the quiz does not need to look it up.",
      },
    ],
    howToSteps: [
      "Open the page. All 30 NBA teams are on the wheel, shown by nickname so every name fits a slice.",
      "To narrow it down, press Eastern Conference (15) or Western Conference (15), or one of the 6 division buttons, such as Pacific (5). Press All 30 teams to bring everyone back.",
      "Optional: list up to 12 players in the Players box, either on separate lines or with commas between them. Spins are handed out to them in the order you typed.",
      "Optional: turn on Remove each NBA team after it is picked to make sure no team is handed out twice.",
      "Press SPIN THE WHEEL. Under the wheel you see who the spin was for, the full name of the team they got, and where it sits in the league; the Teams picked list keeps a running record."
    ],
    supplementalSections: [
      {
        heading: "What each button puts on the wheel",
        body: "All 30 teams gives each team a 1 in 30 chance, about 3.3%, on every spin. A conference puts 15 teams on the wheel, about 6.7% each, and a division puts 5, so each has a 1 in 5 chance, 20%. Once Remove is on, each pick leaves fewer teams, so every team still waiting gets a slightly better chance.",
      },
      {
        heading: "How the team list was checked",
        body: "The 30 teams and 6 divisions come from the NBA's own teams page, read on 22 December 2026; the Eastern Conference holds the Atlantic, Central and Southeast divisions and the Western Conference the Northwest, Pacific and Southwest. In March 2026 the NBA's owners voted to explore expansion to Las Vegas and Seattle, but no new team plays yet, so the wheel has 30. Nicknames such as Timberwolves are used because a slice holds at most 20 characters; the full name appears in the result card.",
      },
      {
        heading: "How a spin is settled",
        body: "The stopping point is drawn the moment you press spin, using your browser's cryptographic random number generator (crypto.getRandomValues), with Math.random only in browsers that lack it. The animation then plays out that result. Every team has an equal slice, so none is favoured.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no logos, rosters, player ratings, schedules or live scores, and it does not track standings. Nothing you type here, including players and picks, is kept after you close or reload the page. This page is not affiliated with or endorsed by the NBA or any of its teams, and team names appear only so you can tell the teams apart.",
      },
    ],
    faqs: [
      {
        question: "Does the wheel include all 30 NBA teams?",
        answer:
          "Yes. All 30 teams load when the page opens, checked against the NBA's own teams page on 22 December 2026. Press a conference or division button to spin a smaller group.",
      },
      {
        question: "How do I spin only the Eastern or Western Conference?",
        answer:
          "Press Eastern Conference (15) or Western Conference (15). The wheel reloads with those 15 teams. Division buttons, such as Atlantic (5), narrow it further, and All 30 teams brings everyone back.",
      },
      {
        question: "How do I hand a different NBA team to each player?",
        answer:
          "Put everyone's name in the Players box and turn on Remove each NBA team after it is picked. The page works through the names in order, and a team that has already come up drops off the wheel, so nobody shares a team. The wheel always keeps at least 2 slices, so a division of 5 teams gives different teams to 4 players; use a conference or all 30 for bigger groups.",
      },
      {
        question: "What is the chance of getting one particular NBA team?",
        answer:
          "With all 30 teams, each has a 1 in 30 chance, about 3.3%. With one conference it is 1 in 15, about 6.7%, and with one division 1 in 5, 20%. Each team has a slice of identical width.",
      },
      {
        question: "Will new expansion teams be added?",
        answer:
          "When they actually join the league. As of December 2026 the NBA has only voted to explore expansion to Las Vegas and Seattle, so the wheel has the 30 current teams. You can add any team yourself through Bulk Add Entries.",
      },
      {
        question: "Is this an official NBA tool?",
        answer:
          "No. It is an independent spinner with no connection to the NBA or its teams, which have not endorsed it. Team names appear only so you can tell the teams apart.",
      },
    ],
    relatedWheels: [
      { slug: "nfl-team-picker-wheel", anchor: "NFL team wheel" },
      { slug: "team-generator-wheel", anchor: "Split players into teams" },
      { slug: "coin-flip-wheel", anchor: "Coin flip for first possession" },
      { slug: "random-number-wheel", anchor: "Jersey number picker" },
      { slug: "mlb-team-picker-wheel", anchor: "Random MLB team generator" },
      { slug: "nhl-team-picker-wheel", anchor: "Random NHL team generator" },
    ],
  },
  "mlb-team-picker-wheel": {
    directAnswer:
      "This random MLB team generator puts all 30 Major League Baseball teams on one wheel, with buttons for the American League, the National League and each of the six divisions, such as the NL West. Every result names the full club, for example Seattle Mariners, plus its league and division. List up to 12 players to hand out teams in turn, and switch on removal so a franchise mode draft never gives two people the same club.",
    title: "Random MLB Team Generator, Spin All 30 MLB Teams",
    h1: "Random MLB Team Generator, Spin All 30 MLB Teams",
    metaDescription:
      "Random MLB team generator: spin all 30 baseball teams, the AL or NL, or one division. Hand out teams to players for a franchise draft with no repeats.",
    useCases: [
      { heading: "Franchise mode drafts", body: "Friends who share a baseball video game type their names, turn on removal and spin once each, so every person starts a franchise with a club nobody else has." },
      { heading: "A ballpark to visit", body: "Fans planning a road trip spin the 30 teams and go and see the club that comes up. Pressing NL West or AL East first keeps the trip inside one region." },
      { heading: "Opening Day office pools", body: "Each colleague draws one team before the season starts. The Teams picked list under the wheel is the record of who has which club." },
      { heading: "Fantasy league tiebreak themes", body: "Commissioners spin a division and give a bonus to whoever owns the most players from the clubs in it that week, a small extra rule on top of a normal league." },
      { heading: "Classroom geography warm-ups", body: "Teachers spin a club and ask which state or province its city is in. Toronto Blue Jays and the Athletics make for good discussion questions." },
    ],
    howToSteps: [
      "Open the page and all 30 MLB teams are already on the wheel, labelled by nickname.",
      "For a smaller draw press American League (15) or National League (15), or a division button such as AL Central (5). All 30 teams puts the whole league back.",
      "If several people are taking part, write their names in the Players box, separated by commas or new lines; spins go to them in that order.",
      "Turn on Remove each MLB team after it is picked when every person should get a different club.",
      "Press SPIN THE WHEEL and read the result card for the full club name, its league and its division.",
    ],
    supplementalSections: [
      { heading: "Odds for each button", body: "With all 30 teams every club has a 1 in 30 chance, about 3.3%. One league holds 15 clubs, so each is about 6.7%, and one division holds 5, so each is 20%. Removal raises the chance for the clubs left after every pick." },
      { heading: "Where the team list comes from", body: "The 30 clubs, their leagues and divisions were checked against MLB's own team page on 22 December 2026. MLB's team page lists one club simply as the Athletics, with no city, and the wheel does the same. Nicknames go on the slices because a slice fits 20 characters at most." },
      { heading: "How the draw works", body: "Pressing spin asks your browser's cryptographic random number generator for the result first, falling back to Math.random only where that is missing, and the animation then plays it out. Each club takes the same share of the wheel." },
      { heading: "Limits and what is not included", body: "There are no logos, rosters, player ratings, schedules or scores. The wheel keeps at least 2 slices, so a single division of 5 gives different clubs to 4 players. Typed names and picks disappear when the page reloads. This tool is not affiliated with or endorsed by Major League Baseball or any club." },
    ],
    faqs: [
      { question: "Does it include all 30 MLB teams?", answer: "Yes. Every one of the 30 clubs is on the wheel when the page opens, checked against MLB's team page on 22 December 2026." },
      { question: "Can I spin only American League or National League teams?", answer: "Yes. American League (15) and National League (15) each reload the wheel with one league, and the six division buttons narrow it to 5 clubs." },
      { question: "How do I give each player a different MLB team?", answer: "Write the names in the Players box and turn on Remove each MLB team after it is picked. Spins follow the order of the names, and a club that has come up leaves the wheel. A division of 5 covers 4 players, so use a league or all 30 for a bigger group." },
      { question: "What are the chances of landing on my team?", answer: "1 in 30, about 3.3%, with every club on the wheel; about 6.7% within one league; and 1 in 5, 20%, within one division." },
      { question: "Why is the Athletics team listed without a city?", answer: "Because MLB's own team page lists the club simply as the Athletics. The wheel follows the league's naming." },
      { question: "Is this an official MLB product?", answer: "No. It is an independent spinner with no link to Major League Baseball or its clubs, and club names are shown only to identify them." },
    ],
    relatedWheels: [
      { slug: "nfl-team-picker-wheel", anchor: "Random NFL team generator" },
      { slug: "nba-team-picker-wheel", anchor: "Random NBA team generator" },
      { slug: "nhl-team-picker-wheel", anchor: "Random NHL team generator" },
      { slug: "team-generator-wheel", anchor: "Split a roster into teams" },
      { slug: "coin-flip-wheel", anchor: "Coin toss for home team" },
      { slug: "random-number-wheel", anchor: "Jersey number draw" },
    ],
  },
  "nhl-team-picker-wheel": {
    directAnswer:
      "This random NHL team generator spins all 32 National Hockey League teams, or narrows the wheel to the Eastern or Western Conference or to one of four divisions such as the Metropolitan. Each landing shows the complete team name, conference and division. Add up to 12 players to deal teams in turn, and turn on removal for a hockey video game league where nobody may share a team.",
    title: "Random NHL Team Generator, Spin All 32 NHL Teams",
    h1: "Random NHL Team Generator, Spin All 32 NHL Teams",
    metaDescription:
      "Random NHL team generator: spin all 32 hockey teams, one conference or one division, and hand teams to players for a game night with no repeats.",
    useCases: [
      { heading: "Hockey video game nights", body: "Players enter their names, switch removal on and take one spin each, so the online league starts with 32 possible teams and no doubles." },
      { heading: "Playoff bracket parties", body: "Hosts give every guest a random team before the postseason. Press a conference button to keep the draw to the side of the bracket the party is following." },
      { heading: "Picking a team to follow", body: "Someone new to hockey spins once and adopts whatever comes up for the season, which is a low-stakes way to start watching." },
      { heading: "Rink trivia rounds", body: "A quizmaster spins a division and asks the room to name its 8 teams before the timer runs out." },
      { heading: "Jersey swap challenges", body: "Friends with a box of old jerseys spin to decide which team's colours each person wears to the next game night." },
    ],
    howToSteps: [
      "All 32 NHL teams load onto the wheel by nickname the moment the page opens.",
      "Use Eastern Conference (16) or Western Conference (16) to halve the field, or a division button such as Pacific (8) for 8 teams. All 32 teams restores the full league.",
      "Optionally fill in the Players box with up to 12 names, divided by commas or line breaks, to send each spin to the next person.",
      "Optionally switch on Remove each NHL team after it is picked so no team can be drawn twice.",
      "Press SPIN THE WHEEL; the result card gives the full team name with its conference and division, and the log keeps every pick.",
    ],
    supplementalSections: [
      { heading: "Chances per button", body: "All 32 teams means a 1 in 32 chance each, about 3.1%. A conference has 16 teams, 6.25% each, and a division has 8, so each team there has a 1 in 8 chance, 12.5%. With removal on, every pick improves the odds for the teams still waiting." },
      { heading: "How the list was checked", body: "Teams, conferences and divisions match the NHL's team page as read on 22 December 2026, including the Utah Mammoth in the Central Division. Nicknames such as Golden Knights and Maple Leafs fill the slices because each slice holds up to 20 characters." },
      { heading: "Fairness of each spin", body: "The result is picked by your browser's cryptographic random generator the instant you press spin, with Math.random used only by browsers without it. The animation shows that result, and all teams have slices of identical size." },
      { heading: "What it leaves out", body: "No logos, rosters, line combinations, standings or schedules. Two slices always stay on the wheel, so an 8-team division hands out different teams to 7 players. Reloading clears players and picks. The page is not affiliated with or endorsed by the National Hockey League or any team." },
    ],
    faqs: [
      { question: "Are all 32 NHL teams on the wheel?", answer: "Yes. The full league is there when the page opens, matching the NHL's team page as read on 22 December 2026." },
      { question: "Can I spin teams from one division only?", answer: "Yes. Atlantic, Metropolitan, Central and Pacific each put their 8 teams on the wheel, and the two conference buttons put 16." },
      { question: "How do I make sure every player gets a different NHL team?", answer: "Fill in the Players box and switch on Remove each NHL team after it is picked. The page works through the names in order and drops each team once it comes up. Because two slices always remain, one division serves 7 players; choose a conference or all 32 for more." },
      { question: "What are the odds for each team?", answer: "About 3.1% with all 32 teams, 6.25% inside a conference and 12.5% inside a division, since every slice is equal." },
      { question: "Is the Utah team included?", answer: "Yes, as the Utah Mammoth in the Central Division of the Western Conference, the name used on the NHL's team page." },
      { question: "Is this connected to the NHL?", answer: "No. It is an independent spinner that the NHL and its teams have not endorsed; team names are there only so you can recognise the teams." },
    ],
    relatedWheels: [
      { slug: "nba-team-picker-wheel", anchor: "Random NBA team generator" },
      { slug: "mlb-team-picker-wheel", anchor: "Random MLB team generator" },
      { slug: "nfl-team-picker-wheel", anchor: "Random NFL team generator" },
      { slug: "soccer-team-picker-wheel", anchor: "Random soccer club wheel" },
      { slug: "team-generator-wheel", anchor: "Make random pickup teams" },
      { slug: "coin-flip-wheel", anchor: "Coin toss for faceoff" },
    ],
  },
  "college-football-team-picker-wheel": {
    directAnswer:
      "This random college football team generator holds all 138 FBS programs for the 2026 season, from Alabama to Wyoming, with a button for each conference such as the SEC, Big Ten or the rebuilt Pac-12. The wheel shows school names and each result adds the nickname and conference. Add players to deal schools in turn for a college football video game dynasty, and turn on removal so nobody gets the same program.",
    title: "Random College Football Team Generator, All 138 FBS Teams",
    h1: "Random College Football Team Generator, All 138 FBS Teams",
    metaDescription:
      "Random college football team generator: spin all 138 FBS programs for 2026 or one conference, like the SEC or Big Ten, and hand schools to players.",
    useCases: [
      { heading: "Dynasty mode starts", body: "Players of a college football video game spin for the program they must build, often a smaller school they would never choose. Removal on means each person in a shared league gets a different school." },
      { heading: "Conference-only challenges", body: "Press Mountain West or Sun Belt to limit the draw to one conference, a popular way to force a rebuild with a smaller program." },
      { heading: "Saturday watch parties", body: "Each guest spins a school to cheer for during the weekend's games, which keeps a crowded viewing room interested in more than one matchup." },
      { heading: "Bowl season pools", body: "Friends assign schools at random before the bowl games and track who drew the most winners on the Teams picked list." },
      { heading: "Campus road trip ideas", body: "Families spin a conference near home and plan a stadium visit to whichever school lands." },
    ],
    howToSteps: [
      "The wheel opens with all 138 FBS programs for 2026, shown by school name. With that many slices the labels are small, so a conference button gives an easier wheel to read.",
      "Press a conference, for example SEC (16), Big Ten (18) or Pac-12 (8), or FBS Independents (2) for Notre Dame and UConn. All 138 teams brings every school back.",
      "Optionally type up to 12 player names in the Players box; the wheel deals schools to them one after another.",
      "Optionally switch on Remove each college football team after it is picked so no school is dealt twice.",
      "Press SPIN THE WHEEL; the result card shows the school with its nickname, such as Boise State Broncos, and its 2026 conference.",
    ],
    supplementalSections: [
      { heading: "Programs in each conference for 2026", body: "Big Ten 18, ACC 17, SEC 16, Big 12 16, American 14, Sun Belt 14, MAC 13, Conference USA 10, Mountain West 10, Pac-12 8 and FBS Independents 2, for 138 in total. With all of them on the wheel each school has a 1 in 138 chance, about 0.72%; inside the SEC it is 1 in 16, 6.25%." },
      { heading: "Where the list comes from", body: "Schools, nicknames and 2026 conferences were taken from a published list of FBS programs marked current for the 2026 season, read on 22 December 2026. It reflects 2026 moves such as Boise State, Colorado State, Fresno State, San Diego State, Utah State and Texas State joining the Pac-12. North Dakota State and Sacramento State are included as football-only members starting the move up to FBS in 2026, with full membership expected in 2028." },
      { heading: "How a school is chosen", body: "Your browser's cryptographic random number generator decides the landing spot as soon as you press spin, and Math.random is a fallback only in browsers that lack it. All schools have equal slices, so big programs are no more likely than small ones." },
      { heading: "What this wheel does not cover", body: "It lists FBS programs only, not FCS or lower divisions, and has no rankings, rosters, logos or schedules. Conference membership changes most years, so the list is dated. The wheel always keeps 2 slices, so an 8-team conference gives different schools to 7 players. Nothing typed is saved after a reload. The page is not affiliated with the NCAA, any conference or any school." },
    ],
    faqs: [
      { question: "How many college football teams are on the wheel?", answer: "All 138 FBS programs for the 2026 season. FCS and lower-division schools are not included." },
      { question: "Can I spin only SEC or Big Ten teams?", answer: "Yes. Every conference has its own button, such as SEC (16) and Big Ten (18), and FBS Independents (2) covers Notre Dame and UConn." },
      { question: "Which conference is each school in?", answer: "The result card shows each school's 2026 conference. For example, Boise State and Texas State are both in the rebuilt Pac-12 for 2026." },
      { question: "How do I hand a different school to each player?", answer: "List the players in the Players box and switch on Remove each college football team after it is picked. Schools are dealt in name order and drop off once chosen, so no one repeats a program." },
      { question: "Why are North Dakota State and Sacramento State included?", answer: "They join FBS conferences for football in 2026, the Mountain West and the MAC, while their move up from FCS completes in 2028. The source list counts them among the 138." },
      { question: "Is this an official NCAA tool?", answer: "No. It is an independent spinner, not affiliated with or endorsed by the NCAA, a conference or a school." },
    ],
    relatedWheels: [
      { slug: "nfl-team-picker-wheel", anchor: "Random NFL team generator" },
      { slug: "nba-team-picker-wheel", anchor: "Random NBA team generator" },
      { slug: "soccer-team-picker-wheel", anchor: "Random soccer club wheel" },
      { slug: "team-generator-wheel", anchor: "Split players into squads" },
      { slug: "coin-flip-wheel", anchor: "Overtime coin toss" },
      { slug: "random-number-wheel", anchor: "Pick a playbook number" },
    ],
  },
  "soccer-team-picker-wheel": {
    directAnswer:
      "This random soccer team generator spins the 96 clubs of Europe's top five leagues for the 2026-27 season: the Premier League, La Liga, the Bundesliga, Serie A and Ligue 1. One press keeps a single league on the wheel, and each result shows the club and its league. Enter up to 12 players to hand out clubs in turn, and turn on removal for a football video game career mode where every club goes to one person.",
    title: "Random Soccer Team Generator, Top 5 European Leagues",
    h1: "Random Soccer Team Generator, Top 5 European Leagues",
    metaDescription:
      "Random soccer team generator: spin 96 clubs from the Premier League, La Liga, Bundesliga, Serie A and Ligue 1 (2026-27), or one league at a time.",
    useCases: [
      { heading: "Career mode challenges", body: "Fans of football video games spin for the club they must manage this season, then try to win the league with it. Pressing one league keeps the challenge to that country." },
      { heading: "Online tournaments with friends", body: "Each player is given a different club, so the bracket mixes title favourites with newly promoted sides." },
      { heading: "Matchday watch picks", body: "Undecided viewers spin a club and watch its next fixture, a simple way to see more of Europe's leagues." },
      { heading: "Five-a-side kit nights", body: "Amateur teams spin to decide which club's colours to wear for a themed game." },
      { heading: "Football quiz rounds", body: "A host spins a club and asks for its stadium, city or manager, and the league label on the result card helps guests narrow it down." },
    ],
    howToSteps: [
      "All 96 clubs from the five leagues are on the wheel when the page opens, shown by their usual short names.",
      "Press Premier League (20), La Liga (20), Bundesliga (18), Serie A (20) or Ligue 1 (18) to spin one league. All 96 clubs returns to the full set.",
      "To share clubs out, type up to 12 names in the Players box, comma separated or one per line, and spins follow that order.",
      "Turn on Remove each soccer club after it is picked so the same club never comes up twice.",
      "Press SPIN THE WHEEL; the result card shows the club and its league, and the Clubs picked list records each spin.",
    ],
    supplementalSections: [
      { heading: "Clubs per league and the odds", body: "Premier League 20, La Liga 20, Serie A 20, Bundesliga 18 and Ligue 1 18, which makes 96. With all of them on the wheel each club has a 1 in 96 chance, about 1%. Inside a 20-club league it is 5%, and inside an 18-club league about 5.6%." },
      { heading: "Which season the lists cover", body: "Each list was checked on 22 December 2026 against the league's official site for the 2026-27 season: the Premier League and LALIGA club pages, the Bundesliga club page, and the Serie A and Ligue 1 standings. Promotion and relegation change these lists every summer, so they will be updated for 2027-28. Short names such as Bayern Munich, Inter and Paris Saint-Germain are used so each fits a slice." },
      { heading: "How the club is drawn", body: "As soon as you press spin, the browser's cryptographic random number generator chooses where the wheel stops, with Math.random only on browsers missing it. Every club has the same slice, whatever its league or size." },
      { heading: "What is outside the wheel", body: "Only these five leagues are included, not second divisions, other countries or national teams. There are no badges, squads, ratings or fixtures. The last 2 slices always stay on the wheel, so an 18-club league deals unique clubs to up to 12 players without trouble. Names and picks clear on reload. The page has no affiliation with any league or club." },
    ],
    faqs: [
      { question: "Which leagues are on the soccer wheel?", answer: "The Premier League, La Liga, the Bundesliga, Serie A and Ligue 1, with all 96 of their clubs for the 2026-27 season." },
      { question: "Can I spin only Premier League teams?", answer: "Yes. Press Premier League (20) and only its 20 clubs stay on the wheel. Each other league has its own button." },
      { question: "Are the club lists up to date?", answer: "They are the 2026-27 lists from each league's own site, checked on 22 December 2026, so this season's clubs are in and relegated clubs are out. The lists will be updated after next summer's promotions." },
      { question: "How do I give every player a different club?", answer: "Type the names in the Players box and turn on Remove each soccer club after it is picked. Clubs go to the names in order and leave the wheel once drawn." },
      { question: "What are the chances for one club?", answer: "About 1% with all 96, 5% inside a 20-club league and about 5.6% inside an 18-club league." },
      { question: "Is this linked to any league or club?", answer: "No. It is an independent spinner, not endorsed by the Premier League, LALIGA, the Bundesliga, Serie A, Ligue 1 or any club." },
    ],
    relatedWheels: [
      { slug: "nhl-team-picker-wheel", anchor: "Random NHL team generator" },
      { slug: "college-football-team-picker-wheel", anchor: "Random college football team" },
      { slug: "nfl-team-picker-wheel", anchor: "Random NFL team generator" },
      { slug: "team-generator-wheel", anchor: "Pick five-a-side teams" },
      { slug: "coin-flip-wheel", anchor: "Kickoff coin toss" },
      { slug: "random-number-wheel", anchor: "Random shirt number" },
    ],
  },

  "alphabet-spinner-wheel": {
    directAnswer:
      "This random letter generator is an A to Z alphabet wheel that picks one letter per spin, for phonics drills, Scattergories rounds, and spelling bees. One tap switches the wheel between all 26 letters, the 5 vowels or the 21 consonants, and another switches capitals to lowercase. Exclude letters already used so the next spin only offers the ones left. Kindergarten teachers project it on smartboards, ESL tutors randomize vocabulary starts, and party hosts spin before naming categories.",
    title: "Random Letter Generator, A to Z Alphabet Wheel Spinner",
    h1: "Random Letter Generator, A to Z Alphabet Wheel Spinner",
    metaDescription:
      "Random letter generator on an A to Z alphabet wheel. Spin capitals or lowercase, all letters, vowels or consonants, and exclude letters already used.",
    useCases: [
      {
        heading: "Kindergarten letter-of-the-day",
        body: "Spin, then uncheck the letter once the class has covered it, so the next spin only offers letters you have not done yet. Build the craft or phonics activity around whichever letter comes up. The page does not remember unchecked letters after a reload, so keep a list of the letters you have already done.",
      },
      {
        heading: "Scattergories starter",
        body: "Hosts spin one letter, and every answer that round must begin with it. Classic Scattergories letter dice leave out hard letters such as Q, U, V, X, Y and Z, so uncheck those six first. That leaves 20 letters, each with a 5% chance.",
      },
      {
        heading: "Spelling bee warm-ups",
        body: "To drill vowels, press Vowels so only A, E, I, O and U remain, each with a 20% chance, then spin once per word. Press Consonants for the other 21 letters when the class moves on to consonant blends.",
      },
      {
        heading: "Password game nights",
        body: "Teams spin letters to seed codenames before the guessing round begins. Spin once per team so every team starts from a different letter.",
      },
      {
        heading: "ESL vocabulary starts",
        body: "Tutors spin a letter and ask the learner to say three words that begin with it. Uncheck letters the learner finds especially hard, or add them back later as confidence grows.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel starts with all 26 capital letters, and the line under the checkboxes reads \"26 letters active on the wheel\".",
      "Under Set, press All letters, Vowels or Consonants. The wheel and the checkboxes switch to that set at once, with every letter in it checked.",
      "Under Case, press a to z for lowercase letters or A to Z for capitals. The letters you unchecked stay unchecked when you switch case.",
      "Uncheck any letter you want to leave out. The wheel rebuilds at once and the count updates. Every letter that stays has the same chance.",
      "Keep at least two letters checked. With fewer than two, the wheel is replaced by a message asking you to enable at least two letters.",
      "Optional: press Projector fullscreen for a classroom screen. The spin button becomes a large TAP TO SPIN control, and Exit projector returns to the normal page.",
      "Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The letter under the pointer when the wheel stops is the result.",
      "If a letter should not come up again, uncheck it before the next spin. Letters are not removed automatically after a spin.",
    ],
    supplementalSections: [
      {
        heading: "How the odds work",
        body: "Every active letter has a slice of the same size, so its chance is 1 divided by the number of active letters. With all 26 letters that is about 3.8% each. The Consonants set has 21 letters, about 4.8% each, and the Vowels set has 5, so 20% each. With 20 letters it is 5% each, and with only two letters left it is a plain 50/50. Switching between capitals and lowercase changes how the letters look, not the odds. Unchecking a letter never favours any other letter: the remaining letters simply share the odds equally.",
      },
      {
        heading: "How each spin is decided",
        body: "Your browser's cryptographic random generator, crypto.getRandomValues, decides the rotation the instant spin is pressed, falling back to Math.random only on browsers without that API. The spin itself is the outcome being revealed, not a cosmetic delay before one gets picked separately. Every active letter occupies an equal-sized slice, so none is favoured over another, and each spin stands entirely on its own regardless of what landed before. The full explanation is on our How Randomness Works page.",
      },
      {
        heading: "What this wheel does not do",
        body: "It does not remember which letters you used, check spelling or supply word lists. It gives you a random letter and leaves the game to you. For multiple-choice call-outs use the ABCD Spin Wheel, and for random words use the random word wheel.",
      },
    ],
    faqs: [
      {
        question: "How does exclude-letters work?",
        answer:
          "Uncheck a letter and it leaves the wheel immediately, so the next spin only considers the letters that are still checked. The checkboxes list only the letters in the current set, and the line under them shows how many are active. Pressing a set button again checks all of its letters.",
      },
      {
        question: "Are all letters equally likely?",
        answer:
          "Yes. Each active letter has a slice of the same size, so each has the same chance, about 3.8% with all 26 letters and higher as you uncheck more.",
      },
      {
        question: "Why does the wheel disappear?",
        answer:
          "The wheel needs at least two letters. If you uncheck all but one, it is replaced by a message asking you to enable at least two letters. Check another letter and the wheel returns.",
      },
      {
        question: "Does it remember my unchecked letters?",
        answer:
          "Not after a reload. The set, the case and the unchecked letters live only on the page you have open, and a reload goes back to all 26 capitals. Keep your own list if a game runs across several sessions.",
      },
      {
        question: "Can I spin lowercase letters?",
        answer:
          "Yes. Under Case, press a to z and every letter on the wheel and in the checkboxes turns lowercase. Press A to Z to go back to capitals. It works with all three sets.",
      },
      {
        question: "Is Y a vowel or a consonant on this wheel?",
        answer:
          "The Consonants set includes Y and the Vowels set does not, so Vowels gives exactly A, E, I, O and U. Y does work as a vowel in words such as gym and fly, so if your lesson counts it, press All letters and uncheck every consonant except Y. That leaves six letters, each with about a 16.7% chance.",
      },
      {
        question: "Is it smartboard friendly?",
        answer:
          "Use Projector fullscreen to expand the wheel with a large tap-to-spin button so back-row students can read slices clearly.",
      },
      {
        question: "Can it generate several random letters at once?",
        answer:
          "No. Each spin gives one letter. For a string of letters, spin once per letter and write each one down. Letters are not removed after a spin, so the same letter can come up twice. To stop that, uncheck each letter as it lands.",
      },
    ],
    relatedWheels: [
      { slug: "random-word-generator-wheel", anchor: "Random vocabulary word wheel" },
      { slug: "abcd-spin-wheel", anchor: "Multiple-choice ABCD spinner" },
      { slug: "random-student-picker", anchor: "Call on students fairly" },
      { slug: "random-name-picker-wheel", anchor: "Student name picker" },
      { slug: "what-to-draw-wheel", anchor: "Art prompt drawing wheel" },
      { slug: "random-country-wheel", anchor: "Geography letter quizzes" },
    ],
  },

  "random-word-generator-wheel": {
    directAnswer:
      "The Random Word Generator Wheel surfaces vocabulary words for Pictionary, Charades, creative writing, and ESL drills. Spin to land on nouns like Ocean or Whisper, then draw, act, or define the term. Authors break writer's block, teachers review spelling lists, and party hosts avoid repeating the same easy words every round by editing slices between games.",
    title: "Random Word Generator, Vocabulary Spinner",
    metaDescription:
      "Running Pictionary or fighting writer's block? Spin nouns and verbs from our word list or paste your own vocabulary for instant prompts.",
    useCases: [
      {
        heading: "Pictionary night",
        body: "Teams spin, sketch the word in sixty seconds, and score points before the timer buzzes.",
      },
      {
        heading: "Creative writing warm-ups",
        body: "Students spin three words and weave all three into a paragraph opening exercise.",
      },
      {
        heading: "ESL pronunciation pairs",
        body: "Tutors spin, learners use the word in a sentence, then spin again for the next partner.",
      },
      {
        heading: "Spelling bee practice",
        body: "Coaches load weekly lists so contestants rehearse whatever word appears.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default words: Apple, Galaxy, Ocean, Whisper, Dragon, Mountain, Journey, Secret, Sunlight and Castle.",
      "Press SPIN THE WHEEL. The word under the pointer when it stops is this round's prompt.",
      "Draw it for Pictionary, act it out for Charades, or use it as a writing or vocabulary prompt.",
      "Running a round where repeats would be unfair? Delete each word from the entries list under the wheel once it has been used, so later spins only draw from the words still left.",
      "Need classroom spelling words or a foreign-language list instead? Bulk-paste your own words into the entries list before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "Can I paste my own word list?",
        answer:
          "Bulk paste replaces defaults with classroom spelling words or foreign-language vocabulary.",
      },
      {
        question: "Are words filtered for kids?",
        answer:
          "Defaults are family-friendly; review custom lists before projecting in class.",
      },
      {
        question: "Does it generate definitions?",
        answer:
          "Only the word appears, you look up meanings or act them out in games.",
      },
      {
        question: "Can I weight harder words?",
        answer:
          "Duplicate challenging terms on multiple slices to make them appear more often.",
      },
      {
        question: "What are the odds of landing on a specific word?",
        answer:
          "With the default 10 words, each has an equal 1 in 10 chance, 10%, since every slice is the same size. Deleting a word after it comes up raises the odds on whichever words remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Equal odds, no word bank behind the scenes",
        body: "The 10 default words sit on equal-sized slices, each a 1 in 10 chance, 10%. There is no larger hidden word bank feeding fresh terms in; the wheel only ever draws from whatever list is currently loaded, default or pasted. Duplicating a tricky word across two or three slices is the only built-in way to raise its odds, since there is no separate weighting control.",
      },
      {
        heading: "How a spin actually picks the word",
        body: "The outcome is fixed the instant spin is pressed, not while the wheel is still turning for effect: the browser's cryptographic random number generator, crypto.getRandomValues, commits to a slice right away, falling back to Math.random only on browsers without that API. Every word on the wheel carries the same weight unless you duplicate one, and a word landing twice in a row is simply chance, not a pattern. The How Randomness Works page covers the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no dictionary lookup, no difficulty rating, and no built-in profanity filter beyond the family-friendly defaults it ships with, so review any pasted list before showing it to a class. Any custom list you paste in, spelling words or a foreign vocabulary set, lasts only for the current visit; reload the page, and the original 10 default words come back.",
      },
    ],
    relatedWheels: [
      { slug: "alphabet-spinner-wheel", anchor: "A-Z letter spinner" },
      { slug: "what-to-draw-wheel", anchor: "Drawing prompt wheel" },
      { slug: "abcd-spin-wheel", anchor: "Quiz letter ABCD wheel" },
      { slug: "random-animal-picker-wheel", anchor: "Animal vocabulary wheel" },
      { slug: "random-country-wheel", anchor: "Country name wheel" },
      { slug: "truth-or-dare-spinner-online", anchor: "Party game word dares" },
    ],
  },

  "random-country-wheel": {
    directAnswer:
      "Spin the wheel for countries: the Random Country Wheel picks one in a single spin. It opens with 10 well-known countries, and one press loads all 193 UN member states or a single UN region, such as Africa (54) or Europe (43). The result card shows each country's region, and an optional switch removes every pick so a geography quiz never repeats a country.",
    title: "Random Country Wheel, Pick From All 193 UN Members",
    h1: "Random Country Wheel, Pick From All 193 UN Members",
    metaDescription:
      "Spin a country wheel of all 193 UN members or one region, such as Europe (43). Remove each pick for quizzes and check its UN region on the result card.",
    useCases: [
      {
        heading: "Middle school geography bees",
        body: "Students spin, then recite capital cities before a five-second timer expires.",
      },
      {
        heading: "Travel bucket lists",
        body: "Couples spin among dream destinations and research flights for whichever nation appears.",
      },
      {
        heading: "Model UN prep",
        body: "Delegates spin to receive a random nation brief for mock debate practice.",
      },
      {
        heading: "Flag identification drills",
        body: "Spin a country, then name its flag colors and one neighboring nation before the timer runs out.",
      },
      {
        heading: "UNESCO heritage research",
        body: "High schoolers spin a nation, then present one UNESCO site located there with a photo and two facts.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default countries: USA, Japan, Brazil, France, India, Australia, Egypt, Canada, Italy and South Africa.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is the country for this round.",
      "Name the capital, flag colors, region, or another fact about that country before moving on. The result card under the region buttons shows the country's UN region and sub-region, so the region answer can be checked on the spot.",
      "Running a quiz where repeats would be unfair? Switch on Remove each country from the wheel after it is picked, so later spins only draw from the countries still on the wheel.",
      "Want a region or the full list? Press All UN members (193) or a region such as Europe (43), then choose 10, 20 or All. Draw a new set picks a fresh random set from the same region. For capital cities instead of country names, replace the entries list with your own before spinning.",
    ],
    faqs: [
      {
        question: "Does it include every UN member state?",
        answer:
          "Yes. All UN members (193) puts every member state on the wheel. The Holy See and the State of Palestine are UN observer states, not members, so they are not in the list, but you can type them in.",
      },
      {
        question: "How do I pick a random country?",
        answer:
          "Press All UN members (193), choose All, then press SPIN THE WHEEL. Every country gets an equal slice, so each has about a 0.52% chance. To narrow it down, press a region such as Asia (47) and choose 10, 20 or All.",
      },
      {
        question: "Can I filter by continent?",
        answer:
          "Yes, by UN region: Africa (54), Americas (35), Asia (47), Europe (43) and Oceania (14), following the UN's M49 standard. That standard has one Americas region rather than North and South America, puts Russia in Europe, and puts Türkiye, Cyprus, Georgia, Armenia, Azerbaijan and Kazakhstan in Asia. Use the region on the result card when a quiz follows the UN grouping.",
      },
      {
        question: "Does it show maps or flags?",
        answer:
          "Text labels only, learners look up visuals after the spin.",
      },
      {
        question: "Can I spin for capitals instead?",
        answer:
          "Replace country names with capital cities on the slices.",
      },
      {
        question: "Can I add territories and regions?",
        answer:
          "Paste any label you want, territories, states, or regions, into the entry list.",
      },
      {
        question: "What are the odds of landing on a specific country?",
        answer:
          "With the default 10 countries, each has an equal 1 in 10 chance, 10%, since every slice is the same size. Deleting countries after they come up raises the odds on whatever remains. With a set of 20 from a region each country is 1 in 20, 5%, and with all 193 members each is about 0.52%.",
      },
    ],
    supplementalSections: [
      {
        heading: "Building a full country list",
        body: "All UN members loads the 193 member states and each region button loads that region's members, so nothing needs pasting. The member list comes from the UN's member states page and the regions from the UN Statistics Division's M49 standard, both read on 21 December 2026. A few long official names are shortened to the common form, such as United Kingdom, Iran and DR Congo. Switch on Remove each country after it is picked so a class works through the whole set before any repeats.",
      },
      {
        heading: "The default odds and how a spin is settled",
        body: "The 10 default countries are equal slices, each a 1 in 10 chance, 10%. The result is not chosen as the wheel visibly slows down: pressing spin hands the outcome to the browser's cryptographic random number generator, crypto.getRandomValues, which commits to a country immediately, with Math.random as a fallback on browsers that lack that API. Every slice carries the same weight, so no country is favoured, and removing one after a quiz round changes the odds for everyone still on the wheel, not for that past spin. The How Randomness Works page has the full mechanism.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It holds no map or flag imagery of its own, so flag or location questions rely on learners looking the country up after the spin. Any custom list or region choice only lasts for the current visit to the page; reload it, and the original 10 default countries come back. It does not show capitals, which some countries split between cities or which are disputed, so capital questions need a separate reference.",
      },
    ],
    relatedWheels: [
      { slug: "random-travel-destination-wheel", anchor: "Vacation city picker" },
      { slug: "dinner-picker-wheel", anchor: "Cuisine wheel for dinner" },
      { slug: "random-student-picker", anchor: "Pick who answers the geography quiz" },
      { slug: "alphabet-spinner-wheel", anchor: "Capital starts-with letter game" },
      { slug: "random-color-wheel", anchor: "Flag color challenge" },
      { slug: "random-word-generator-wheel", anchor: "Foreign vocabulary words" },
    ],
  },

  "random-animal-picker-wheel": {
    directAnswer:
      "The Random Animal Picker Wheel selects creatures, from lions to penguins, for science reports, sketch prompts, and zoo-trip games. Young learners spin, then draw or research whichever animal appears, while art teachers assign daily wildlife studies. Customize slices for marine-only units or jungle habitats, and remove species after use so biodiversity lessons cover the whole wheel over time.",
    title: "Random Animal Picker, Wildlife Spinner",
    metaDescription:
      "Need a science fair topic or sketch subject? Spin lions, sharks, penguins, or your custom creature list and learn about whatever lands.",
    useCases: [
      {
        heading: "Elementary research reports",
        body: "Third graders spin, check out library books on that species, and present one fact Friday.",
      },
      {
        heading: "Daily sketch challenges",
        body: "Artists spin each morning and practice gesture drawing the assigned animal.",
      },
      {
        heading: "Zoo scavenger hunts",
        body: "Families spin before entering and race to photograph the chosen exhibit first.",
      },
      {
        heading: "Habitat sorting games",
        body: "Spin an animal, then classify it as land, sea, or sky dweller and name one adaptation that fits.",
      },
      {
        heading: "Scout badge requirements",
        body: "Troop leaders spin to assign which animal a scout must identify, sketch, or track for a nature badge.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default animals: Lion, Elephant, Shark, Eagle, Penguin, Tiger, Monkey, Dolphin, Kangaroo and Bear.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is the animal for this round.",
      "Research, sketch, or classify that animal before moving to the next spin.",
      "Running a longer unit? Delete each animal from the entries list under the wheel after it comes up, so the class works through the full set before any repeat.",
      "Need a themed set, ocean-only, extinct species, or a full class roster for a pet-chore game? Replace the entries list with your own list before spinning.",
    ],
    faqs: [
      {
        question: "Can I limit to ocean animals?",
        answer:
          "Clear defaults and paste sharks, whales, and octopus names only.",
      },
      {
        question: "Are extinct animals included?",
        answer:
          "Add dinosaurs or megafauna manually if your unit covers paleontology.",
      },
      {
        question: "Does it play animal sounds?",
        answer:
          "No audio, kids mimic sounds themselves during games.",
      },
      {
        question: "Can pet names go on the wheel?",
        answer:
          "Yes. Paste household pet names for chore assignment games.",
      },
      {
        question: "How many animals ship on the wheel?",
        answer:
          "10 default animals: Lion, Elephant, Shark, Eagle, Penguin, Tiger, Monkey, Dolphin, Kangaroo and Bear. Paste your own list, such as a full class roster or an ocean-only set, to replace them.",
      },
      {
        question: "What are the odds of landing on a specific animal?",
        answer:
          "With the default 10 animals, each has an equal 1 in 10 chance, 10%, since every slice is the same size. Deleting entries after they come up raises the odds on whatever remains.",
      },
    ],
    supplementalSections: [
      {
        heading: "Fair spins for young learners",
        body: "Each animal slice has equal width, so a lion is exactly as likely as a penguin. Spins use the same browser cryptography as every other wheel on this site, which keeps classroom draws transparent when parents or administrators ask how winners are chosen. Remove a species after it is assigned so your class cycles through the full list before any creature repeats.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no sound, image, or fact lookup built in; learners research or sketch the animal themselves after the spin. Any custom list, whether an ocean-only set or a class pet roster, only lasts for the current visit to the page; reloading it restores the original 10 default animals.",
      },
    ],
    relatedWheels: [
      { slug: "what-to-draw-wheel", anchor: "Creative drawing prompts" },
      { slug: "chinese-zodiac-wheel", anchor: "Zodiac animal wheel" },
      { slug: "random-country-wheel", anchor: "Native habitat countries" },
      { slug: "random-word-generator-wheel", anchor: "Animal vocabulary words" },
      { slug: "pokemon-randomizer-wheel", anchor: "Pokemon creature picker" },
      { slug: "bedtime-story-picker-wheel", anchor: "Animal bedtime stories" },
    ],
  },

  "random-day-picker-wheel": {
    directAnswer:
      "The Random Day Picker Wheel chooses weekdays, Monday through Sunday, for chore charts, study schedules, and toddler calendar lessons. Spin to assign dish duty, rotate which child picks dinner, or teach young kids the sequence of days with a colorful spinner. Swap slices for months when you need a random January-through-December picker instead of weekdays.",
    title: "Random Day Picker, Weekday Scheduler",
    metaDescription:
      "Assign chores or study blocks fairly. Spin Monday through Sunday, or swap in months, and let the calendar pick who does what.",
    useCases: [
      {
        heading: "Sibling chore rotation",
        body: "Each child spins; whichever day lands is their laundry responsibility that week.",
      },
      {
        heading: "Toddler calendar time",
        body: "Preschool teachers spin while singing days-of-the-week songs on circle rugs.",
      },
      {
        heading: "Study subject planner",
        body: "College students map calculus, history, and lab prep to specific weekdays via random assignment.",
      },
      {
        heading: "Weekly meeting themes",
        body: "Remote teams spin a weekday to decide which stand-up includes a show-and-tell segment.",
      },
      {
        heading: "Podcast release scheduling",
        body: "Indie hosts spin among Tue, Thu, and Sat to pick the next episode drop when their calendar is open.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with all 7 days: Monday through Sunday.",
      "Press SPIN THE WHEEL. The day under the pointer when it stops is the result.",
      "Assign the chore, study block, or meeting theme to that day.",
      "Running a chore rotation where every day should get used once? Delete each day from the entries list under the wheel after it is assigned, so later spins only draw from days not yet used.",
      "Want months instead of weekdays, or a weekend-only wheel? Replace the entries list with January through December, or delete the weekdays and keep only Saturday and Sunday, before spinning.",
    ],
    faqs: [
      {
        question: "Can I switch to months?",
        answer:
          "Replace weekday labels with January through December for monthly random picks.",
      },
      {
        question: "What if Saturday lands twice in a row?",
        answer:
          "Each spin is independent, remove Saturday temporarily if you need variety.",
      },
      {
        question: "Does it integrate with Google Calendar?",
        answer:
          "No export, you manually add the chosen day to your planner.",
      },
      {
        question: "Can I add holidays?",
        answer:
          "Insert Thanksgiving or Spring Break as custom slices alongside weekdays.",
      },
      {
        question: "Can I spin for weekends only?",
        answer:
          "Delete weekdays and keep Saturday and Sunday slices for weekend-only picks.",
      },
      {
        question: "What are the odds of landing on a specific day?",
        answer:
          "With all 7 default days on the wheel, each has an equal 1 in 7 chance, about 14.3%, since every slice is the same size. Deleting a day after it is used raises the odds on whichever days remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Calendar fairness for families",
        body: "Weekday slices are equal size, so Monday is no more likely than Friday. That matters when siblings track chore charts or when teachers rotate line-leader duty. Remove a day after it wins if you need each weekday used once before repeats, or swap in month names when you want a January-through-December picker instead.",
      },
      {
        heading: "How a spin is decided, and what carries over to months",
        body: "The browser's cryptographic random number generator, crypto.getRandomValues, settles the result the instant spin is pressed, with Math.random as a fallback only on browsers that lack it. Swapping the 7 weekday slices for 12 month names does not change the mechanism, only the odds: each of 12 equal months becomes about an 8.3% chance instead of the weekdays' 14.3%. Any swapped-in list, months, holidays, or a weekend-only pair, lasts only for the current visit; reloading the page restores the original 7 weekdays.",
      },
    ],
    relatedWheels: [
      { slug: "random-student-picker", anchor: "Daily student caller" },
      { slug: "self-care-wheel", anchor: "Daily wellness activity" },
      { slug: "exercise-picker-wheel", anchor: "Workout day randomizer" },
      { slug: "dinner-picker-wheel", anchor: "Meal plan by day" },
      { slug: "family-game-night-picker-wheel", anchor: "Game night scheduler" },
      { slug: "random-hobby-generator-wheel", anchor: "Weekend hobby picker" },
    ],
  },

  "random-student-picker": {
    directAnswer:
      "The Random Student Picker helps teachers call on learners fairly, with remove-after-pick mode on by default, a running session history, and a fullscreen classroom mode that hides the rest of the site for projectors. Paste your roster, spin, and the chosen name drops off the wheel automatically so every student is called once before anyone repeats. History logs who already went, which substitute teachers can trust on day one without asking.",
    title: "Random Student Picker, Classroom Fair Call",
    metaDescription:
      "Paste your class roster, spin in fullscreen mode, auto-remove picked students, and review session history so every kid gets a turn.",
    useCases: [
      {
        heading: "Cold-call reading rounds",
        body: "ELA teachers spin before each paragraph so shy readers know the wheel, not favoritism, decides who reads next. With Remove after pick on, nobody is called twice until the whole class has had a turn.",
      },
      {
        heading: "Lab partner assignment",
        body: "Science teachers spin once per table group needed. The wheel only names one student at a time, so pairing is a judgment call the teacher makes from the order spun, not something the wheel calculates.",
      },
      {
        heading: "Substitute teacher handoff",
        body: "Session history shows who already answered, numbered from the first call of the period, so a guest teacher picking up mid-lesson can see at a glance who is left without asking the class.",
      },
      {
        heading: "Reward seat picker",
        body: "Positive behavior classes spin for flexible seating passes once homework checks finish, using the same roster already loaded for the day.",
      },
      {
        heading: "Building a fresh roster each term",
        body: "Paste up to 400 names at once, one per line, replacing the 8 placeholder names. Pasted names are added on top of whatever is already on the wheel rather than swapped in, so press Clear all first if a new term's list should fully replace the last one.",
      },
      {
        heading: "Running the wheel on a classroom projector",
        body: "Press Fullscreen classroom before you spin. It hides the site header, navigation and footer entirely and leaves only the wheel and entry list filling the screen for back-row visibility.",
      },
    ],
    howToSteps: [
      "The wheel starts loaded with 8 placeholder names, Student 1 through Student 8. Paste your real roster to add to them, or press Clear all first to remove the placeholders.",
      "Use Bulk add entries to paste up to 400 names at once, one per line. Names longer than 20 characters are trimmed. Pasted names are added on top of the current list, not swapped in for it.",
      "Leave Remove after pick on, the default, so a called student drops off the wheel automatically after each spin. Turn it off if repeat picks are fine for your activity.",
      "Press Spin the wheel, or press Fullscreen classroom first for a projector view, where the spin button reads Tap to spin.",
      "Each pick is added to Session history at the top of the list, numbered so the most recent call has the highest number and the first call of the period is numbered 1.",
      "Press Exit fullscreen to return to the normal page, or Reset in the entries panel to restore the full roster if you turned Remove after pick on and want to start the rotation over.",
    ],
    supplementalSections: [
      {
        heading: "Bulk-pasted names add to the wheel, they do not replace it",
        body: "Pasting a new list through Bulk add entries appends those names to whatever is already loaded. Tested directly: starting from the 8 default placeholder names and pasting 2 more produced 10 total entries, not 2. To fully swap in a new class roster, press Clear all before pasting the new list.",
      },
      {
        heading: "How session history numbering works",
        body: "The most recent pick appears at the top of Session history, but the number next to each name counts up from the first pick of the session, so the newest entry carries the highest number and the oldest sits at the bottom labelled 1. A class with 5 names called so far shows the fifth pick at the top as \"5.\" and the very first call at the bottom as \"1.\"",
      },
      {
        heading: "Fullscreen mode hides the whole site around the wheel",
        body: "Pressing Fullscreen classroom covers the site header, the top navigation links and the footer with an opaque panel holding just the Classroom mode controls, the wheel and the entries list, confirmed by comparing a screenshot before and after. The rest of the page stays loaded behind that panel rather than being removed, so this is a visual overlay rather than a separate stripped-down layout, but the effect for anyone looking at the projector is the same: only the wheel and its controls are visible.",
      },
      {
        heading: "Remove after pick stops at the same two-entry floor as other tools",
        body: "With Remove after pick on, called students drop off the wheel until exactly two remain, then removal stops, the same rule the Random Name Picker Wheel and Winner Picker Wheel use. For a class that needs every single student called with none left over, plan on the last two names being drawn from a shrinking pair rather than the wheel ever reaching zero or one name on its own.",
      },
    ],
    faqs: [
      {
        question: "What is remove-after-pick mode?",
        answer:
          "When enabled, the default setting, the selected student leaves the active wheel automatically after each spin, down to the last two remaining, until you reset the roster.",
      },
      {
        question: "Does pasting a new roster replace the old one?",
        answer:
          "No. Bulk add entries adds the pasted names on top of whatever is already loaded. Press Clear all first if you want a completely new roster rather than a combined one.",
      },
      {
        question: "Where does session history appear, and how is it numbered?",
        answer:
          "A running list below the wheel shows names picked during the current class period, most recent at the top. The number next to each name counts up from the first pick, so the newest entry has the highest number and the first call of the period is numbered 1.",
      },
      {
        question: "How do I use fullscreen classroom mode?",
        answer:
          "Press Fullscreen classroom to hide the site header, navigation and footer and fill the screen with just the wheel and entry list, so back-row students on a projector can read the slices clearly. Press Exit fullscreen to return.",
      },
      {
        question: "How many names can I paste at once?",
        answer:
          "Up to 400 lines in one paste, with any name longer than 20 characters trimmed to fit a slice label.",
      },
      {
        question: "What happens once only two students are left with Remove after pick on?",
        answer:
          "Removal stops there. The wheel keeps the last two names available rather than shrinking to one or zero, so either of them can still be drawn.",
      },
      {
        question: "Can I import from Google Classroom?",
        answer:
          "Not directly. Copy names from your gradebook or class list and bulk paste them in; there is no LMS sync yet.",
      },
      {
        question: "Does it work offline after loading?",
        answer:
          "Spins run locally in your browser once the page has loaded, which helps when school Wi-Fi drops briefly mid-lesson.",
      },
    ],
    relatedWheels: [
      { slug: "random-name-picker-wheel", anchor: "General name picker wheel" },
      { slug: "team-generator-wheel", anchor: "Split students into teams" },
      { slug: "alphabet-spinner-wheel", anchor: "Letter-of-the-day spinner" },
      { slug: "abcd-spin-wheel", anchor: "Quiz answer ABCD wheel" },
      { slug: "random-number-wheel", anchor: "Math problem number picker" },
      { slug: "random-country-wheel", anchor: "Country wheel for geography quizzes" },
    ],
  },

  "what-to-draw-wheel": {
    directAnswer:
      "The What to Draw Wheel generates art prompts, a flying cat, haunted house, alien spaceship, when blank pages intimidate sketchers. Illustrators spin once before opening Procreate, art teachers assign warm-up subjects, and kids' camps run timed drawing races. Customize slices with anatomy drills or landscape themes, and delete prompts after use so weekly challenges never repeat until you reset the list.",
    title: "What to Draw Wheel, Art Prompt Generator",
    metaDescription:
      "Blank sketchbook staring back? Spin surreal, cute, or spooky drawing prompts and start sketching before perfectionism kicks in.",
    useCases: [
      {
        heading: "Inktober daily lists",
        body: "Artists paste thirty October prompts and spin each morning instead of following a fixed calendar order.",
      },
      {
        heading: "Middle school art class",
        body: "Teachers spin for five-minute gesture sketches before longer portrait units begin.",
      },
      {
        heading: "Twitch draw-alongs",
        body: "Streamers spin live so chat watches the prompt reveal in real time.",
      },
      {
        heading: "Family rainy-day crafts",
        body: "Parents spin with kids, then compare crayon interpretations on the fridge.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 7 default prompts: A flying cat, A futuristic city, A magical forest, An alien spaceship, A portrait of a friend, A haunted house and A cute monster.",
      "Press SPIN THE WHEEL. The prompt under the pointer when it stops is this round's subject.",
      "Grab a sketchbook or open your drawing app and start on that prompt.",
      "Running a month-long challenge like Inktober? Delete each prompt from the entries list under the wheel once you have drawn it, so later spins only draw from prompts not yet used.",
      "Want anatomy drills, landscapes, or your own thirty-day list instead? Replace the entries list with your own prompts before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "Are default prompts kid-safe?",
        answer:
          "Yes, flying cats and cute monsters dominate; edit slices if teens want edgier themes.",
      },
      {
        question: "Can I add reference links?",
        answer:
          "Slice text is plain words only, keep Pinterest tabs open separately.",
      },
      {
        question: "Does it specify medium?",
        answer:
          "Add tags like watercolor or pencil in the label text yourself.",
      },
      {
        question: "Can I spin twice for mashups?",
        answer:
          "Many artists spin twice and combine both prompts into one scene.",
      },
      {
        question: "What are the odds of landing on a specific prompt?",
        answer:
          "With the default 7 prompts, each has an equal 1 in 7 chance, about 14.3%, since every slice is the same size. Deleting a prompt once it is drawn raises the odds on whichever prompts remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Equal-odds prompts, not a curated daily calendar",
        body: "All 7 default prompts sit on equal-sized slices, so a haunted house is exactly as likely as a flying cat. Unlike a fixed thirty-day prompt calendar, nothing here is scheduled to a date; it is just whatever the wheel draws when you press spin, in whatever order that happens.",
      },
      {
        heading: "How the prompt is actually chosen",
        body: "The browser's cryptographic random number generator, crypto.getRandomValues, decides the slice the moment spin is pressed, before the wheel finishes turning for effect, falling back to Math.random only on browsers without that API. Every prompt carries equal weight, so repeats across sessions are coincidence, not a pattern in the code. The How Randomness Works page explains the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It names a subject only; it has no reference image search, no medium suggestion, and no difficulty rating built in. Any custom list you paste in, an Inktober calendar or an anatomy drill set, lasts only for the current visit; reload the page, and the original 7 default prompts come back.",
      },
    ],
    relatedWheels: [
      { slug: "random-color-wheel", anchor: "Three-marker color challenge" },
      { slug: "random-word-generator-wheel", anchor: "Vocabulary sketch prompts" },
      { slug: "random-animal-picker-wheel", anchor: "Draw this animal wheel" },
      { slug: "alphabet-spinner-wheel", anchor: "Draw something starting with…" },
      { slug: "pokemon-randomizer-wheel", anchor: "Draw this Pokemon wheel" },
      { slug: "random-hobby-generator-wheel", anchor: "Pick up drawing as a hobby" },
    ],
  },

  "abcd-spin-wheel": {
    directAnswer:
      "The ABCD Spin Wheel picks a random answer letter for multiple-choice call-outs. The Letters buttons set the wheel to AB, ABC, ABCD or ABCDE, so a two option question gets two slices and a five option question gets five. Teachers enable remove-after-pick so used letters drop out, open projector fullscreen for the smartboard, and review the answers-called list under the wheel. Equal letter slices keep blind-guess games fair during quiz review.",
    title: "ABCD Spin Wheel, Multiple Choice Picker",
    metaDescription:
      "Spin a random answer letter for 2, 3, 4 or 5 choice questions. Remove letters after each pick and use projector fullscreen for the class.",
    useCases: [
      { heading: "SAT practice games", body: "Tutors spin when a student is stuck between two choices, then discuss why the letter that came up was or was not correct. The aim is the discussion about the reasoning, not the guess itself." },
      { heading: "Projector review days", body: "Fullscreen classroom mode puts a large TAP TO SPIN control on the board. With Remove letter after pick on, letters that have already been called drop off the wheel, so a review round does not keep repeating the same answer." },
      { heading: "Workshop polling", body: "Write four discussion topics on the board, label them A to D, and spin to pick which breakout question starts. With Remove letter after pick on, the first two topics called drop away, and the final two can be settled with one more spin." },
      { heading: "Session logging", body: "The Answers called list shows which letters already came up, newest first and numbered from 1, so nobody has to argue about repeats halfway through the period." },
      { heading: "Placing the correct answer in a quiz", body: "When you write multiple-choice questions, spin to decide which letter holds the correct answer so your answer key does not fall into a pattern. Write the correct option in the spun letter's position, then fill in the rest." },
      { heading: "Questions with two or three options", body: "Set the wheel to AB when a question is down to two candidates, ABC for a three option item, or ABCDE when there are five. The slices resize so each letter still gets an equal share, and the Answers called list clears when you change the count so a new round starts from nothing." },
    ],
    howToSteps: [
      "Open the page. The wheel loads with four equal slices labelled A, B, C and D.",
      "Match the wheel to your question. The Letters buttons switch between AB, ABC, ABCD and ABCDE. Changing the count rebuilds the wheel and clears the Answers called list.",
      "Choose how letters repeat. Leave Remove letter after pick off if any letter may come up again, or switch it on to take each called letter off the wheel.",
      "For a classroom screen, press Projector fullscreen. The spin button becomes a large TAP TO SPIN control, and Exit projector returns to the normal layout.",
      "Spin the wheel. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is the letter.",
      "Read the Answers called list under the wheel. It shows every letter spun in this session, newest first, with numbers counting from the first spin.",
      "To start a fresh round, reload the page. The wheel returns to A, B, C and D and the list is cleared.",
    ],
    supplementalSections: [
      {
        heading: "How the odds work",
        body: "Each letter on the wheel gets an equal slice, so the chance of any one letter is one divided by how many are showing. That is 50% each on AB, about 33.3% on ABC, 25% on ABCD and 20% on ABCDE. If Remove letter after pick is on, every called letter leaves the wheel and the rest share the odds again, so a five letter wheel runs 20%, then 25%, then 33.3%, then 50%. Removal stops at two letters, so the wheel never runs out of options and the final pair always stays.",
      },
      {
        heading: "How each spin is decided",
        body: "Spin triggers your browser's cryptographic random number generator, crypto.getRandomValues, to pick the stopping point, with Math.random stepping in only when that API is missing. What plays out on screen is the real selection, not a staged reveal of a choice already made. A, B, C and D each take an equal-sized slice, so no answer letter is favoured over another, and removing a letter after use only shrinks the pool, it does not change the odds for what remains. More detail is on our How Randomness Works page.",
      },
      {
        heading: "What a random letter can and cannot do",
        body: "A random letter is not a clue about the right answer. It works well for call-outs, warm-ups and discussion prompts, and for placing answers in a quiz you are writing. It is not a way to grade a test, and for true or false questions the Yes or No Wheel is a closer fit.",
      },
    ],
    faqs: [
      { question: "Can I use fewer than four letters?", answer: "Yes. The Letters buttons set the wheel to AB, ABC, ABCD or ABCDE. The page opens on ABCD, and changing the count rebuilds the wheel and clears the Answers called list." },
      { question: "Can it pick between just A and B?", answer: "Yes. Tap AB and the wheel drops to two equal slices, each with a 50% chance. Remove letter after pick has no effect at two letters, because the wheel never goes below two options." },
      { question: "Is there an ABC wheel without D?", answer: "Tap ABC. The wheel rebuilds with three equal slices at about 33.3% each. If Remove letter after pick is on, the first call leaves two letters and removal then stops." },
      { question: "Are the letters equally likely?", answer: "Yes. Every slice is the same size, so each letter has an equal chance: 50% on AB, about 33.3% on ABC, 25% on ABCD and 20% on ABCDE. If you remove letters after each pick, the ones left share the odds equally." },
      { question: "What does remove letter after pick do?", answer: "After a spin, that letter drops from the wheel so the next spin only chooses among the letters left. It stops at two letters, so the wheel always has at least two options, and reloading the page restores the full set." },
      { question: "What is projector fullscreen?", answer: "It expands the wheel to a full-screen classroom layout with a large TAP TO SPIN button meant for smartboards and projectors. Exit projector returns to the normal page." },
      { question: "Where do I see past answers?", answer: "The Answers called list under the wheel keeps an ordered history of every letter spun this session, newest first. Reloading the page or changing the letter count clears it." },
      { question: "Does a random letter tell me the correct answer?", answer: "No. The letter is random and carries no information about which option is right, so use it for call-outs and discussion rather than for answering questions." },
    ],
    relatedWheels: [
      { slug: "alphabet-spinner-wheel", anchor: "Full alphabet A-Z spinner" },
      { slug: "yes-or-no-wheel", anchor: "True-false yes-no wheel" },
      { slug: "random-student-picker", anchor: "Pick who answers next" },
      { slug: "random-number-wheel", anchor: "Numeric quiz picker" },
      { slug: "classroom-spinner", anchor: "Classroom spinner hub" },
      { slug: "coin-flip-wheel", anchor: "Fifty-fifty answer coin flip" },
    ],
  },

  "twister-spinner-online": {
    directAnswer:
      "Lost the Twister spinner? This online Twister wheel spins all 16 classic moves, from Left Hand Red to Right Foot Green, each a 1 in 16 chance. A referee holds the phone beside the mat, types the players' names so every call says who moves, and can switch on Read each call aloud. Hands only or Feet only cuts the wheel to 8 moves for younger players.",
    title: "Twister Spinner Online, a Twister Wheel That Calls Moves",
    h1: "Twister Spinner Online, a Twister Wheel That Calls Moves",
    metaDescription:
      "Lost the Twister spinner? This Twister wheel spins all 16 moves, says whose turn it is and can read each call aloud. Hands only or feet only too.",
    useCases: [
      {
        heading: "Birthday party rescue",
        body: "Hosts pull up the online spinner when the original board piece vanished years ago.",
      },
      {
        heading: "Dorm game nights",
        body: "College students cast the spinner to a laptop while the mat covers the common-room floor.",
      },
      {
        heading: "Referee mode",
        body: "One person sits out, spins each round, and reads commands so players keep both hands free.",
      },
      {
        heading: "Outdoor picnic Twister",
        body: "Tablets sit on grass while wind would blow a lightweight plastic spinner away.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with all 16 classic Twister combinations ready: 4 limbs (Left Hand, Right Hand, Left Foot, Right Foot) crossed with 4 colors (Red, Yellow, Blue, Green). For younger players, press Hands only or Feet only to put just those 8 moves on the wheel.",
      "Pick one player to act as referee and hold the phone or tablet beside the mat. Optional: type the players' names in turn order under Players, so each spin goes to the next person and the referee does not have to track turns.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is the move, for example Right Foot Green.",
      "The call appears in large text with a color swatch, for example Right foot on green, with the player's name above it when you entered players. Turn on Read each call aloud if people on the mat cannot see the screen. Players move the matching hand or foot to a dot of that color.",
      "Spin again for the next player's turn. Keep going until someone loses their balance.",
      "Optional: edit any slice in the entries list under the wheel to swap in a party dare instead of a body-part move, for rounds where you want to mix the two.",
    ],
    supplementalSections: [
      {
        heading: "The full move list, in exact counts",
        body: "16 slices on the wheel, one for each combination of 4 limbs and 4 colors: Left Hand, Right Hand, Left Foot and Right Foot, each paired with Red, Yellow, Blue and Green. Every slice is the same size, so every move has a 1 in 16 chance, 6.25%, on each spin. Hands only and Feet only each leave 8 moves on the wheel, a 1 in 8 chance, 12.5%, for each.",
      },
      {
        heading: "How a result is actually chosen",
        body: "The outcome is not decided by the spin animation. When you press spin, the browser's cryptographic random number generator, crypto.getRandomValues, picks the result immediately, and the wheel then animates to land there; Math.random only steps in on browsers that lack that API. Because all 16 slices are equal, no limb-and-color combination is more likely than another, and what a previous spin landed on has no effect on the next one. The How Randomness Works page covers the full mechanism.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It does not watch the mat or check anyone's balance; a human referee still calls the result and judges the fall. Edited slices, such as a swapped-in dare, only last for the current visit to the page: closing the tab or reloading brings back the original 16 moves, since nothing typed in is saved between sessions. The player list and the call log are cleared on reload too. Read-aloud uses whatever speech voices your browser or device provides, so the voice varies by device and sound has to be on.",
      },
    ],
    faqs: [
      {
        question: "Are all classic moves included?",
        answer:
          "Yes, left and right hands and feet across red, yellow, blue, and green match the retail game.",
      },
      {
        question: "Can I add custom dares?",
        answer:
          "Edit slice text to mix Twister commands with party challenges if mats get too crowded. Edits last only for the current visit; reloading the page restores the original 16 moves.",
      },
      {
        question: "Does it work one-handed?",
        answer:
          "A single tap starts the spin, ideal when your other limbs are already tangled.",
      },
      {
        question: "Is audio available for calls?",
        answer:
          "Yes, optionally. Turn on Read each call aloud and the page speaks every result, with the player's name first when you have entered players. It uses the speech voices built into your browser or device, so sound has to be on, and the switch only appears in browsers that support speech.",
      },
      {
        question: "Can it keep track of whose turn it is?",
        answer:
          "Yes. Type the players' names under Players, one per line or separated by commas, up to 12. Each spin goes to the next name and the order wraps back to the first player. The log under the wheel records who got which move.",
      },
      {
        question: "What are the odds of a specific move?",
        answer:
          "Each of the 16 default moves has an equal 1 in 16 chance, 6.25%, since every slice on the wheel is the same size. With Hands only or Feet only there are 8 moves, so each is 1 in 8, 12.5%. Entering players does not change the odds; it only decides who the next call is for.",
      },
    ],
    relatedWheels: [
      { slug: "truth-or-dare-spinner-online", anchor: "Truth or dare party wheel" },
      { slug: "family-game-night-picker-wheel", anchor: "Family board game picker" },
      { slug: "random-color-wheel", anchor: "Color-only challenge wheel" },
      { slug: "exercise-picker-wheel", anchor: "Fitness dare wheel" },
      { slug: "random-number-wheel", anchor: "Timer round numbers" },
      { slug: "yes-or-no-wheel", anchor: "Play again yes-no wheel" },
    ],
  },

  "fast-food-wheel": {
    directAnswer:
      "The Fast Food Wheel picks chains like Taco Bell, Wendy's, or local spots when lunch debates stall at the office. Load drive-thru favorites, spin once, and whoever suggested the wheel pays, or follow house rules. Road trips, dorm dinners, and DoorDash groups use it to escape the same three delivery apps every weekday.",
    title: "Fast Food Wheel, Lunch Roulette Picker",
    metaDescription:
      "Office lunch stalemate again? Spin McDonald's, Taco Bell, local spots, or your own list and head to whatever restaurant wins.",
    useCases: [
      {
        heading: "Office Friday rituals",
        body: "Teams spin at eleven-thirty and walk together to the winning franchise before lines peak.",
      },
      {
        heading: "Road trip drive-thru",
        body: "Families spin at each highway exit to try regional chains they would normally skip.",
      },
      {
        heading: "Dorm delivery pools",
        body: "Roommates spin, split the app bill, and rate the surprise cuisine afterward.",
      },
      {
        heading: "Diet cheat-day picks",
        body: "Fitness trackers spin among approved treat meals so indulgence still feels structured.",
      },
    ],
    faqs: [
      {
        question: "Can I add local-only restaurants?",
        answer:
          "Delete national defaults and paste city-specific taco trucks or delis.",
      },
      {
        question: "What if someone is vegetarian?",
        answer:
          "Keep only places with reliable plant-based menus on the wheel.",
      },
      {
        question: "Does it integrate with delivery apps?",
        answer:
          "It names the restaurant, you still order through your preferred app.",
      },
      {
        question: "Can we ban a result permanently?",
        answer:
          "Remove that slice after a bad experience so it never spins again.",
      },
    ],
    relatedWheels: [
      { slug: "dinner-picker-wheel", anchor: "Home dinner meal wheel" },
      { slug: "date-night-wheel", anchor: "Date night restaurant spin" },
      { slug: "random-color-wheel", anchor: "Order the color meal challenge" },
      { slug: "yes-or-no-wheel", anchor: "Delivery or cook yes-no" },
      { slug: "self-care-wheel", anchor: "Mindful eating break wheel" },
      { slug: "movie-picker-wheel", anchor: "Movie after fast food" },
    ],
  },

  "random-color-wheel": {
    directAnswer:
      "Spin the wheel for a color: this color wheel spinner picks one at random, and every slice is painted in the color it names, so a Blue result lands on a blue slice. Buttons switch between 12 basic colors, the 7 rainbow colors (red to violet) and 9 colors without black, white and brown. Artists spin for three-marker challenges, teachers run color-of-the-day games, and designers add hex codes such as #FF5733 to spin exact shades.",
    title: "Color Wheel Spinner, Pick a Random Color",
    h1: "Color Wheel Spinner, Pick a Random Color",
    metaDescription:
      "Color wheel spinner with every slice in its own color. Pick a random color from 12 basics, the rainbow or no neutrals, or add hex codes for exact shades.",
    useCases: [
      {
        heading: "Three-marker challenge",
        body: "Artists spin three times, lock those markers, and illustrate one scene with limited pigments.",
      },
      {
        heading: "Brand mood boards",
        body: "Freelancers spin hex slices when clients say surprise me for secondary palette exploration.",
      },
      {
        heading: "Toddler color drills",
        body: "Preschoolers spin, then hunt the room for objects matching the chosen primary color.",
      },
      {
        heading: "Fashion coordination",
        body: "Stylists spin accessory colors to pair with neutral outfits before photo shoots.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel starts with 12 basic colors: Red, Blue, Green, Yellow, Orange, Purple, Pink, Black, White, Brown, Cyan and Magenta, each slice painted in its own color.",
      "Under Color set, press Rainbow (7) for red, orange, yellow, green, blue, indigo and violet, or No neutrals (9) to drop black, white and brown. 12 basic colors brings the full list back.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is your color.",
      "For an exact shade, open Bulk Add and paste hex codes such as #FF5733, one per line. Each one becomes a slice painted in that shade. Changing a slice's text to a color name or hex code repaints that slice too.",
      "To leave a color out, remove its slice in the entries list. Edits last until you press a color set button or reload the page.",
    ],
    supplementalSections: [
      {
        heading: "The color sets, in exact counts",
        body: "12 basic colors, each on a same-size slice, so each has a 1 in 12 chance, about 8.3%. Rainbow has 7 slices at about 14.3% each. No neutrals has 9 slices at about 11.1% each, since it drops Black, White and Brown.",
      },
      {
        heading: "Why the result is decided before the animation stops",
        body: "The color it lands on is not chosen before or during the spin animation for effect: the browser's cryptographic random number generator, crypto.getRandomValues, settles the result the instant you press spin, and the wheel then animates to stop on that slice. A browser without that API falls back to Math.random instead. Since every slice is the same size, none is weighted toward landing more often, and one spin's result has no bearing on the next. The mechanism is explained in depth on the How Randomness Works page.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no memory of its own: a removed slice or a typed-in hex code only holds while you stay on the page. Reload or come back tomorrow and the 12 basic colors are back. Each named color uses one fixed shade, so Blue is always the same blue. It also cannot judge whether two colors are accessible together or safe for color blindness; it only spins whatever is on the wheel.",
      },
    ],
    faqs: [
      {
        question: "Can I enter hex values?",
        answer:
          "Yes. Paste codes such as #FF5733 or #F53 into Bulk Add, one per line, and each becomes a slice painted in that exact shade. RGB notes work as labels too, but only hex codes change the slice color.",
      },
      {
        question: "Does each slice show its own color?",
        answer:
          "Yes. Every color in the three sets is painted in the color it names, and hex codes show their own shade. A label that is not one of these colors or a hex code gets a color from the wheel's default palette instead.",
      },
      {
        question: "How do I spin the color wheel without repeats?",
        answer:
          "Press SPIN THE WHEEL, then press Remove Winner in the result box. That color leaves the wheel, so the next spin can only land on a color that has not come up yet. Press one of the color set buttons to put the full set back.",
      },
      {
        question: "Can I exclude neutrals?",
        answer:
          "Press No neutrals (9). It removes Black, White and Brown and leaves 9 colors, each with about an 11.1% chance.",
      },
      {
        question: "Can it pick a random color from the rainbow?",
        answer:
          "Yes. Press Rainbow (7) for red, orange, yellow, green, blue, indigo and violet, each with a 1 in 7 chance, about 14.3%.",
      },
      {
        question: "Will custom palettes save?",
        answer:
          "No. Edited or hex-coded slices only last for the current visit. Reloading the page, or coming back later, restores the 12 basic colors, since this wheel does not save custom lists between sessions.",
      },
      {
        question: "What are the odds of landing on a specific color?",
        answer:
          "Each of the 12 basic colors has an equal 1 in 12 chance, about 8.3%, since every slice is the same size. Rainbow gives each of its 7 colors about 14.3%, and No neutrals gives each of its 9 about 11.1%.",
      },
    ],
    relatedWheels: [
      { slug: "random-hobby-generator-wheel", anchor: "Paint and craft hobby ideas" },
      { slug: "outfit-picker-wheel", anchor: "Outfit color pairing" },
      { slug: "alphabet-spinner-wheel", anchor: "Color starts with letter game" },
      { slug: "twister-spinner-online", anchor: "Twister color limbs" },
      { slug: "random-word-generator-wheel", anchor: "Describe this color word" },
      { slug: "self-care-wheel", anchor: "Creative self-care color journal" },
    ],
  },

  "self-care-wheel": {
    directAnswer:
      "The Self Care Wheel opens on the six areas of self-care that counselling centres often print as a wheel: Physical, Psychological, Emotional, Spiritual, Personal and Professional. Spin to pick an area, or read the six and choose the one that needs attention, then press Spin ideas in that area to let the wheel pick one of its 4 everyday ideas. A second wheel, Quick breaks, keeps the 5 minutes, No spend, Evening and Movement filters, 6 prompts each, for when you only want a fast reset.",
    title: "Self Care Wheel: Six Areas of Self-Care, Spin for Ideas",
    metaDescription:
      "Spin the six areas of self-care, physical, psychological, emotional, spiritual, personal and professional, then an idea for that area, or a quick break.",
    useCases: [
      {
        heading: "A weekly check-in across the six areas",
        body: "Read the six area cards and ask which one has had the least attention this week. Press Spin ideas in that area and do the idea it lands on. If you cannot decide which area needs it most, spin the six areas first and let the wheel choose.",
      },
      {
        heading: "Counselling homework and group sessions",
        body: "A facilitator can project the six areas, spin once for the group, then spin that area's ideas. Everyone can see that the area and the idea were picked at random, which keeps the choice from feeling like it was aimed at anyone.",
      },
      {
        heading: "Pomodoro breaks",
        body: "Switch to Quick breaks and keep the 5 minutes filter for a reset that fits between focus sprints, such as a minute of box breathing or stepping outside for fresh air.",
      },
      {
        heading: "Budget burnout days",
        body: "Quick breaks, then No spend, swaps in 6 free-only prompts, a walk around the block, a library browse, cooking with what is already in the kitchen, so money stress is not added to decision stress.",
      },
      {
        heading: "Evening wind-down",
        body: "Quick breaks, then Evening, favours low-light rituals before bed, such as dimming screens thirty minutes early or herbal tea with a chapter of a book.",
      },
      {
        heading: "Making an area your own",
        body: "After Spin ideas in an area, edit any of its 4 slices in the entries list under the wheel to an activity that suits you better. The edit stays while you keep spinning that area and is reset when you go back to the six areas or pick another area.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel shows the six areas: Physical, Psychological, Emotional, Spiritual, Personal and Professional, and Six areas is selected.",
      "Spin to let the wheel pick an area. When it stops, the card for that area is highlighted below the wheel, with its 4 ideas.",
      "Or skip the first spin: read the six area cards and choose the one that needs attention.",
      "Press Spin ideas in that area. The wheel reloads with that area's 4 ideas. Spin again for one idea.",
      "Press Back to six areas to return to the areas wheel.",
      "For a fast reset instead, press Quick breaks and pick 5 minutes, No spend, Evening or Movement. Each loads 6 prompts.",
      "Edit any slice in the entries list if an idea does not fit. Edits stay until you change area, change filter or press a button that reloads the wheel.",
    ],
    supplementalSections: [
      {
        heading: "What is on each wheel, in exact counts",
        body: "Six areas: 6 slices, one per area. Each area has 4 ideas of its own, 24 in total. Physical: a glass of water, a ten-minute walk outside, bed 30 minutes earlier, a meal away from screens. Psychological: writing what is on your mind for 5 minutes, muting notifications for an hour, reading something unrelated to work, learning one small new thing. Emotional: naming the feeling you have right now, messaging someone you miss, watching something that makes you laugh, saying no to one request. Spiritual: sitting quietly for 5 minutes, time somewhere green, writing down one thing you are grateful for, thinking about what matters most this week. Personal: 20 minutes on a hobby, planning something to look forward to, tidying one small space, doing one thing just because you enjoy it. Professional: a real lunch break, one clear priority for tomorrow, closing work apps at a set time, asking for help with one task. Quick breaks: 4 filters of 6 prompts, another 24.",
      },
      {
        heading: "How this compares with a printable self-care wheel",
        body: "Many counselling centres and universities hand out a printed wheel with the same six areas and a list of ideas in each, meant for reflection: you look at each area and choose what you need. This page keeps that reflection step, since all six areas and their ideas are listed under the wheel, and adds a random pick for days when choosing is the hard part. The ideas here are this site's own short suggestions, not a copy of any published wheel, and the page has no printable version.",
      },
      {
        heading: "How the odds work",
        body: "Every slice is the same size. On the six areas wheel each area has a 1 in 6 chance, about 16.7%. On an area's ideas each idea has a 1 in 4 chance, 25%. On a Quick breaks filter each prompt has a 1 in 6 chance. Spinning the areas and then an area's ideas gives any single idea a 1 in 24 chance, about 4.2%.",
      },
      {
        heading: "What this wheel is not",
        body: "The ideas are everyday wellness nudges, not a treatment plan, and nothing here screens for or responds to a mental health crisis. If you are dealing with more than an ordinary rough day, a real person, whether a friend, a doctor, or a crisis line, is the right next step, not a spin.",
      },
    ],
    faqs: [
      {
        question: "What are the six areas of self-care?",
        answer:
          "This wheel uses the six areas many printed self-care wheels use: Physical, Psychological, Emotional, Spiritual, Personal and Professional. Each has 4 ideas listed under the wheel.",
      },
      {
        question: "Do I have to spin, or can I choose?",
        answer:
          "Either. All six areas and their ideas are listed under the wheel, so you can read them and choose. The spin is there for when deciding feels harder than resting.",
      },
      {
        question: "How do I get ideas for one area?",
        answer:
          "Press Spin ideas in that area on its card. The wheel reloads with that area's 4 ideas. Press Back to six areas to return.",
      },
      {
        question: "Where did the 5 minutes and Evening filters go?",
        answer:
          "Press Quick breaks. The 5 minutes, No spend, Evening and Movement filters are there, 6 prompts each, the same as before.",
      },
      {
        question: "Can I change the ideas?",
        answer:
          "Yes. Edit any slice in the entries list under the wheel. The edit stays while you keep spinning that list and is reset when you press a button that reloads the wheel.",
      },
      {
        question: "Is there a printable self-care wheel?",
        answer:
          "Not on this page. It is an interactive wheel. The six areas and all 24 ideas are listed under it, so you can copy them into your own notes.",
      },
      {
        question: "Are the ideas clinical treatment?",
        answer:
          "No. These are gentle, everyday suggestions, not medical advice or a crisis response. Follow your own care team or a crisis line for anything more serious than an ordinary rough day.",
      },
    ],
    relatedWheels: [
      { slug: "date-night-wheel", anchor: "Couples recharge date" },
      { slug: "chinese-zodiac-wheel", anchor: "Check your Chinese zodiac animal" },
      { slug: "outfit-picker-wheel", anchor: "Outfit for a walk outside" },
      { slug: "random-hobby-generator-wheel", anchor: "Pick a relaxing new hobby" },
      { slug: "exercise-picker-wheel", anchor: "Movement break workout picker" },
      { slug: "zodiac-sign-wheel", anchor: "Check today's zodiac vibe" },
    ],
  },

  "pokemon-randomizer-wheel": {
    directAnswer:
      "The Pokemon Randomizer Wheel rebuilds its pool from four challenge chips, Starters, Types, Nuzlocke-style, and Generation vibe, each loading 6 rule labels the moment you tap it. Pick a pool, spin for a random run constraint or read the 6 options and choose by hand, and the labels stay generic, run rules rather than licensed character or creature names, so there is nothing to keep updated as new games release. Edits to the slice text stick as long as you stay on the same pool, and are replaced the moment you switch to a different one.",
    title: "Pokemon Randomizer, Challenge Rules Wheel",
    metaDescription:
      "Filter starter, type, nuzlocke-style, or generation-vibe challenge rules, then spin a fair constraint for your next run or stream.",
    useCases: [
      {
        heading: "Nuzlocke rule nights",
        body: "Tap Nuzlocke-style and spin for one of 6 constraints, first encounter only, nickname everything, permadeath on faint, dupes clause on, set mode battles, or no items in battle, to lock in before the run starts.",
      },
      {
        heading: "Starter locks",
        body: "Starters loads 6 rules such as a grass, fire, or water starter run, a random starter only, or a rule that the starter never evolves, deciding the run's opening constraint before anyone picks a game.",
      },
      {
        heading: "Type challenges",
        body: "Types loads 6 rules, mono-type, dual-type only, no shared types, a random type ban, weekly type roulette, or resisting the gym's own type, for teams built around a creative restriction instead of raw power.",
      },
      {
        heading: "Generation vibe sessions",
        body: "Generation vibe sets a ruleset feel, such as a Gen 1 pace or a Gen 3 Emerald vibe, without putting any licensed creature or game names on the wheel itself.",
      },
      {
        heading: "Keeping one house rule for an entire run",
        body: "Edit a slice under whichever pool matches tonight's run, then keep spinning that same pool across the whole session. Re-pressing the same already-active chip does not undo the edit, only switching to a different pool does.",
      },
      {
        heading: "Checking the rule set without spinning",
        body: "Tapping a pool chip alone already lists all 6 of its rules under the wheel, so reading them and agreeing on one by hand works as well as spinning for groups that just want to see the options.",
      },
    ],
    howToSteps: [
      "Tap a challenge pool chip: Starters, Types, Nuzlocke-style, or Generation vibe. Its 6 rule labels load onto the wheel immediately, before you spin.",
      "Spin for a random constraint, or skip spinning and read the 6 rules listed under the wheel to agree on one as a group.",
      "Edit any slice's text if your house rules need different wording or an extra constraint the built-in label does not cover.",
      "Keep spinning the same pool as much as you like; your edits stay in place as long as you do not switch chips.",
      "Switch to a different pool chip only when you want a different category of rule. Doing so replaces the whole list, including any edits, with that pool's own 6 rules.",
      "No Pokemon names or game-specific data appear anywhere on the page, by design, so there is nothing tied to a particular game's roster to keep current.",
    ],
    supplementalSections: [
      {
        heading: "The exact rules in each pool",
        body: "Each of the 4 pools loads exactly 6 rule labels, 24 in the full dataset. Starters: grass, fire, or water starter run, random starter only, no starter evolves, starter stays in party always. Types: mono-type challenge, dual-type only, no shared types, random type ban, weekly type roulette, resist the gym type. Nuzlocke-style: first encounter only, nickname everything, permadeath on faint, dupes clause on, set mode battles, no items in battle. Generation vibe: Gen 1 ruleset feel, Gen 2 pairing night, Gen 3 Emerald vibe, Gen 4 Sinnoh pace, Gen 5 story focus, modern catch rules.",
      },
      {
        heading: "Edits stick only until you change pools",
        body: "Tested directly: editing a slice's text, then pressing the same already-selected pool chip again, left the edit in place. Pressing a different chip immediately replaced it with that pool's own rule. The current pool keeps whatever you typed; the moment you leave it, the edit is gone.",
      },
      {
        heading: "Pools replace the wheel, they do not combine",
        body: "Only one pool's 6 rules are on the wheel at a time. There is no way to mix a Types rule with a Nuzlocke-style rule in the same spin; selecting a pool always loads that pool's full list and nothing from another one. Build a combined house ruleset by editing the 6 slices under one pool to whatever mix your group wants instead.",
      },
      {
        heading: "Why there are no character or creature names",
        body: "Every label describes a run rule rather than naming a specific Pokemon, move, or game, which keeps the tool usable across generations without tracking licensed names or needing updates when a new game releases. The trade-off is explicit: this is a challenge-rule generator, not a roster randomizer, and it has no connection to any Nintendo game or account.",
      },
    ],
    faqs: [
      {
        question: "What do the challenge filters change?",
        answer: "Each chip replaces the entire wheel pool with that pool's own 6 rule labels: Starters, Types, Nuzlocke-style, or Generation vibe.",
      },
      {
        question: "How many rules are in each pool?",
        answer: "Exactly 6 per pool, 24 across all 4 pools combined, though only one pool's 6 are on the wheel at any time.",
      },
      {
        question: "Why are there no character names?",
        answer: "The tool generates generic, licensing-safe run rules instead of naming specific Pokemon, moves, or games, so it stays usable across generations without tracking a roster.",
      },
      {
        question: "Does re-clicking the same pool undo my edits?",
        answer: "No. Edits only reset when you switch to a different pool chip. Pressing the pool you are already on leaves your edits exactly as you left them.",
      },
      {
        question: "Can I combine two pools at once, like Types and Nuzlocke-style?",
        answer: "Not automatically. Only one pool's rules load at a time. Edit the slices under one pool by hand if your group wants a custom mix.",
      },
      {
        question: "Does it connect to Nintendo games?",
        answer: "No game integration of any kind. It is a planning and challenge-rule tool only, with no account or save-data connection.",
      },
      {
        question: "Can I customize after filtering?",
        answer: "Yes. Edit any slice after a pool loads if your house rules need extra or different constraints.",
      },
    ],
    relatedWheels: [
      { slug: "team-generator-wheel", anchor: "Multiplayer team split" },
      { slug: "winner-picker-wheel", anchor: "Stream giveaway picker" },
      { slug: "yes-or-no-wheel", anchor: "Keep or reroll challenge" },
      { slug: "random-name-picker-wheel", anchor: "Pick who chooses the rule" },
      { slug: "coin-flip-wheel", anchor: "Fifty-fifty tiebreaker" },
      { slug: "random-number-wheel", anchor: "Dice-roll challenge generator" },
    ],
  },

  "secret-santa-wheel-generator": {
    directAnswer:
      "The Secret Santa Wheel Generator spins the same participant list for a quick single pick, or switches to assignment mode to pair every participant with exactly one other person using an unbiased shuffle, exclusions for couples or last year's match, and a private reveal link per giver. Paste names once, add exclusion rules if you need them, then spin for a casual pick or press Generate assignments for a full exchange. For a large group, Copy all links and Download CSV hand out every link in one step. No account and no email address is needed at any point.",
    title: "Secret Santa Generator Wheel: Draw Names Free, No Email",
    metaDescription:
      "Draw Secret Santa or Kris Kringle names with no signup and no email addresses. Set exclusions for couples, then copy every reveal link or download a CSV.",
    useCases: [
      {
        heading: "Office holiday parties with manager exclusions",
        body: "HR pastes the department roster, adds an exclusion line for any pairing company policy rules out, such as a manager and their own direct report, then generates assignments and sends each person their private reveal link instead of a paper slip passed around the break room.",
      },
      {
        heading: "Extended family exchanges with couple exclusions",
        body: "Exclusion rules block both directions automatically, so writing \"Alex → Jordan\" once is enough to stop Alex drawing Jordan and Jordan drawing Alex. A family with three married couples needs only three exclusion lines, not six, to keep every spouse pair apart.",
      },
      {
        heading: "Remote team celebrations",
        body: "A distributed team generates assignments once during a video call, then each person opens their own link afterward instead of a pairing being read aloud or typed into a shared chat where everyone can see it.",
      },
      {
        heading: "A quick single pick without full assignments",
        body: "When the goal is just one random person, such as who presents first or who opens gifts first, the same participant list also feeds the ordinary spin wheel shown below the Generate assignments button. Spinning once skips assignment mode entirely.",
      },
      {
        heading: "Re-running after someone drops out",
        body: "Remove the name of anyone who can no longer join, then press Generate assignments again. The new pairing can differ from the old one for other participants too, so previously sent reveal links may now describe the wrong match. See \"What the reveal link does and does not protect\" below before resending.",
      },
    ],
    howToSteps: [
      "Paste participant names into the Participants box, one per line. Each distinct name becomes one entry on both the quick-spin wheel and assignment mode.",
      "If two participants share the exact same first name, give one of them a distinguishing label, such as a last initial. Assignment mode treats identical names (matched case-insensitively) as a single participant, so an unedited duplicate silently drops one person from the exchange.",
      "If you need exclusions, add them in the second box, one pair per line, using the arrow shown on the page (\"Alex → Jordan\"), a plain dash (\"Alex - Jordan\"), or \"->\". Each rule blocks the pairing in both directions, so a couple or roommate pair needs only one line.",
      "Check the \"On the wheel now\" count under the boxes matches the number of participants you expect before generating.",
      "Press Generate assignments. The tool shuffles the list with an unbiased draw and checks the result against your exclusions and the no-self-match rule, trying again automatically, up to 5,000 times, until a valid arrangement appears.",
      "Send the links out. Copy them one at a time from the \"Per-person reveal links\" list, or press \"Copy all links\" to put every giver and their link on its own line, or \"Download CSV\" for a two-column Name and Reveal link file you can open in a spreadsheet or mail merge from.",
      "Give each person only their own line. Opening a reveal link shows that one person's match and nothing else.",
    ],
    supplementalSections: [
      {
        heading: "How exclusions work",
        body: "Each exclusion line blocks a pairing in both directions automatically: writing \"Alex → Jordan\" once also stops Jordan from drawing Alex, so a couple or roommate pair needs only one line, not two. The parser matches names from your participant list case-insensitively, and understands the arrow shown on the page, \"->\", \"=>\", \">\", or a plain dash between two names, including hyphenated names such as \"Mary-Jane\". A line that does not match two real names on the list, or that excludes a name from itself, is not applied silently; it is listed under the exclusions box so you can fix it, with the first three unmatched lines shown by name.",
      },
      {
        heading: "What \"no valid assignment\" means",
        body: "Generate assignments tries up to 5,000 random draws before giving up, so a failure almost always means your exclusions genuinely rule out every possible pairing for that group, not a fluke of the random draw. The simplest failing case is two participants with one exclusion between them: there is no second person left to assign, so every attempt fails immediately. With larger groups and a handful of exclusions, a valid pairing is normally found within the first few tries; in 300 separate test runs with two exclusion rules among five participants, every run succeeded on the first draw or shortly after. Treat a \"no valid assignment\" message as a sign to loosen one rule, not as a bug.",
      },
      {
        heading: "How fair the pairing is",
        body: "The shuffle behind assignment mode is drawn from the same unbiased, rejection-sampled method used for the team generator and the wheel's Shuffle button, not a sort-based shuffle, which would favor some orderings over others. For the smallest possible group, three people with no exclusions, there are only two valid arrangements, since nobody can be assigned to themselves; testing the selection logic directly confirms both of those two arrangements occur with equal likelihood, not one more often than the other.",
      },
      {
        heading: "Duplicate names behave differently in each mode",
        body: "The quick-spin wheel below the Generate assignments button treats every line as its own slice, so a name entered twice gets two slices and double the chance on a single spin. Assignment mode works differently: it collapses repeated names, matched case-insensitively, into one participant before pairing, because a real gift exchange needs exactly one assignment per person. Give participants distinct labels if two of them share a first name.",
      },
      {
        heading: "What the reveal link does and does not protect",
        body: "A reveal link encodes the giver's name and their assigned recipient directly in the link itself; opening it decodes and displays that pair in the browser, with nothing looked up from a server. That makes it a convenient way to keep pairings out of a shared chat, not a secure secret: anyone holding the link can read it, and generating assignments again (after editing the participant list) replaces the pairing shown on the page, so a link sent before that point may describe a match that no longer applies. For stricter privacy, send each link over a private channel rather than posting all of them together, and avoid changing the roster once links have gone out.",
      },
      {
        heading: "Sending links to a large group",
        body: "Copying links one at a time is fine for six people and tedious for twenty. \"Copy all links\" puts the whole set on the clipboard as one \"Name: link\" line per giver, ready to paste into a document or a mail-merge field. \"Download CSV\" writes the same thing as a two-column file, Name and Reveal link, with a header row, so it opens straight into a spreadsheet. Neither output puts the recipient in a column of its own, so a spreadsheet open on screen does not read as a list of who buys for whom. That is a readability detail and not protection: each recipient's name is still encoded inside their giver's link, and opening the link shows it, exactly as described above. Anyone holding the full list therefore holds the whole exchange, which is unavoidable when one person organises it. Whoever that is should send each line to one person rather than pasting the whole list into a group chat. If you want nobody at all to see the full set, hand out links from the per-person list instead and close the page afterwards.",
      },
    ],
    faqs: [
      {
        question: "How does assignment mode work?",
        answer:
          "Pressing Generate assignments shuffles your participant list with an unbiased draw, then checks that nobody is assigned to themselves and no excluded pair appears. If a draw fails either check, the tool tries again, up to 5,000 times, so every valid arrangement for your group has an equal chance of being the one you get.",
      },
      {
        question: "Does one exclusion line block both directions?",
        answer:
          "Yes. Writing \"Alex → Jordan\" stops Alex from drawing Jordan and Jordan from drawing Alex, so a couple or roommate pair only needs one line.",
      },
      {
        question: "What if assignment mode says no valid arrangement was found?",
        answer:
          "It means your exclusions leave no way to pair everyone validly, most often because a small group excludes the only people left to assign. Remove or loosen one exclusion rule and press Generate assignments again.",
      },
      {
        question: "Can two participants have the same name?",
        answer:
          "Give them distinct labels instead, such as a last initial. The quick-spin wheel treats repeated names as separate slices, but assignment mode merges matching names into one participant, so an unedited duplicate removes someone from the exchange.",
      },
      {
        question: "Are the per-person reveal links private?",
        answer:
          "Each link shows only that person's own match when opened, but the pairing is encoded in the link itself rather than stored on a server, so anyone who receives or guesses the link can read it. Send links individually rather than posting them all in one group thread.",
      },
      {
        question: "Can I still just spin for one random name instead of generating assignments?",
        answer:
          "Yes. The same participant list feeds the ordinary spin wheel shown below the Generate assignments button, so one tap and spin picks a single name without creating a full set of pairings.",
      },
      {
        question: "What happens to the reveal links if I edit the participant list after generating?",
        answer:
          "Editing the Participants box clears the assignments and reveal links currently shown on the page, so you will need to press Generate assignments again. Resend fresh links afterward, since any links you already shared described the earlier pairing.",
      },
      {
        question: "Does it store names or addresses anywhere?",
        answer:
          "No. Participant names and exclusions stay in the browser tab; only a reveal token (the giver and recipient names, encoded in the link) travels in the URL you choose to share. Shipping or gift details stay in your own separate chat thread.",
      },
      {
        question: "Can I copy all the reveal links at once?",
        answer:
          "Yes. \"Copy all links\" puts one \"Name: link\" line per giver on the clipboard, and \"Download CSV\" saves the same set as a Name and Reveal link file with a header row, which opens in any spreadsheet. Both are meant for a large exchange where copying twenty links one at a time is painful. Send each person only their own line.",
      },
      {
        question: "Do I need to give anyone an email address to use this?",
        answer:
          "No. There is no account, no signup, and no email field anywhere in this tool. Assignments are worked out in your own browser tab and the reveal links are ordinary URLs you hand out however you like, by chat, by text, or on paper.",
      },
      {
        question: "Is this the same as Kris Kringle, Pollyanna, or White Elephant?",
        answer:
          "Kris Kringle and Pollyanna are regional names for the same anonymous one-to-one exchange this tool runs, so assignment mode works for all three. White Elephant (also called Yankee Swap) is a different game: everyone brings one gift, then players take turns opening a new one or stealing an opened one from someone else. There is no anonymous pairing step, so assignment mode does not apply, but the plain spin wheel above Generate can still pick a random turn order for a White Elephant round.",
        link: {
          href: "/blog/kris-kringle-vs-secret-santa-guide",
          label: "Kris Kringle vs Secret Santa guide",
        },
      },
    ],
    relatedWheels: [
      { slug: "random-name-picker-wheel", anchor: "General name draw wheel" },
      { slug: "winner-picker-wheel", anchor: "Holiday raffle or giveaway winner" },
      { slug: "raffle-wheel", anchor: "Multi-winner prize draw" },
      { slug: "team-generator-wheel", anchor: "Split a group for sub-exchanges" },
      { slug: "dinner-picker-wheel", anchor: "Pick the holiday dinner menu" },
    ],
  },

  "horror-movie-picker-wheel": {
    directAnswer:
      "The Horror Movie Picker Wheel chooses subgenres, slasher, found footage, paranormal, for spooky nights when everyone wants scares but nobody picks the title. Load classic categories or specific films, spin in the dark, and commit before someone suggests a comedy instead. Halloween hosts, horror YouTubers, and sleepover teens use it to escape endless Shudder browsing.",
    title: "Horror Movie Picker, Scary Night Roulette",
    metaDescription:
      "Lights off and nobody picked a scary movie yet? Spin slasher, paranormal, or your watchlist titles and start screaming together.",
    useCases: [
      {
        heading: "Halloween marathon",
        body: "Hosts spin each hour to rotate subgenres from creature features to psychological thrillers.",
      },
      {
        heading: "YouTube review roulette",
        body: "Critics spin a genre bucket, then review the highest-rated unseen film inside it.",
      },
      {
        heading: "Sleepover dares",
        body: "Teens spin; whoever suggests turning on the lights buys snacks.",
      },
      {
        heading: "Couples cozy horror",
        body: "Partners load mild thriller slices when one person scares easily but still wants October vibes.",
      },
    ],
    faqs: [
      {
        question: "Can I remove gore-heavy genres?",
        answer:
          "Delete slices like Found Footage and keep Paranormal or Monster instead.",
      },
      {
        question: "Does it know streaming availability?",
        answer:
          "It only names genres or titles, you check apps afterward.",
      },
      {
        question: "Can I list specific franchises?",
        answer:
          "Replace genres with Halloween, Scream, or Conjuring entries for marathon order.",
      },
      {
        question: "Is it too scary for kids?",
        answer:
          "Customize slices to Goosebumps-level titles for younger audiences.",
      },
    ],
    relatedWheels: [
      { slug: "movie-picker-wheel", anchor: "General movie night wheel" },
      { slug: "truth-or-dare-spinner-online", anchor: "Scary party dare spinner" },
      { slug: "family-game-night-picker-wheel", anchor: "Family-friendly game night" },
      { slug: "bedtime-story-picker-wheel", anchor: "Mild bedtime story wheel" },
      { slug: "date-night-wheel", anchor: "Spooky date night ideas" },
      { slug: "yes-or-no-wheel", anchor: "Watch or skip yes-no" },
    ],
  },

  "family-game-night-picker-wheel": {
    directAnswer:
      "The Family Game Night Picker Wheel selects board games, card games, or active games like Twister when kids and parents argue over what to play. Load Monopoly, Uno, Charades, or video-game titles, let the youngest spin, and setup starts immediately. Removing played games keeps month-long Friday traditions fresh without repeating the same shelf favorite every week.",
    title: "Family Game Night Wheel, Pick What to Play",
    metaDescription:
      "Kids fighting over Monopoly versus Mario Kart? Spin your family's game list and start playing whatever the wheel chooses.",
    useCases: [
      {
        heading: "Rainy Friday rituals",
        body: "Families keep a shelf list on the wheel and spin before pizza arrives.",
      },
      {
        heading: "Mixed-age households",
        body: "Parents tag slices 5+, 10+, or teen so results match the youngest player present.",
      },
      {
        heading: "Holiday cousin visits",
        body: "Extended family bulk-pastes party games before everyone arrives.",
      },
      {
        heading: "Screen-time tradeoffs",
        body: "Board-game slices sit next to Switch titles so digital and analog nights rotate fairly.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 8 default games: Monopoly, Uno, Scrabble, Charades, Hide and Seek, Pictionary, Jenga and Twister.",
      "Let the youngest family member press SPIN THE WHEEL. The game under the pointer when it stops is tonight's pick.",
      "Start setting up that game right away, since the result is final once the wheel stops.",
      "Running a month of Friday nights? Delete each game from the entries list under the wheel after it is played, so later spins only draw from games not yet used that month.",
      "Want to mix in video games or trim to quick card games on school nights? Edit the entries list under the wheel before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "Can we add video games?",
        answer:
          "Yes, Mario Kart and Minecraft slices coexist with Jenga and Scrabble.",
      },
      {
        question: "What if setup takes too long?",
        answer:
          "Remove heavy games on school nights and keep quick card games active.",
      },
      {
        question: "Does it teach fairness?",
        answer:
          "Kids see the wheel, not parents, pick, which reduces my-game-was-ignored meltdowns.",
      },
      {
        question: "Can grandparents use it on tablets?",
        answer:
          "Large tap targets and bright slices work well for older relatives.",
      },
      {
        question: "What are the odds of landing on a specific game?",
        answer:
          "With the default 8 games, each has an equal 1 in 8 chance, 12.5%, since every slice is the same size. Deleting a game once it is played raises the odds on whichever games remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Why the pick feels fair to kids",
        body: "All 8 default games sit on equal-sized slices, so Monopoly is exactly as likely to come up as Twister. That equal weighting is the whole point for a family audience: nobody can argue a parent steered the result toward a particular game, since the wheel, not a person, made the call.",
      },
      {
        heading: "How a spin is actually decided",
        body: "The browser's cryptographic random number generator, crypto.getRandomValues, commits to a game the instant spin is pressed, not while the wheel is still visibly turning, falling back to Math.random only on browsers without that API. Every game keeps the same odds regardless of how recently it was played, unless you delete it from the list yourself. The How Randomness Works page covers the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It names a game only; it has no rulebook, player-count filter, or age-rating check built in, so confirm a game suits your group's ages before setup begins. Any edited list, added video-game titles or a trimmed quick-games set, lasts only for the current visit; reload the page, and the original 8 default games come back.",
      },
    ],
    relatedWheels: [
      { slug: "twister-spinner-online", anchor: "Twister virtual spinner" },
      { slug: "truth-or-dare-spinner-online", anchor: "Teen party dare wheel" },
      { slug: "bedtime-story-picker-wheel", anchor: "Post-game bedtime story" },
      { slug: "random-student-picker", anchor: "Pick who goes first" },
      { slug: "movie-picker-wheel", anchor: "Movie after game night" },
      { slug: "secret-santa-wheel-generator", anchor: "Holiday gift exchange" },
    ],
  },

  "bedtime-story-picker-wheel": {
    directAnswer:
      "The Bedtime Story Picker Wheel chooses fairy tales and bedtime titles so kids feel involved in storytime while parents escape reading the same book nightly. Let children tap spin on a tablet, read whichever tale lands, and remove stories already heard this week. Custom slices can list library books on the shelf for a personalized routine.",
    title: "Bedtime Story Wheel, Nightly Tale Picker",
    metaDescription:
      "Kids demanding the same book again? Spin Cinderella, Peter Pan, or your shelf titles and make bedtime stories feel brand new.",
    useCases: [
      {
        heading: "Rotating sibling picks",
        body: "Each child spins on alternate nights so both feel ownership over storytime.",
      },
      {
        heading: "Travel bedtime routine",
        body: "Hotels use the wheel on phones when packed books are not available.",
      },
      {
        heading: "Early reader practice",
        body: "First graders spin short tales and read aloud to parents instead of listening.",
      },
      {
        heading: "Grandparent video calls",
        body: "Grandma spins remotely while grandchildren listen through FaceTime.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 6 default options: Cinderella, The Three Little Pigs, Little Red Riding Hood, Peter Pan, A Custom Story and Jack and the Beanstalk.",
      "Let your child press SPIN THE WHEEL. The title under the pointer when it stops is tonight's story.",
      "Read that tale, or if A Custom Story lands, make one up together on the spot.",
      "Want results to match books already on the shelf? Replace the entries list under the wheel with your exact titles before spinning; the wheel rebuilds from whatever is there.",
      "Running through a themed week? Delete each title from the entries list once it is read, so later spins only draw from titles not yet used.",
    ],
    faqs: [
      {
        question: "Can I add our physical book titles?",
        answer:
          "Type exact names from the shelf so results match books you already own.",
      },
      {
        question: "What if the story runs too long?",
        answer:
          "Remove lengthy tales on weeknights and keep five-minute options active.",
      },
      {
        question: "Are defaults scary?",
        answer:
          "Classic gentle fairy tales ship by default, edit if your child prefers nonfiction.",
      },
      {
        question: "Can we spin twice for chapter books?",
        answer:
          "Use one slice per chapter series and spin to pick which installment tonight.",
      },
      {
        question: "What are the odds of landing on a specific story?",
        answer:
          "With the default 6 options, each has an equal 1 in 6 chance, about 16.7%, since every slice is the same size. Deleting a title once it is read raises the odds on whichever titles remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Why one default slice has no fixed story",
        body: "A Custom Story is one of the 6 default slices on equal footing with the five named fairy tales, each at about 16.7%. It is not a placeholder to be edited out before use; when it lands, the parent or child simply makes up an original tale on the spot, which keeps the wheel honest about what it actually offers: five set titles and one open invitation to improvise.",
      },
      {
        heading: "How the story is actually picked",
        body: "Nothing is decided while the wheel is still turning for effect: pressing spin hands the outcome to the browser's cryptographic random number generator, crypto.getRandomValues, which commits to a slice immediately, with Math.random used only as a fallback on browsers lacking that API. Every title shares the same odds, so a story is never skipped in favor of another by anything other than chance. The How Randomness Works page explains the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It names a story only; it holds no text, narration audio, or reading-level rating of its own, so you still need the actual book or your own storytelling for whatever lands. Any custom list you paste in, your real shelf titles or a themed week's set, lasts only for the current visit; reload the page, and the original 6 defaults come back.",
      },
    ],
    relatedWheels: [
      { slug: "family-game-night-picker-wheel", anchor: "Pre-bed game picker" },
      { slug: "random-animal-picker-wheel", anchor: "Animal character stories" },
      { slug: "self-care-wheel", anchor: "Parent wind-down rituals" },
      { slug: "random-color-wheel", anchor: "Color-themed story night" },
      { slug: "what-to-draw-wheel", anchor: "Draw tomorrow's story scene" },
      { slug: "movie-picker-wheel", anchor: "Teen scary movie wheel" },
    ],
  },

  "instagram-wheel-picker": {
    directAnswer:
      "The Instagram Wheel Picker selects giveaway winners from pasted comment @handles with the visual spin followers expect on Stories. Copy eligible entries, dedupe tags, spin on camera, and post the recording so your audience trusts the drawing. Micro-influencers, bakeries, and boutiques use it instead of screenshotting comment threads manually.",
    title: "Instagram Wheel Picker, Story Giveaway Draw",
    metaDescription:
      "Running an IG giveaway? Paste comment @handles, spin on camera, and post the recording so followers see a transparent winner pick.",
    useCases: [
      {
        heading: "Product launch promos",
        body: "Shops spin live when a new SKU drops and tag the winning commenter immediately.",
      },
      {
        heading: "Follower milestone gifts",
        body: "Creators celebrate ten-K followers by spinning among engaged commenters from the announcement post.",
      },
      {
        heading: "Collaboration giveaways",
        body: "Two brands paste combined entry lists and co-host the spin on dual Stories.",
      },
      {
        heading: "Local service raffles",
        body: "Salons spin among clients who tagged friends during a booking promo.",
      },
    ],
    faqs: [
      {
        question: "Does it pull Instagram comments automatically?",
        answer:
          "You paste eligible @handles manually after moderating entries.",
      },
      {
        question: "Why record the spin?",
        answer:
          "Video proof reduces accusations that giveaways were fixed offline.",
      },
      {
        question: "Can I match brand colors?",
        answer:
          "Customize slice colors before recording so the wheel fits your feed aesthetic.",
      },
      {
        question: "Does TikTok work the same way?",
        answer:
          "Yes, paste TikTok usernames and record the spin for parallel platforms.",
      },
    ],
    relatedWheels: [
      { slug: "winner-picker-wheel", anchor: "Multi-platform winner picker" },
      { slug: "random-name-picker-wheel", anchor: "Wheel of Names draw" },
      { slug: "coin-flip-wheel", anchor: "Coin-flip backup tiebreak" },
      { slug: "secret-santa-wheel-generator", anchor: "Holiday name assignments" },
      { slug: "random-number-wheel", anchor: "Numbered entry draw" },
    ],
  },

  "fortnite-drop-location-wheel": {
    directAnswer:
      "The Fortnite Drop Location Wheel picks map POIs, Tilted Towers, Retail Row, Loot Lake, for squads tired of landing the same hotspot. Update slice labels each season, spin in the lobby, and drop wherever the wheel mandates for challenge streams or casual nights. Streamers boost engagement by letting chat suggest locations before the spin.",
    title: "Fortnite Drop Wheel, Squad Landing Picker",
    metaDescription:
      "Squad stuck asking where we dropping? Spin current POIs, land on the result, and add randomness to every battle bus jump.",
    useCases: [
      {
        heading: "Streamer challenge runs",
        body: "Creators spin every match so viewers watch them fight unfamiliar zones.",
      },
      {
        heading: "Squad rank nights",
        body: "Friends agree the wheel overrides habitual sweaty drops for one evening.",
      },
      {
        heading: "Zero-build experiments",
        body: "Teams spin only remote POIs to practice survival without city loot.",
      },
      {
        heading: "Tournament warmups",
        body: "Esports trainees randomize drops to rehearse varied rotation paths.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 8 default POIs: Tilted Towers, Pleasant Park, Retail Row, Greasy Grove, Salty Springs, Tomato Town, Fatal Fields and Loot Lake.",
      "Press SPIN THE WHEEL before the battle bus takes off. The location under the pointer when it stops is where the squad drops.",
      "Commit to that drop, hot zone or quiet edge, for the whole match.",
      "Running a themed night? Delete hot-drop names like Tilted Towers from the entries list under the wheel if the group wants slower starts only.",
      "These 8 names are last known defaults, not the current season's actual map. Replace the entries list with this season's real POIs before spinning, since Epic reshapes the island every season.",
    ],
    faqs: [
      {
        question: "Does it update automatically each season?",
        answer:
          "You edit slice names when Epic reshapes the island, no live API sync.",
      },
      {
        question: "Can I ban hot drops?",
        answer:
          "Remove Tilted or Mega City slices if you want slower starts.",
      },
      {
        question: "Will it run on a second monitor?",
        answer:
          "Lightweight page fits beside the game on laptops or phones.",
      },
      {
        question: "Does it work for Zero Build?",
        answer:
          "Same POI names apply, strategy changes but landing points do not.",
      },
      {
        question: "What are the odds of landing on a specific POI?",
        answer:
          "With the default 8 locations, each has an equal 1 in 8 chance, 12.5%, since every slice is the same size. Removing a location after a match raises the odds on whichever locations remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "These defaults are classic POI names, not the live map",
        body: "The 8 names this wheel ships with are POIs from earlier Fortnite seasons, kept as recognizable examples rather than a synced copy of the current island. Fortnite's map changes every season, and this wheel has no live connection to Epic's servers, so treat the defaults as a starting template and replace them with whatever locations are actually on the map you are playing.",
      },
      {
        heading: "How a drop location is actually chosen",
        body: "Whatever list is loaded, default or your own current-season POIs, each entry sits on an equal-sized slice, so the odds are 1 divided by how many locations are on the wheel. The browser's cryptographic random number generator, crypto.getRandomValues, commits to a slice the instant spin is pressed, before the wheel finishes turning for effect, with Math.random as a fallback on browsers without that API. The How Randomness Works page covers the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no live feed of the storm circle, loot tiers, or which POIs are currently in rotation; it only names a location from whatever list you have loaded. Any current-season list you paste in lasts only for this visit; reload the page, and the original 8 classic-era defaults come back.",
      },
    ],
    relatedWheels: [
      { slug: "roblox-game-picker-wheel", anchor: "Roblox game randomizer" },
      { slug: "pokemon-randomizer-wheel", anchor: "Pokemon challenge wheel" },
      { slug: "team-generator-wheel", anchor: "Squad team generator" },
      { slug: "winner-picker-wheel", anchor: "Stream giveaway picker" },
      { slug: "nfl-team-picker-wheel", anchor: "Sports team randomizer" },
      { slug: "yes-or-no-wheel", anchor: "Drop or glide yes-no" },
    ],
  },

  "roblox-game-picker-wheel": {
    directAnswer:
      "The Roblox Game Picker Wheel chooses experiences, Adopt Me, Blox Fruits, Tower of Hell, when millions of titles overwhelm players. Paste favorites, spin before opening the app, and commit to the result for YouTube challenge videos or friend-group nights. No account linking occurs; the wheel only outputs the next game name to search.",
    title: "Roblox Game Picker, Experience Roulette",
    metaDescription:
      "Bored of the same Roblox sim? Spin Adopt Me, Blox Fruits, or your favorites list and play whatever experience the wheel names.",
    useCases: [
      {
        heading: "YouTube challenge videos",
        body: "Creators film whatever game the wheel picks for the thumbnail hook.",
      },
      {
        heading: "Birthday party lobbies",
        body: "Guests spin together before joining a private server of the winning title.",
      },
      {
        heading: "Parent screen-time variety",
        body: "Families limit slices to approved games so randomness stays within house rules.",
      },
      {
        heading: "Developer playtesting breaks",
        body: "Studios spin competitor experiences for research nights.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 8 default experiences: Adopt Me, Brookhaven, Tower of Hell, Murder Mystery 2, Blox Fruits, MeepCity, Piggy and Arsenal.",
      "Press SPIN THE WHEEL. The experience under the pointer when it stops is this round's pick.",
      "Open Roblox and search for that exact title to start playing.",
      "Running a themed stream or party? Delete each title from the entries list under the wheel once it has been played, so later spins only draw from experiences not yet used.",
      "Want to limit results to approved games or a favorites list instead? Replace the entries list with your own titles before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "Does it launch Roblox automatically?",
        answer:
          "No, you copy the title into Roblox search yourself after the spin.",
      },
      {
        question: "Can I mix horror and tycoon games?",
        answer:
          "Any genre fits on one wheel; organize by deleting slices you dislike.",
      },
      {
        question: "How often should I update the list?",
        answer:
          "Refresh when trending games change so spins feel current.",
      },
      {
        question: "Is login required?",
        answer:
          "The picker runs in your browser without Roblox credentials.",
      },
      {
        question: "What are the odds of landing on a specific experience?",
        answer:
          "With the default 8 experiences, each has an equal 1 in 8 chance, 12.5%, since every slice is the same size. Deleting a title after it is played raises the odds on whichever titles remain.",
      },
    ],
    supplementalSections: [
      {
        heading: "Defaults are a snapshot, not a live trending list",
        body: "The 8 titles this wheel ships with were popular Roblox experiences at the time they were added, not a feed pulled from Roblox's own trending page. Roblox's catalog changes constantly with new releases and shifting popularity, so swap in whatever experiences your group is actually into rather than treating the defaults as current recommendations.",
      },
      {
        heading: "How the pick is actually made",
        body: "Whatever list is loaded, the 8 defaults or your own titles, each sits on an equal-sized slice, so the chance of any one is 1 divided by how many are on the wheel. The browser's cryptographic random number generator, crypto.getRandomValues, commits to a slice the moment spin is pressed, falling back to Math.random only on browsers without that API. The How Randomness Works page explains the full mechanism.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no connection to a Roblox account, no live player counts, and no age-rating lookup for the experiences it names; verifying a game suits your household's rules is on you before playing. Any custom list you paste in lasts only for the current visit; reload the page, and the original 8 default titles come back.",
      },
    ],
    relatedWheels: [
      { slug: "fortnite-drop-location-wheel", anchor: "Fortnite landing picker" },
      { slug: "pokemon-randomizer-wheel", anchor: "Pokemon character wheel" },
      { slug: "family-game-night-picker-wheel", anchor: "Offline family games" },
      { slug: "team-generator-wheel", anchor: "Roblox squad teams" },
      { slug: "winner-picker-wheel", anchor: "Roblox giveaway draw" },
      { slug: "random-hobby-generator-wheel", anchor: "Offline hobby ideas" },
    ],
  },

  "truth-or-dare-spinner-online": {
    directAnswer:
      "Spin this truth or dare wheel instead of a bottle. The 8 default slices are Truth and Dare twice each, plus Double Dare, Pass to Left, Pass to Right and Skip. Type the players' names and the page says who spins next. With Suggest a prompt on, it works as a truth or dare generator, drawing from 15 mild truths and 15 dares with no repeats until a list runs out.",
    title: "Truth or Dare Wheel, Spin Online With Suggested Prompts",
    h1: "Truth or Dare Wheel, Spin Online With Suggested Prompts",
    metaDescription:
      "Spin a truth or dare wheel online. It says whose turn it is and can suggest one of 15 mild truths or 15 dares, with no drinking, or use your own.",
    useCases: [
      {
        heading: "Teen sleepovers",
        body: "Guests add mild dares to slices before parents hand over the phone.",
      },
      {
        heading: "Bachelorette weekends",
        body: "Bridal parties load inside jokes as dares and spin between brunch and shows.",
      },
      {
        heading: "Remote friend groups",
        body: "Share the screen on a video call and whoever lands Dare does it on camera for the group.",
      },
      {
        heading: "Icebreaker retreats",
        body: "Corporate trainers use tame Truth slices only for PG-rated team bonding.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 8 default slices: Truth and Dare twice each, plus one each of Double Dare, Pass to Left, Pass to Right and Skip.",
      "Gather the group in a circle. Optional: type the players' names in clockwise order under Players, so the page tracks whose turn it is.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is the player's result.",
      "Truth or Dare: the player answers honestly or completes the dare before the next turn. With Suggest a prompt on, the page shows a question or dare to use, or the group can make up its own.",
      "Double Dare: raise the stakes with a harder version of a dare, agreed by the group beforehand.",
      "Pass to Left or Pass to Right: the current player does no task and the turn moves to that neighbor, who spins next. Skip also ends the turn with no task. With players entered, the page names who spins next.",
      "Before spinning for a younger or mixed group, edit the entries list under the wheel to replace Dare and Double Dare with milder prompts, or delete them outright for a Truth-only round.",
    ],
    supplementalSections: [
      {
        heading: "The default odds, which are not equal per label",
        body: "8 slices total, but two labels repeat: Truth appears twice and Dare appears twice, so each has a 2 in 8 chance, 25%. Double Dare, Pass to Left, Pass to Right and Skip each appear once, so each has a 1 in 8 chance, 12.5%. Deleting or editing any slice changes these odds immediately for the next spin. The Truth or Dare only wheel has 2 slices, so each comes up 1 in 2 times, 50%.",
      },
      {
        heading: "How the spin is actually settled",
        body: "The result is fixed before the animation finishes playing, not during it: pressing spin hands the decision to the browser's cryptographic random number generator, crypto.getRandomValues, which commits to a slice right away, with Math.random used only as a fallback on browsers without that API. Since Truth and Dare occupy two slices each, they are twice as likely to come up as Double Dare or either Pass option, by design, not by chance of the code. One spin's outcome never affects the next. The How Randomness Works page explains the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It cannot judge whether a dare suits your group or your room. The 30 suggested prompts avoid drinking, touching other players, phones and private messages, but a few are physical, such as jumping jacks or a plank, so skip any that do not suit someone. Anything riskier only appears if a player types it in. Edited or deleted slices last only for the current visit, so reloading the page restores the original 8 defaults with their original 2x Truth and 2x Dare weighting. The player list and the turn log are cleared on reload too.",
      },
    ],
    faqs: [
      {
        question: "Can I write custom dares on slices?",
        answer:
          "Edit every label with text specific to your group before spinning. Edits last only for the current visit; reloading the page restores the original 8 defaults.",
      },
      {
        question: "Is the default wheel spicy?",
        answer:
          "No. The slices only say Truth, Dare and the pass options, and the suggested prompts are mild: an embarrassing song, a robot voice, an impression of someone in the room. None involve drinking, touching other players, phones or private messages. Anything stronger only appears if someone types it in.",
      },
      {
        question: "Does Pass mean skip?",
        answer:
          "Close, but not quite. Pass to Left or Pass to Right means the current player does no task and the turn moves to that neighbor, who spins next. Skip also ends the turn with no task, and play carries on to the left. With players entered, the page names who spins next in each case.",
      },
      {
        question: "Can younger kids play?",
        answer:
          "Yes. The suggested prompts are written for mixed ages. For a gentler round, press Truth or Dare only to drop Double Dare, or delete the Dare slices in the entries list for a truths-only game.",
      },
      {
        question: "Where do the suggested prompts come from?",
        answer:
          "They are a fixed list of 15 truths and 15 dares written for this page. Each one is drawn at random, and none repeats until every prompt of that type has been used. Double Dare shows two dares. Turn off Suggest a prompt if your group wants to make up its own.",
      },
      {
        question: "Are Truth and Dare equally likely?",
        answer:
          "Yes to each other, but not to the rest of the wheel: Truth and Dare each occupy 2 of the 8 default slices, a 25% chance apiece, while Double Dare, Pass to Left, Pass to Right and Skip each hold 1 slice, 12.5% apiece. On the Truth or Dare only wheel it is a straight 50/50.",
      },
    ],
    relatedWheels: [
      { slug: "twister-spinner-online", anchor: "Twister mat spinner" },
      { slug: "should-i-text-him-wheel", anchor: "Relationship truth wheel" },
      { slug: "family-game-night-picker-wheel", anchor: "Family game selector" },
      { slug: "date-night-wheel", anchor: "Couples date dare night" },
      { slug: "yes-or-no-wheel", anchor: "Accept dare yes-no" },
      { slug: "random-word-generator-wheel", anchor: "Word-based dare prompts" },
    ],
  },

  "random-travel-destination-wheel": {
    directAnswer:
      "The Random Travel Destination Wheel points wanderlusters toward cities like Paris, Tokyo, Bali, or Cape Town when bucket lists grow faster than budgets allow. Spin for actual trip planning, classroom geography prompts, or daydream research sessions. Filter slices to domestic road-trip stops or luxury escapes by editing the list before you spin.",
    title: "Random Travel Wheel, Vacation Roulette",
    metaDescription:
      "Every destination sounds amazing? Spin Paris, Tokyo, Bali, or your bucket list and start planning the trip the wheel selects.",
    useCases: [
      {
        heading: "Anniversary trip lottery",
        body: "Couples spin among saved Pinterest boards and book flights for the winner.",
      },
      {
        heading: "Travel vlog series",
        body: "Creators let the wheel pick the next country they film for subscribers.",
      },
      {
        heading: "Study-abroad research",
        body: "Students spin continents first, then cities within the chosen region.",
      },
      {
        heading: "Language immersion picks",
        body: "Language clubs spin a destination and spend the week cooking one dish from that city.",
      },
      {
        heading: "Remote-work location roulette",
        body: "Digital nomads spin among visa-friendly cities and compare coworking costs for the winner.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with 10 default cities: Paris, Tokyo, New York, Maldives, Rome, Dubai, Bali, Sydney, Cape Town and London.",
      "Press SPIN THE WHEEL. The destination under the pointer when it stops is this round's result.",
      "Start researching flights, visas, and season weather for that destination before treating it as a booked plan.",
      "Running a shortlist over several rounds? Delete each city from the entries list under the wheel once you have ruled it out, so later spins only draw from cities still in the running.",
      "Want US states, national parks, or your own bucket list instead? Replace the entries list with your own destinations before spinning; the wheel rebuilds from whatever is there.",
    ],
    faqs: [
      {
        question: "Can I limit to US states?",
        answer:
          "Replace international cities with state names or national parks.",
      },
      {
        question: "Does it book flights?",
        answer:
          "It only names a place, you handle logistics separately.",
      },
      {
        question: "Can I weight dream trips?",
        answer:
          "Duplicate must-visit cities on extra slices to increase their odds.",
      },
      {
        question: "Is visa info included?",
        answer:
          "No travel advisories, research entry rules after the spin.",
      },
      {
        question: "Can couples save different lists?",
        answer:
          "Each person can bookmark a share link with their own city list pasted into the wheel.",
      },
      {
        question: "What are the odds of landing on a specific city?",
        answer:
          "With the default 10 cities, each has an equal 1 in 10 chance, 10%, since every slice is the same size. Duplicating a city on extra slices, or deleting cities you have ruled out, changes the odds for whatever remains.",
      },
    ],
    supplementalSections: [
      {
        heading: "Planning after the spin",
        body: "Treat the wheel as a shortlist generator, not a booking engine. After Paris or Tokyo lands, compare flight costs, visa rules, and season weather before you commit. Duplicate dream cities on extra slices if you want higher odds without editing the whole list.",
      },
      {
        heading: "How a destination is actually chosen",
        body: "The 10 default cities sit on equal-sized slices unless you duplicate one, so the baseline odds are 1 in 10, 10%, per city. Nothing is decided while the wheel is still turning for effect: pressing spin hands the outcome to the browser's cryptographic random number generator, crypto.getRandomValues, which commits to a slice immediately, falling back to Math.random only on browsers without that API. The How Randomness Works page explains the mechanism in full.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no flight-price lookup, visa database, or weather forecast of its own; it only names a place, and every logistical check happens after the spin, on your own. Any custom list you paste in, US states, a bucket list, or a duplicated-slice weighting, lasts only for the current visit; reload the page, and the original 10 default cities come back.",
      },
    ],
    relatedWheels: [
      { slug: "random-country-wheel", anchor: "Country geography wheel" },
      { slug: "random-hobby-generator-wheel", anchor: "Travel hobby ideas" },
      { slug: "date-night-wheel", anchor: "Local date adventure wheel" },
      { slug: "dinner-picker-wheel", anchor: "Airport food picker" },
      { slug: "self-care-wheel", anchor: "Travel self-care breaks" },
      { slug: "movie-picker-wheel", anchor: "Inflight movie picker" },
    ],
  },

  "random-hobby-generator-wheel": {
    directAnswer:
      "The Random Hobby Generator Wheel suggests pastimes, photography, gardening, coding, yoga, when weekends disappear into scrolling. Spin once, try the activity for a week, and track what sticks. Parents assign screen-free options to bored kids, retirees explore new skills, and accountability partners spin together to learn the same hobby in parallel.",
    title: "Random Hobby Generator, New Passion Picker",
    metaDescription:
      "Weekend disappearing into scrolling? Spin photography, baking, coding, or custom hobbies and commit to trying whatever lands this week.",
    useCases: [
      {
        heading: "Summer break boredom",
        body: "Parents load screen-free slices so kids pick crafts before reaching for tablets.",
      },
      {
        heading: "New Year resolutions",
        body: "Friend groups spin monthly and share progress photos in a group chat.",
      },
      {
        heading: "Retirement exploration",
        body: "Recent retirees spin gentle hobbies like gardening or watercolor until one clicks.",
      },
      {
        heading: "Corporate wellness weeks",
        body: "HR offers spin-to-try sessions for meditation, walking clubs, or journaling.",
      },
    ],
    howToSteps: [
      "Open the page. The wheel loads with all 30 hobbies, from photography and baking to bouldering and geocaching.",
      "Narrow the list with three filters: Cost to start (any, free to start, or free or small spend), Where (indoors or outdoors) and Company (on my own or with other people). Each choice rebuilds the wheel straight away.",
      "Delete any hobby you already do from the entries list, so the wheel only offers something new.",
      "Press SPIN THE WHEEL. The slice under the pointer when it stops is this week's hobby, and a first step for it appears under the wheel.",
      "Give that first step one honest week before you judge the hobby, then spin again if it did not stick.",
    ],
    supplementalSections: [
      {
        heading: "The list, in exact counts",
        body: "30 hobbies are on the wheel when the page opens, each the same size slice, so each has a 1 in 30 chance, about 3.3%. Filters shrink the pool: Free to start leaves 16 hobbies (1 in 16, about 6.3%), and Free to start with Indoors and On my own leaves 9 (1 in 9, about 11.1%). Every combination of filters keeps at least 4 hobbies on the wheel.",
      },
      {
        heading: "How the cost tags are set",
        body: "Free to start means you can begin with things most people already have, such as a phone, a computer, paper and a pencil, or a park nearby. Free or small spend adds the hobbies that need one small purchase, like a ball of yarn, a marker or a pack of seeds. The five that need equipment, a class or a venue fee (learning an instrument, cycling, bouldering, fishing and woodworking) only appear under Any cost. The tags describe a typical beginner's start, and prices vary by country, so no prices are quoted.",
      },
      {
        heading: "How the wheel actually picks",
        body: "Nothing is decided while the wheel is still spinning for effect. Pressing spin triggers the browser's cryptographic random number generator, crypto.getRandomValues, which settles the outcome at once, and the animation then plays out to land on that slice; a browser without that API uses Math.random as a fallback. Every slice carries equal weight, so no hobby is favoured over another, and one week's result has no bearing on the next spin. Full detail is on the How Randomness Works page.",
      },
      {
        heading: "What this wheel cannot do",
        body: "It has no record of what you tried last month or whether a hobby stuck; tracking progress is left to you. Filters and edits, a deleted hobby or a custom one typed in, hold only for the current visit. Changing a filter replaces your edits with the filtered list, and a reload brings back all 30 hobbies with every filter on its widest setting. A custom entry you add gets no stored first step.",
      },
    ],
    faqs: [
      {
        question: "Are hobbies expensive to start?",
        answer:
          "Many are not. Choose Free to start and the wheel keeps 16 hobbies you can begin with things most people already own, such as writing, running or origami. Free or small spend adds 9 more that need one small purchase.",
      },
      {
        question: "Can I remove hobbies I already do?",
        answer:
          "Yes. Delete them from the entries list under the wheel before you spin. The change lasts until you change a filter or reload the page, which brings back the full list.",
      },
      {
        question: "What does the first step card show?",
        answer:
          "After each spin, the card under the wheel gives one small, concrete thing to do this week for the hobby that landed, such as knitting a small square using only the knit stitch, and says whether it is free to start or needs a purchase or equipment.",
      },
      {
        question: "Should I spin daily or weekly?",
        answer:
          "Weekly trials give enough time to judge fit before the next spin.",
      },
      {
        question: "Can teens customize slices?",
        answer:
          "Yes, add skateboarding or any hobby they care about. A custom entry spins like any other, but the first step card only covers the 30 built-in hobbies.",
      },
      {
        question: "What are the odds of landing on a given hobby?",
        answer:
          "With all 30 hobbies on the wheel, each has an equal 1 in 30 chance, about 3.3%, since every slice is the same size. Filters and deletions shrink the pool and raise the odds on what remains; Free to start leaves 16, so each is 1 in 16.",
      },
    ],
    relatedWheels: [
      { slug: "self-care-wheel", anchor: "Wellness hobby wheel" },
      { slug: "what-to-draw-wheel", anchor: "Art hobby prompts" },
      { slug: "exercise-picker-wheel", anchor: "Active hobby movement wheel" },
      { slug: "random-travel-destination-wheel", anchor: "Travel as a hobby" },
      { slug: "random-color-wheel", anchor: "Color craft hobbies" },
      { slug: "pokemon-randomizer-wheel", anchor: "Gaming hobby challenges" },
    ],
  },

  "raffle-wheel": {
    directAnswer:
      "This wheel runs an online raffle draw from three independent data sources, auto-generated or pasted ticket numbers, pasted entrant names, or labeled prize slices such as Grand Prize and gift card, picked with the same free spin either way. Draw one winner or several without repeats, screen-record the spin, and copy a timestamped proof link entrants can check after the draw. Choose a mode, paste your list or set a count, and spin.",
    title: "Online Raffle Draw Wheel, Tickets, Names or Prizes",
    metaDescription:
      "Run a free online raffle draw: auto-generate ticket numbers, paste entrant names, or spin labeled prizes. Multi-winner draws with a shareable proof link.",
    h1: "Online Raffle Draw Wheel: Tickets, Names or Prizes",
    useCases: [
      {
        heading: "School carnival ticket stubs",
        body: "Leave the ticket paste box empty and set the count to 200; the wheel auto-generates #001 through #200. Spin live on the gym projector, and each winning stub is removed automatically so the next round cannot repeat a holder.",
      },
      {
        heading: "Labeled prize-wheel promos",
        body: "Switch to Prize labels and load Grand Prize, gift card, free merch and Try Again slices, the same prize-wheel job this page absorbed from the old prize-wheel URL, then spin once per customer while the audience watches the landing label.",
      },
      {
        heading: "Church raffle nights",
        body: "Youth groups sell numbered tickets for gift baskets. Paste the sold ticket numbers directly rather than using the auto-generated range, since not every number in a block necessarily sold, and spin while the audience watches the pointer stop.",
      },
      {
        heading: "Instagram live giveaways",
        body: "Switch to Entrant names, paste handles, set three winners, record the spin, and post the proof URL in Stories so commenters see the draw was fair.",
      },
      {
        heading: "Trade-show booth draws",
        body: "Exhibitors collect business cards, assign each a ticket number on-site, and spin hourly for branded swag. A pasted custom ticket list is not limited to a plain numeric range, so booth and badge numbers work as typed.",
      },
      {
        heading: "Nonprofit silent auctions",
        body: "Volunteers load paid raffle entries as numbers, draw the grand prize live, and archive the proof link for board records. Switching modes to double check a name against a ticket number starts a fresh draw, so finish the current draw first.",
      },
    ],
    howToSteps: [
      "Choose a mode above the controls: Ticket numbers, Entrant names, or Prize labels. Switching modes always starts a fresh draw and clears any winners already picked.",
      "In Ticket numbers mode, either set Auto-generate ticket count (clamped between 2 and 400) to generate a padded range such as #001 through #200, or paste your own ticket text, which replaces the auto-generated range entirely while the paste box has anything in it.",
      "In Entrant names or Prize labels mode, paste one entry per line. Names and tickets are deduplicated without case sensitivity, keeping whichever spelling appeared first; prize labels are not deduplicated, so repeating a label on purpose gives it a bigger share of the wheel.",
      "Set Winners to draw. A single winner needs just one spin; more than one removes each picked entry automatically, stopping once only two entries remain.",
      "Keep spinning until the winners or prizes list reaches the number you set. The proof and share controls appear once it does.",
      "Press Reset draw to clear the current result and spin the same pool again, or change mode to start over with a different data source.",
    ],
    supplementalSections: [
      {
        heading: "Three independent data sources, one wheel",
        body: "Ticket numbers, Entrant names and Prize labels each keep their own separate text, so switching modes does not merge or lose anything, the previous mode's list is simply not on the wheel while another mode is active. Within Ticket numbers mode specifically, typing anything into the paste box fully replaces the auto-generated range; clear the paste box to return to the count-based range.",
      },
      {
        heading: "The 400-ticket cap is enforced, not only shown in the field",
        body: "Auto-generated ticket ranges are clamped between 2 and 400, enforced in the number itself rather than only shown as a field hint the way some other number fields on this site work. Typing a number above 400 or a negative number both clamp correctly; typing exactly 0 is the one exception, since the field treats 0 as an empty value and falls back to its own default of 20 instead. Padding always uses at least 3 digits: a count of 20 generates #001 through #020, and a count of 400 generates #001 through #400, both padded to 3 digits since neither needs more.",
      },
      {
        heading: "Duplicate handling is different for prizes than for tickets or names",
        body: "Ticket numbers and entrant names are deduplicated case-insensitively as soon as you paste them, with a count of how many were removed. Prize labels are not deduplicated at all, so typing \"Try Again\" on three separate lines gives that outcome three slices instead of one, a deliberate way to weight a common result without a separate weighting control.",
      },
      {
        heading: "Multi-winner draws and the two-entry floor",
        body: "With Winners to draw above 1, each picked entry is removed from the wheel automatically, but removal stops once exactly two entries remain, the same rule used on the Winner Picker Wheel and Random Name Picker Wheel. Asking for more winners than you have tickets, names or prize labels means the draw can never finish, since the pool cannot shrink past two and an already-picked entry is not counted twice.",
      },
    ],
    faqs: [
      {
        question: "Can I spin ticket numbers instead of names?",
        answer:
          "Yes. Switch to Ticket numbers mode, paste stubs such as #047, or auto-generate a padded numbered range. The wheel treats each ticket as its own slice.",
      },
      {
        question: "Is this also a prize wheel?",
        answer:
          "Yes. Switch to Prize labels for classic prize-wheel giveaways such as Grand Prize, discounts or merch, or use Ticket numbers or Entrant names for a numbered or named raffle. One page covers all three after the old prize-wheel URL was merged here.",
      },
      {
        question: "How many tickets can I auto-generate?",
        answer:
          "Between 2 and 400, and the generated numbers are padded to at least 3 digits. A negative number clamps up to 2. Typing exactly 0 is the one exception: it falls back to the default of 20 rather than clamping down to 2, since the field treats 0 the same as an empty value.",
      },
      {
        question: "What happens if I paste my own ticket numbers after setting a count?",
        answer:
          "The pasted text takes over completely and the count field is ignored while anything is pasted. Clear the paste box to go back to the auto-generated range.",
      },
      {
        question: "Are duplicate prize labels removed like duplicate names?",
        answer:
          "No. Names and ticket numbers are deduplicated automatically, but prize labels are not, so you can repeat a label on purpose to give it more slices on the wheel.",
      },
      {
        question: "How do multi-winner raffle draws work?",
        answer:
          "Set how many winners you need, then keep spinning. Each pick is removed from the pool automatically, stopping once two entries remain, until the winners list reaches the number you set.",
      },
      {
        question: "What if I ask for more winners than I have tickets, names or prizes?",
        answer:
          "The draw cannot complete. Removal stops at two remaining entries, so the winners list can never reach a target higher than your total entry count, and the proof controls will not appear.",
      },
      {
        question: "What is the raffle proof link for?",
        answer:
          "Once the draw is complete, copy the proof URL, which records the result and a timestamp. Post it beside your live recording so entrants can check the outcome.",
      },
      {
        question: "Do I need accounts or uploads?",
        answer:
          "No. Entries stay in your browser. Paste names, tickets or prize labels, spin, and optionally record the screen. Nothing is sent to our servers.",
      },
    ],
    relatedWheels: [
      { slug: "winner-picker-wheel", anchor: "Social giveaway winner picker" },
      { slug: "random-name-picker-wheel", anchor: "Name-only raffle picker" },
      { slug: "classroom-spinner", anchor: "Teacher classroom hub" },
      { slug: "coin-flip-wheel", anchor: "Coin-flip tiebreaker" },
      { slug: "team-generator-wheel", anchor: "Split entrants into teams" },
    ],
  },

  "prize-wheel": {
    directAnswer:
      "The Prize Wheel labels each slice with rewards, Grand Prize, gift cards, bonus entries, so carnivals, retail promos, and stream giveaways feel like a game show. Spin once for a single winner or run several rounds, customize colors, and screen-record the landing slice for your audience. Need hardware instead? The buyer guide below explains what to look for in tabletop prize wheels.",
    title: "Prize Wheel, Free Spinning Giveaway Tool",
    metaDescription:
      "Spin labeled prize slices for store promos, stream giveaways, or party games, plus an honest guide if you want a physical wheel instead.",
    h1: "Prize Wheel, Spin for Giveaways & Promos",
    useCases: [
      {
        heading: "Retail grand-opening promos",
        body: "Managers load Grand Prize, 10% Off, and Free T-Shirt slices, spin when a customer completes a purchase, and photograph the result for social posts.",
      },
      {
        heading: "Twitch subscriber rewards",
        body: "Streamers assign sub-giveaway tiers to slices, spin live on overlay, and read the highlighted label when the wheel stops.",
      },
      {
        heading: "Birthday party game stations",
        body: "Parents set Candy, Small Toy, and Try Again slices so kids take turns spinning between cake and presents.",
      },
      {
        heading: "Corporate wellness challenges",
        body: "HR teams swap slices weekly, water bottle, gift card, extra PTO hour, and spin at all-hands to reward participation milestones.",
      },
      {
        heading: "Farmers market vendors",
        body: "Booth owners spin for free samples or discount codes, turning foot traffic into a visible, shareable moment.",
      },
    ],
    supplementalSections: [
      {
        heading: "Need a physical prize wheel? What to look for",
        body: "Dry-erase tabletop wheels ($30–$120) let staff rewrite prizes with markers, ideal for rotating retail promos. Look for a stable base, smooth bearing spin, and segments you can relabel without peeling stickers. Floor-standing wheels ($150–$400) suit trade shows but need transport storage. Check weight balance so the pointer does not favor one wedge after repeated spins. If you only run occasional online giveaways, a free browser prize wheel avoids storage, shipping, and bias from worn hardware, spin live on a tablet and screen-record instead.",
      },
    ],
    faqs: [
      {
        question: "Can I rename every prize slice?",
        answer:
          "Yes. Delete the defaults and type Grand Prize, Gift Card, or any label. Colors adjust automatically as you add slices.",
      },
      {
        question: "Is this better than buying a tabletop wheel?",
        answer:
          "Digital wheels need zero storage, update instantly, and use cryptographic randomness. Physical wheels shine when you want a tactile prop customers can touch in-store.",
      },
      {
        question: "Can I run multiple prize rounds?",
        answer:
          "Spin again after each winner or remove winning slices so the remaining prizes stay in the pool for the next round.",
      },
      {
        question: "Does it work on a phone at my booth?",
        answer:
          "Yes. Open the page on any phone or tablet, tap to spin, and tilt the screen toward customers, no app install required.",
      },
      {
        question: "How is this different from the raffle wheel?",
        answer:
          "The prize wheel emphasizes labeled rewards on each slice. The raffle wheel focuses on ticket numbers and multi-winner proof links for numbered entries.",
      },
    ],
    relatedWheels: [
      { slug: "raffle-wheel", anchor: "Ticket-number raffle draws" },
      { slug: "winner-picker-wheel", anchor: "Commenter giveaway picker" },
      { slug: "instagram-wheel-picker", anchor: "Instagram prize spinner" },
      { slug: "family-game-night-picker-wheel", anchor: "Family game prizes" },
      { slug: "random-color-wheel", anchor: "Color prize challenges" },
    ],
  },

  "classroom-spinner": {
    directAnswer:
      "The Classroom Spinner is a teacher hub with three tabs built from the site's own standalone tools: Student picker (the same Random Student Picker, remove-after-pick on by default), Teams (the same Team Generator, unbiased shuffle dealt round-robin), and a Timer tab with a 0 to 59 minute and second countdown that genuinely pauses and resumes, it no longer restarts from the top when you press Start again after Pause. One Fullscreen classroom toggle covers all three tabs for a projector, and the countdown keeps running in the background even while you are on a different tab.",
    title: "Classroom Spinner, Teacher Wheel Hub",
    metaDescription:
      "Teacher hub with three tabs: student spinner, team maker, and countdown timer, plus fullscreen mode for smartboards.",
    h1: "Classroom Spinner, Teacher Wheel Hub",
    useCases: [
      {
        heading: "Cold-calling in middle school ELA",
        body: "Teachers paste period-two rosters on the Student picker tab, keep Remove after pick on (the default), and spin so every reader shares analysis before anyone repeats, down to the last two names on the roster.",
      },
      {
        heading: "PE squads on field day",
        body: "Coaches switch to the Teams tab, paste 28 names, choose four teams, and get four balanced groups (7 each, since 28 divides evenly) sent to stations in under a minute.",
      },
      {
        heading: "Think-pair-share timing",
        body: "Open the Timer tab, set three minutes, press Fullscreen classroom, and students watch the countdown fill the screen. Pausing to give a verbal reminder and pressing Start timer again resumes from where it paused instead of restarting the full three minutes.",
      },
      {
        heading: "Substitute teacher plans",
        body: "Session history on the Student picker tab shows who was already called, numbered from the first pick of the period, so a guest teacher can see at a glance who is left without asking the class.",
      },
      {
        heading: "ESL small-group rotations",
        body: "Lead teachers spin for table leaders on the Student picker tab, generate teams of four on the Teams tab, then start a five-minute Timer for each speaking drill, all three tabs sharing one Fullscreen classroom toggle.",
      },
      {
        heading: "Running a timer while you take attendance on another tab",
        body: "Start the countdown on the Timer tab, then switch to Student picker or Teams to get the next activity ready. The countdown keeps running in the background and shows the correct remaining time the moment you switch back.",
      },
    ],
    howToSteps: [
      "Choose a tab: Student picker for calling on individuals, Teams for splitting the class into groups, or Timer for a countdown, all three share one roster-free interface, so set each one up independently.",
      "On Student picker, paste the roster and leave Remove after pick on (the default) so a called student drops off the wheel until only two remain; turn it off if repeat picks are fine.",
      "On Teams, paste the roster and set the number of teams, then press Generate teams for an unbiased, round-robin split where team sizes differ by at most one person.",
      "On Timer, set minutes and seconds with the sliders (0 to 59 each, disabled while the timer is running), then press Start timer.",
      "Press Pause at any point and the remaining time holds exactly where it stopped. Pressing Start timer again resumes the countdown from that paused time, it does not restart from the full duration.",
      "Press Fullscreen classroom to cover the site header, navigation and footer with just the active tab's controls, for any of the three tabs, and Exit fullscreen to return.",
    ],
    supplementalSections: [
      {
        heading: "The Student picker and Teams tabs are the exact standalone tools",
        body: "This hub embeds the same Random Student Picker and Team Generator Wheel used on their own pages, not a simplified copy. Every verified behavior from those tools carries over directly: remove-after-pick stops once exactly two names remain, bulk-pasted rosters add to the existing list rather than replacing it (paste up to 400 lines, names trimmed to 20 characters), and team splits divide a roster of n people into k teams so n mod k teams get one extra person and the rest split evenly, for example 7 people into 3 teams gives 3, 2 and 2.",
      },
      {
        heading: "Pause now genuinely resumes instead of restarting",
        body: "Pressing Pause freezes the display at the exact remaining time. Pressing Start timer afterward continues the countdown from that paused value rather than resetting to the configured minutes and seconds, confirmed by running a 3 minute countdown down to 2:57, pausing, waiting, and resuming: the display read 2:57 immediately after pressing Start timer again, then kept counting down normally. The timer only resets to the full configured duration when you press Reset, or the first time you press Start timer on a fresh countdown.",
      },
      {
        heading: "The countdown keeps running if you switch tabs",
        body: "Starting the Timer and then switching to Student picker or Teams does not pause or stop it. Tested directly: starting a countdown, switching to Student picker for about 2.5 seconds, then switching back to Timer showed the display had kept counting down the whole time, within normal rounding. Use this to set a timer running and get the next activity ready on another tab without losing time.",
      },
      {
        heading: "One Fullscreen toggle covers whichever tab is active",
        body: "Fullscreen classroom is a single control in the top card, shared across all three tabs rather than a separate toggle per tab. Pressing it while on the Timer tab shows a large countdown with the site header, navigation and footer covered; switching to Student picker or Teams while still fullscreen keeps that same covered layout for the newly active tab.",
      },
    ],
    faqs: [
      {
        question: "Does this replace the random student picker?",
        answer:
          "It includes the exact same Student picker behavior, plus a Teams tab and a Timer tab, as one bookmark for daily classroom routines instead of three separate tabs.",
      },
      {
        question: "How does fullscreen classroom mode work?",
        answer:
          "Press Fullscreen classroom to cover the site header, navigation and footer and fill the screen with the active tab's controls, Student picker and Teams both show a spin wheel, Timer shows just the countdown. Press Exit fullscreen to return.",
      },
      {
        question: "If I pause the timer, does Start timer resume it or restart it?",
        answer:
          "It resumes. Pressing Start timer after Pause continues from the exact remaining time shown when you paused, not from the full configured duration. Only Reset, or starting a fresh countdown, goes back to the full time.",
      },
      {
        question: "Does the timer keep running if I switch to another tab?",
        answer:
          "Yes. The countdown runs independently of which tab is visible, so starting it on the Timer tab and switching to Student picker or Teams does not pause it.",
      },
      {
        question: "Can I see who was already picked?",
        answer:
          "Yes. Session history on the Student picker tab logs each selected student during the period, numbered from the first pick, so you can balance participation before the bell.",
      },
      {
        question: "Is student data stored online?",
        answer:
          "No. Rosters and session history stay in your browser on that device; nothing is uploaded to our servers.",
      },
      {
        question: "Does the team maker balance sizes?",
        answer:
          "Yes. Teams are dealt round-robin after an unbiased shuffle, so sizes differ by at most one person even with a roster that does not divide evenly by the team count.",
      },
    ],
    relatedWheels: [
      { slug: "random-student-picker", anchor: "Standalone student picker" },
      { slug: "team-generator-wheel", anchor: "Dedicated team generator" },
      { slug: "random-name-picker-wheel", anchor: "Name picker wheel for any list" },
      { slug: "abcd-spin-wheel", anchor: "Multiple-choice quiz wheel" },
      { slug: "alphabet-spinner-wheel", anchor: "Letter-of-the-day spinner" },
      { slug: "winner-picker-wheel", anchor: "Classroom reward draw" },
    ],
  },
};

export function getWheelUniqueContent(slug: string): WheelUniqueContent | null {
  return WHEEL_UNIQUE_CONTENT[slug] ?? null;
}
