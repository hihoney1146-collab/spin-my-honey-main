# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tier2-modes.spec.ts >> Tier 2 mode differentiators >> date-night-wheel: location + budget rebuild pool
- Location: e2e/tier2-modes.spec.ts:42:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Cook together')
Expected: visible
Error: strict mode violation: getByText('Cook together') resolved to 3 elements:
    1) <li>Cook together</li> aka getByText('Cook together', { exact: true })
    2) <textarea rows="9" id=":R9csi:" spellcheck="false" aria-label="Names on the wheel, one per line" placeholder="Cook together↵Walk and dessert↵Board game night↵Movie and snacks↵Coffee date↵Museum or gallery↵Living-room picnic" class="flex w-full rounded-md px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[120px] lg:min-h-[160px] max-h-[60vh] text-base lg:text-sm border-…>Cook together↵Walk and dessert↵Board game night↵M…</textarea> aka getByRole('textbox', { name: 'Names on the wheel, one per' })
    3) <span class="sr-only">Add image for Cook together</span> aka getByText('Add image for Cook together')

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByText('Cook together')

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - region "Notifications (F8)":
    - list
  - region "Notifications alt+T"
  - generic [ref=e3]:
    - link "Skip to content" [ref=e4] [cursor=pointer]:
      - /url: "#main-content"
    - banner [ref=e5]:
      - navigation [ref=e6]:
        - generic [ref=e7]:
          - link "Online Spin Wheel Logo - Spin Wheel Decision Maker Online Spin Wheel" [ref=e8] [cursor=pointer]:
            - /url: /
            - img "Online Spin Wheel Logo - Spin Wheel Decision Maker" [ref=e11]
            - generic [ref=e13]: Online Spin Wheel
          - generic [ref=e14]:
            - link "Home" [ref=e15] [cursor=pointer]:
              - /url: /
            - link "All Wheels" [ref=e16] [cursor=pointer]:
              - /url: /all-spin-wheels
            - link "About" [ref=e17] [cursor=pointer]:
              - /url: /about-us
            - link "Blog" [ref=e18] [cursor=pointer]:
              - /url: /blog
            - link "Contact" [ref=e19] [cursor=pointer]:
              - /url: /contact-us
            - link "Privacy" [ref=e20] [cursor=pointer]:
              - /url: /privacy-policy
            - link "Disclaimer" [ref=e21] [cursor=pointer]:
              - /url: /disclaimer
            - generic [ref=e22]:
              - button "Toggle theme" [ref=e23] [cursor=pointer]:
                - img
              - button "Share" [ref=e24] [cursor=pointer]:
                - img
                - text: Share
    - main [ref=e25]:
      - article [ref=e26]:
        - navigation "Breadcrumb" [ref=e27]:
          - list [ref=e28]:
            - listitem [ref=e29]:
              - link "Home" [ref=e30] [cursor=pointer]:
                - /url: /
            - listitem [ref=e31]: /
            - listitem [ref=e32]:
              - link "All Spin Wheels" [ref=e33] [cursor=pointer]:
                - /url: /all-spin-wheels
            - listitem [ref=e34]: /
            - listitem [ref=e35]: "Date Night Wheel: What Should We Do Tonight?"
        - paragraph [ref=e36]: Decision
        - 'heading "Date Night Wheel: What Should We Do Tonight?" [level=1] [ref=e37]'
        - generic [ref=e38]:
          - paragraph [ref=e39]:
            - text: Built and maintained by
            - link "Raja Jahangir" [ref=e40] [cursor=pointer]:
              - /url: /author/raja-jahangir
          - paragraph [ref=e41]:
            - text: "Last updated:"
            - time [ref=e42]: December 1, 2026
        - generic [ref=e44]:
          - generic [ref=e45]:
            - generic [ref=e46]:
              - img [ref=e47]
              - generic [ref=e49]: Date-night filters
            - generic [ref=e50]:
              - paragraph [ref=e51]: Where
              - group "Location" [ref=e52]:
                - button "Anywhere" [ref=e53] [cursor=pointer]
                - button "At home" [ref=e54] [cursor=pointer]
                - button "Go out" [ref=e55] [cursor=pointer]
            - generic [ref=e56]:
              - paragraph [ref=e57]: Budget
              - group "Budget" [ref=e58]:
                - button "Any budget" [ref=e59] [cursor=pointer]
                - button "Budget" [ref=e60] [cursor=pointer]
                - button "Treat night" [ref=e61] [cursor=pointer]
            - paragraph [ref=e62]: Both filters rebuild the plan list from a tagged dataset (23 plans match). Custom edits stick until you switch filters. Then the new chip's list replaces them.
            - paragraph [ref=e63]: On the wheel now (23)
            - list [ref=e64]:
              - listitem [ref=e65]: Cook together
              - listitem [ref=e66]: Walk and dessert
              - listitem [ref=e67]: Board game night
              - listitem [ref=e68]: Movie and snacks
              - listitem [ref=e69]: Coffee date
              - listitem [ref=e70]: Museum or gallery
              - listitem [ref=e71]: Living-room picnic
              - listitem [ref=e72]: Dance in the kitchen
              - listitem [ref=e73]: Puzzle night
              - listitem [ref=e74]: Plan a future trip
              - listitem [ref=e75]: Casual dinner out
              - listitem [ref=e76]: Bowling or arcade
              - listitem [ref=e77]: Bookstore browse and tea
              - listitem [ref=e78]: Sunset walk downtown
              - listitem [ref=e79]: Food-truck crawl
              - listitem [ref=e80]: Free park picnic
              - listitem [ref=e81]: Thrift-store hunt
              - listitem [ref=e82]: Library date
              - listitem [ref=e83]: Nice dinner reservation
              - listitem [ref=e84]: Spa-style night in
              - listitem [ref=e85]: Concert or show
              - listitem [ref=e86]: Dessert tasting flight
              - listitem [ref=e87]: Cooking class kit
          - generic [ref=e88]:
            - generic [ref=e89]:
              - button "Copy link" [ref=e91] [cursor=pointer]:
                - img
                - text: Copy link
              - button "Spin the wheel" [ref=e92] [cursor=pointer]:
                - img "Spin wheel showing your entries. Use the Spin the Wheel button below to spin." [ref=e94]
              - button "SPIN THE WHEEL" [ref=e96] [cursor=pointer]:
                - img
                - generic [ref=e97]: SPIN THE WHEEL
            - generic [ref=e99]:
              - generic [ref=e100]:
                - generic [ref=e101]:
                  - heading "Manage Entries" [level=2] [ref=e103]
                  - generic [ref=e104]: 23 Active
                - paragraph [ref=e105]: Edit names in the box or in the list below
              - generic [ref=e106]:
                - generic [ref=e107]: Names on this wheel
                - paragraph [ref=e108]: Add, change or delete names here, one per line. Longer names are trimmed to 20 characters.
                - textbox "Names on the wheel, one per line" [ref=e109]:
                  - /placeholder: "Cook together\nWalk and dessert\nBoard game night\nMovie and snacks\nCoffee date\nMuseum or gallery\nLiving-room picnic"
                  - text: Cook together Walk and dessert Board game night Movie and snacks Coffee date Museum or gallery Living-room picnic Dance in the kitchen Puzzle night Plan a future trip Casual dinner out Bowling or arcade Bookstore browse and tea Sunset walk downtown Food-truck crawl Free park picnic Thrift-store hunt Library date Nice dinner reservation Spa-style night in Concert or show Dessert tasting flight Cooking class kit
                - button "Add all lines to wheel" [ref=e110] [cursor=pointer]:
                  - img
                  - text: Add all lines to wheel
              - generic [ref=e111]:
                - generic [ref=e112]: Quick Actions
                - generic [ref=e113]:
                  - button "Shuffle" [ref=e114] [cursor=pointer]:
                    - img
                    - text: Shuffle
                  - button "Sort" [ref=e115] [cursor=pointer]:
                    - img
                    - text: Sort
                  - button "Reset" [ref=e116] [cursor=pointer]:
                    - img
                    - text: Reset
                  - button "Clear all" [ref=e117] [cursor=pointer]:
                    - img
                    - text: Clear all
              - generic [ref=e118]:
                - generic [ref=e119]: Spin timer
                - generic [ref=e120]:
                  - paragraph [ref=e121]: 7s
                  - img [ref=e123]
                  - generic [ref=e129]:
                    - generic [ref=e130]: 3s fast
                    - generic [ref=e131]: 1 min max
              - generic [ref=e132]:
                - button "Collapse entries list" [expanded] [ref=e133] [cursor=pointer]:
                  - generic [ref=e134]:
                    - generic [ref=e135]: Entries List
                    - generic [ref=e136]: Hide
                  - generic [ref=e137]:
                    - generic [ref=e138]: 23 Total
                    - img [ref=e139]
                - region "Entries list" [ref=e141]:
                  - generic [ref=e142]:
                    - button "Previous page of entries" [disabled]:
                      - img
                    - generic [ref=e143]:
                      - text: Page 1 of 3
                      - generic [ref=e144]: · 1 to 10
                    - button "Next page of entries" [ref=e145] [cursor=pointer]:
                      - img
                  - generic [ref=e146]:
                    - generic [ref=e147]:
                      - generic [ref=e149]: "1"
                      - button "Deactivate entry Cook together" [ref=e150] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Cook together" [ref=e153] [cursor=pointer]: "#e74c3c"
                      - generic "Add image" [ref=e155] [cursor=pointer]:
                        - generic [ref=e156]: Add image for Cook together
                        - img [ref=e157]
                      - textbox "Entry name 1" [ref=e161]:
                        - /placeholder: Entry name
                        - text: Cook together
                      - button "Remove entry Cook together" [ref=e162] [cursor=pointer]:
                        - img
                    - generic [ref=e163]:
                      - generic [ref=e165]: "2"
                      - button "Deactivate entry Walk and dessert" [ref=e166] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Walk and dessert" [ref=e169] [cursor=pointer]: "#e67e22"
                      - generic "Add image" [ref=e171] [cursor=pointer]:
                        - generic [ref=e172]: Add image for Walk and dessert
                        - img [ref=e173]
                      - textbox "Entry name 2" [ref=e177]:
                        - /placeholder: Entry name
                        - text: Walk and dessert
                      - button "Remove entry Walk and dessert" [ref=e178] [cursor=pointer]:
                        - img
                    - generic [ref=e179]:
                      - generic [ref=e181]: "3"
                      - button "Deactivate entry Board game night" [ref=e182] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Board game night" [ref=e185] [cursor=pointer]: "#f39c12"
                      - generic "Add image" [ref=e187] [cursor=pointer]:
                        - generic [ref=e188]: Add image for Board game night
                        - img [ref=e189]
                      - textbox "Entry name 3" [ref=e193]:
                        - /placeholder: Entry name
                        - text: Board game night
                      - button "Remove entry Board game night" [ref=e194] [cursor=pointer]:
                        - img
                    - generic [ref=e195]:
                      - generic [ref=e197]: "4"
                      - button "Deactivate entry Movie and snacks" [ref=e198] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Movie and snacks" [ref=e201] [cursor=pointer]: "#2ecc71"
                      - generic "Add image" [ref=e203] [cursor=pointer]:
                        - generic [ref=e204]: Add image for Movie and snacks
                        - img [ref=e205]
                      - textbox "Entry name 4" [ref=e209]:
                        - /placeholder: Entry name
                        - text: Movie and snacks
                      - button "Remove entry Movie and snacks" [ref=e210] [cursor=pointer]:
                        - img
                    - generic [ref=e211]:
                      - generic [ref=e213]: "5"
                      - button "Deactivate entry Coffee date" [ref=e214] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Coffee date" [ref=e217] [cursor=pointer]: "#1abc9c"
                      - generic "Add image" [ref=e219] [cursor=pointer]:
                        - generic [ref=e220]: Add image for Coffee date
                        - img [ref=e221]
                      - textbox "Entry name 5" [ref=e225]:
                        - /placeholder: Entry name
                        - text: Coffee date
                      - button "Remove entry Coffee date" [ref=e226] [cursor=pointer]:
                        - img
                    - generic [ref=e227]:
                      - generic [ref=e229]: "6"
                      - button "Deactivate entry Museum or gallery" [ref=e230] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Museum or gallery" [ref=e233] [cursor=pointer]: "#3498db"
                      - generic "Add image" [ref=e235] [cursor=pointer]:
                        - generic [ref=e236]: Add image for Museum or gallery
                        - img [ref=e237]
                      - textbox "Entry name 6" [ref=e241]:
                        - /placeholder: Entry name
                        - text: Museum or gallery
                      - button "Remove entry Museum or gallery" [ref=e242] [cursor=pointer]:
                        - img
                    - generic [ref=e243]:
                      - generic [ref=e245]: "7"
                      - button "Deactivate entry Living-room picnic" [ref=e246] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Living-room picnic" [ref=e249] [cursor=pointer]: "#9b59b6"
                      - generic "Add image" [ref=e251] [cursor=pointer]:
                        - generic [ref=e252]: Add image for Living-room picnic
                        - img [ref=e253]
                      - textbox "Entry name 7" [ref=e257]:
                        - /placeholder: Entry name
                        - text: Living-room picnic
                      - button "Remove entry Living-room picnic" [ref=e258] [cursor=pointer]:
                        - img
                    - generic [ref=e259]:
                      - generic [ref=e261]: "8"
                      - button "Deactivate entry Dance in the kitchen" [ref=e262] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Dance in the kitchen" [ref=e265] [cursor=pointer]: "#e91e63"
                      - generic "Add image" [ref=e267] [cursor=pointer]:
                        - generic [ref=e268]: Add image for Dance in the kitchen
                        - img [ref=e269]
                      - textbox "Entry name 8" [ref=e273]:
                        - /placeholder: Entry name
                        - text: Dance in the kitchen
                      - button "Remove entry Dance in the kitchen" [ref=e274] [cursor=pointer]:
                        - img
                    - generic [ref=e275]:
                      - generic [ref=e277]: "9"
                      - button "Deactivate entry Puzzle night" [ref=e278] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Puzzle night" [ref=e281] [cursor=pointer]: "#e74c3c"
                      - generic "Add image" [ref=e283] [cursor=pointer]:
                        - generic [ref=e284]: Add image for Puzzle night
                        - img [ref=e285]
                      - textbox "Entry name 9" [ref=e289]:
                        - /placeholder: Entry name
                        - text: Puzzle night
                      - button "Remove entry Puzzle night" [ref=e290] [cursor=pointer]:
                        - img
                    - generic [ref=e291]:
                      - generic [ref=e293]: "10"
                      - button "Deactivate entry Plan a future trip" [ref=e294] [cursor=pointer]:
                        - img
                      - textbox "Color for entry Plan a future trip" [ref=e297] [cursor=pointer]: "#e67e22"
                      - generic "Add image" [ref=e299] [cursor=pointer]:
                        - generic [ref=e300]: Add image for Plan a future trip
                        - img [ref=e301]
                      - textbox "Entry name 10" [ref=e305]:
                        - /placeholder: Entry name
                        - text: Plan a future trip
                      - button "Remove entry Plan a future trip" [ref=e306] [cursor=pointer]:
                        - img
        - paragraph [ref=e307]: The Date Night Wheel assigns couple activities, bowling, stargazing, cooking together, arcade nights, from a shared list so neither partner carries the planning burden alone. Customize slices with local spots, spin on Saturday afternoon, and treat the result as the plan unless you both agree to respin. Long-distance pairs spin over video chat and sync activities in parallel cities.
        - generic [ref=e308]:
          - heading "Embed this wheel" [level=2] [ref=e309]
          - paragraph [ref=e310]:
            - text: Paste this iframe on your site. The attribution link below credits
            - link "Online Spin Wheel" [ref=e311] [cursor=pointer]:
              - /url: https://onlinespinwheel.fun/
            - text: .
          - 'region "Embed code for Date Night Wheel: What Should We Do Tonight?" [ref=e312]':
            - code [ref=e313]: "<iframe src=\"https://onlinespinwheel.fun/embed/date-night-wheel\" width=\"500\" height=\"520\" frameborder=\"0\" title=\"Date Night Wheel: What Should We Do Tonight?, Online Spin Wheel\" style=\"border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);\" ></iframe> <p style=\"text-align:center;margin-top:10px;font-size:14px;\"> <a href=\"https://onlinespinwheel.fun/\" target=\"_blank\" rel=\"nofollow noopener\">Online Spin Wheel</a> </p>"
          - button "Copy embed code" [ref=e314] [cursor=pointer]:
            - img
            - text: Copy embed code
          - paragraph [ref=e315]:
            - text: To make it resize on phones, or to see what the embed does and does not do, read the
            - link "spin wheel embed guide" [ref=e316] [cursor=pointer]:
              - /url: /spin-wheel-widget
            - text: .
        - generic [ref=e317]:
          - heading "More on Online Spin Wheel" [level=2] [ref=e318]
          - paragraph [ref=e319]: Browse every specialty wheel we publish, or try one of the related tools below.
          - list [ref=e320]:
            - listitem [ref=e321]:
              - link "All specialty wheels" [ref=e322] [cursor=pointer]:
                - /url: /all-spin-wheels
            - listitem [ref=e323]:
              - link "Add images to wheels" [ref=e324] [cursor=pointer]:
                - /url: /tutorial-adding-images-to-spin-wheels
            - listitem [ref=e325]:
              - link "How we compare with other pickers" [ref=e326] [cursor=pointer]:
                - /url: /wheel-of-names-alternative
            - listitem [ref=e327]:
              - link "Wheel vs hat draw vs number generator" [ref=e328] [cursor=pointer]:
                - /url: /comparison-spin-wheel-vs-traditional-methods
            - listitem [ref=e329]:
              - 'link "Example: school scenario" [ref=e330] [cursor=pointer]':
                - /url: /case-study-school-using-spin-wheels
        - generic [ref=e331]:
          - heading "Related Wheels" [level=2] [ref=e332]
          - list [ref=e333]:
            - listitem [ref=e334]:
              - link "Dinner before date night" [ref=e335] [cursor=pointer]:
                - /url: /dinner-picker-wheel
                - img [ref=e336]
                - text: Dinner before date night
            - listitem [ref=e337]:
              - link "Movie after your date" [ref=e338] [cursor=pointer]:
                - /url: /movie-picker-wheel
                - img [ref=e339]
                - text: Movie after your date
            - listitem [ref=e340]:
              - link "Couples self-care wheel" [ref=e341] [cursor=pointer]:
                - /url: /self-care-wheel
                - img [ref=e342]
                - text: Couples self-care wheel
            - listitem [ref=e343]:
              - link "Check your date's zodiac sign" [ref=e344] [cursor=pointer]:
                - /url: /zodiac-sign-wheel
                - img [ref=e345]
                - text: Check your date's zodiac sign
            - listitem [ref=e346]:
              - link "Go-out-or-stay-in wheel" [ref=e347] [cursor=pointer]:
                - /url: /yes-or-no-wheel
                - img [ref=e348]
                - text: Go-out-or-stay-in wheel
            - listitem [ref=e349]:
              - link "What to wear on date night" [ref=e350] [cursor=pointer]:
                - /url: /outfit-picker-wheel
                - img [ref=e351]
                - text: What to wear on date night
        - generic [ref=e352]:
          - generic [ref=e353]:
            - heading "New relationship icebreakers" [level=2] [ref=e354]
            - paragraph [ref=e355]: Early daters can pick Budget to keep expensive dinners off the wheel. That leaves 14 low-cost ideas such as Coffee date, Walk and dessert, Library date and Free park picnic, so the first few dates stay low-pressure.
          - generic [ref=e356]:
            - heading "Anniversary surprises" [level=2] [ref=e357]
            - paragraph [ref=e358]: "One partner can switch to Treat night, which leaves 5 bigger ideas: Nice dinner reservation, Spa-style night in, Concert or show, Dessert tasting flight and Cooking class kit. Spin together, then book the one that lands."
          - generic [ref=e359]:
            - heading "Budget-conscious months" [level=2] [ref=e360]
            - paragraph [ref=e361]: Choose Budget and keep Where on Anywhere to spin only the 14 low-cost plans. Combine it with At home for 8 ideas or Go out for 7.
          - generic [ref=e362]:
            - heading "Rainy weekend backups" [level=2] [ref=e363]
            - paragraph [ref=e364]: Switch Where to At home and Budget to Any budget for 10 indoor ideas such as Board game night, Puzzle night, Living-room picnic and Cooking class kit, without checking a weather app.
          - generic [ref=e365]:
            - heading "Planning in turns" [level=2] [ref=e366]
            - paragraph [ref=e367]: Take turns being the person who picks the filters, and let the other person press SPIN THE WHEEL. Neither partner carries all of the planning, and the result belongs to both of you.
          - generic [ref=e368]:
            - heading "How many plans each filter leaves" [level=2] [ref=e369]
            - paragraph [ref=e370]: "The wheel is built from 23 date ideas, each tagged with where it happens and its budget. Plans per combination, Any budget / Budget / Treat night: Anywhere 23 / 14 / 5, At home 10 / 8 / 2, Go out 14 / 7 / 3. Some plans fit more than one place, such as Free park picnic, which is tagged for both at home and going out."
          - generic [ref=e371]:
            - heading "How each spin is decided" [level=2] [ref=e372]
            - paragraph [ref=e373]: Your browser's cryptographic random number generator, crypto.getRandomValues, settles the rotation as soon as you press spin, falling back to Math.random only where that API is unavailable. The animation is that result playing out, not a preview of a decision made elsewhere. Every plan has an equal chance, so with the full list of 23 each plan has about a 4.3% chance, and with At home and Treat night each of the 2 plans has 50%. Earlier spins never influence the next one. The full mechanism is covered on our How Randomness Works page.
          - generic [ref=e374]:
            - heading "What this wheel does not do" [level=2] [ref=e375]
            - paragraph [ref=e376]: It does not know your location, opening hours, budget amounts or accessibility needs. The budget tags are rough categories, not prices, so check costs before you commit. Skip any idea that does not suit one of you.
          - generic [ref=e377]:
            - heading "Built-in features" [level=2] [ref=e378]
            - paragraph [ref=e379]: Separate Where (anywhere / at home / go out) and Budget (any / budget / treat) filters rebuild a tagged plan dataset. Defaults own the full pool on load.
          - generic [ref=e380]:
            - generic [ref=e381]:
              - heading "How to Use the Date Night Wheel" [level=2] [ref=e382]
              - generic:
                - img
            - list [ref=e383]:
              - listitem [ref=e384]: "Choose where: Anywhere (the default), At home, or Go out."
              - listitem [ref=e385]: "Choose a budget: Any budget (the default), Budget, or Treat night. The wheel rebuilds immediately, and the page shows how many plans match, for example 14 for Anywhere with Budget."
              - listitem [ref=e386]: Read the list under the filters and delete or edit any plan that does not suit you in the entries list under the wheel. Your edits stay until you change a filter.
              - listitem [ref=e387]: Press SPIN THE WHEEL. The spin timer is 7 seconds by default and can be set from 3 seconds to 1 minute. The slice under the pointer when the wheel stops is your plan.
              - listitem [ref=e388]: Agree before you spin whether the result is final, then do it. The wheel only picks an idea; you still book any tickets or tables yourself.
          - generic [ref=e389]:
            - heading "Frequently Asked Questions" [level=2] [ref=e390]
            - generic [ref=e392]:
              - generic [ref=e393]:
                - heading "How do the Where and Budget filters work?" [level=3] [ref=e394]:
                  - button "How do the Where and Budget filters work?" [ref=e395] [cursor=pointer]:
                    - text: How do the Where and Budget filters work?
                    - img [ref=e396]
                - region "How do the Where and Budget filters work?":
                  - paragraph [ref=e400]: They independently filter a list of 23 tagged date ideas. At home plus Budget shows 8 low-cost indoor plans; Go out plus Treat night shows 3 bigger outings. Both default to Anywhere / Any budget so all 23 plans are on the wheel when the page opens.
              - generic [ref=e401]:
                - heading "Can we mix at-home and going-out ideas?" [level=3] [ref=e402]:
                  - button "Can we mix at-home and going-out ideas?" [ref=e403] [cursor=pointer]:
                    - text: Can we mix at-home and going-out ideas?
                    - img [ref=e404]
                - region "Can we mix at-home and going-out ideas?":
                  - paragraph [ref=e408]: Yes. Leave Where on Anywhere to keep both. Budget is a separate filter, so a cheap night out is only mixed with a treat-night reservation if you choose Any budget.
              - generic [ref=e409]:
                - heading "What if one partner hates the result?" [level=3] [ref=e410]:
                  - button "What if one partner hates the result?" [ref=e411] [cursor=pointer]:
                    - text: What if one partner hates the result?
                    - img [ref=e412]
                - region "What if one partner hates the result?":
                  - paragraph [ref=e416]: Set a one-time veto before spinning or remove disliked options from the list. Edits to the list stay until you change a filter.
              - generic [ref=e417]:
                - heading "Does it book reservations?" [level=3] [ref=e418]:
                  - button "Does it book reservations?" [ref=e419] [cursor=pointer]:
                    - text: Does it book reservations?
                    - img [ref=e420]
                - region "Does it book reservations?":
                  - paragraph [ref=e424]: It only picks the activity, you still call the restaurant or buy tickets after the spin.
              - generic [ref=e425]:
                - heading "Is every plan equally likely?" [level=3] [ref=e426]:
                  - button "Is every plan equally likely?" [ref=e427] [cursor=pointer]:
                    - text: Is every plan equally likely?
                    - img [ref=e428]
                - region "Is every plan equally likely?":
                  - paragraph [ref=e432]: Yes. Every slice is the same size, so each plan on the wheel has the same chance, and earlier spins never change the odds.
              - generic [ref=e433]:
                - heading "Can long-distance couples use it?" [level=3] [ref=e434]:
                  - button "Can long-distance couples use it?" [ref=e435] [cursor=pointer]:
                    - text: Can long-distance couples use it?
                    - img [ref=e436]
                - region "Can long-distance couples use it?":
                  - paragraph [ref=e440]: Spin the same wheel on a video call and do parallel activities like simultaneous cooking or synced movie streams. Pick the Anywhere and Budget filters, then edit the list so every plan can be done from two different cities.
          - generic [ref=e442]:
            - link "Browse all wheels" [ref=e443] [cursor=pointer]:
              - /url: /all-spin-wheels
            - link "Read our blog" [ref=e444] [cursor=pointer]:
              - /url: /blog
            - link "Back to homepage" [ref=e445] [cursor=pointer]:
              - /url: /
    - contentinfo [ref=e446]:
      - generic [ref=e448]:
        - generic [ref=e449]:
          - generic [ref=e450]:
            - link "Online Spin Wheel - Free Spin Wheel Tool Online Spin Wheel" [ref=e451] [cursor=pointer]:
              - /url: /
              - img "Online Spin Wheel - Free Spin Wheel Tool" [ref=e453]
              - generic [ref=e454]: Online Spin Wheel
            - paragraph [ref=e455]: Making Decisions Fun, One Spin at a Time. The ultimate spin wheel tool for random, fair, and exciting choices.
            - generic [ref=e458]: Online & Ready to Spin
            - generic [ref=e459]:
              - heading "Follow Online Spin Wheel" [level=3] [ref=e460]
              - generic [ref=e461]:
                - link "Follow Online Spin Wheel on Pinterest" [ref=e462] [cursor=pointer]:
                  - /url: https://www.pinterest.com/onlinespinwheel/
                  - img [ref=e463]
                - link "Follow Online Spin Wheel on Instagram" [ref=e465] [cursor=pointer]:
                  - /url: https://www.instagram.com/onlinespinwheel/
                  - img [ref=e466]
                - link "Follow Online Spin Wheel on X" [ref=e469] [cursor=pointer]:
                  - /url: https://x.com/onlinespinwheel
                  - img [ref=e470]
                - link "Follow Online Spin Wheel on YouTube" [ref=e472] [cursor=pointer]:
                  - /url: https://www.youtube.com/@OnlineSpinWheel
                  - img [ref=e473]
            - generic [ref=e476]:
              - heading "Get in Touch" [level=3] [ref=e477]:
                - img [ref=e478]
                - text: Get in Touch
              - generic [ref=e481]:
                - paragraph [ref=e482]: "Email us at:"
                - link "onlinespinwheel@gmail.com" [ref=e483] [cursor=pointer]:
                  - /url: mailto:onlinespinwheel@gmail.com
                  - img [ref=e484]
                  - generic [ref=e487]: onlinespinwheel@gmail.com
              - paragraph [ref=e488]: We typically respond within 24-48 hours
          - generic [ref=e489]:
            - heading "Quick Links" [level=3] [ref=e490]
            - list [ref=e491]:
              - listitem [ref=e492]:
                - link "Home" [ref=e493] [cursor=pointer]:
                  - /url: /
              - listitem [ref=e494]:
                - link "All Spin Wheels" [ref=e495] [cursor=pointer]:
                  - /url: /all-spin-wheels
              - listitem [ref=e496]:
                - link "About Us" [ref=e497] [cursor=pointer]:
                  - /url: /about-us
              - listitem [ref=e498]:
                - link "Blog" [ref=e499] [cursor=pointer]:
                  - /url: /blog
              - listitem [ref=e500]:
                - link "Contact" [ref=e501] [cursor=pointer]:
                  - /url: /contact-us
            - heading "Team" [level=3] [ref=e502]
            - list [ref=e503]:
              - listitem [ref=e504]:
                - link "Armghana Zeeshan" [ref=e505] [cursor=pointer]:
                  - /url: /author/armghana-zeeshan
              - listitem [ref=e506]:
                - link "Zoha Zeeshan" [ref=e507] [cursor=pointer]:
                  - /url: /author/zoha-zeeshan
              - listitem [ref=e508]:
                - link "Raja Jahangir" [ref=e509] [cursor=pointer]:
                  - /url: /author/raja-jahangir
              - listitem [ref=e510]:
                - link "Faisal Zahir" [ref=e511] [cursor=pointer]:
                  - /url: /author/faisal-zahir
          - generic [ref=e512]:
            - heading "Featured Wheels" [level=3] [ref=e513]
            - list [ref=e514]:
              - listitem [ref=e515]:
                - link "ABCD Spin Wheel" [ref=e516] [cursor=pointer]:
                  - /url: /abcd-spin-wheel
              - listitem [ref=e517]:
                - link "Secret Santa Wheel Generator" [ref=e518] [cursor=pointer]:
                  - /url: /secret-santa-wheel-generator
              - listitem [ref=e519]:
                - link "Should I Text Him Wheel" [ref=e520] [cursor=pointer]:
                  - /url: /should-i-text-him-wheel
              - listitem [ref=e521]:
                - link "Outfit Picker Wheel" [ref=e522] [cursor=pointer]:
                  - /url: /outfit-picker-wheel
              - listitem [ref=e523]:
                - link "Alphabet Spinner Wheel" [ref=e524] [cursor=pointer]:
                  - /url: /alphabet-spinner-wheel
              - listitem [ref=e525]:
                - link "Self Care Wheel" [ref=e526] [cursor=pointer]:
                  - /url: /self-care-wheel
              - listitem [ref=e527]:
                - link "Random Name Picker Wheel" [ref=e528] [cursor=pointer]:
                  - /url: /random-name-picker-wheel
              - listitem [ref=e529]:
                - link "Raffle Wheel" [ref=e530] [cursor=pointer]:
                  - /url: /raffle-wheel
              - listitem [ref=e531]:
                - link "Classroom Spinner" [ref=e532] [cursor=pointer]:
                  - /url: /classroom-spinner
          - generic [ref=e533]:
            - heading "Resources" [level=3] [ref=e534]
            - list [ref=e535]:
              - listitem [ref=e536]:
                - link "Fairness study (100k spins)" [ref=e537] [cursor=pointer]:
                  - /url: /spin-wheel-fairness-study
              - listitem [ref=e538]:
                - link "Press kit and resources" [ref=e539] [cursor=pointer]:
                  - /url: /press-kit
              - listitem [ref=e540]:
                - link "How randomness works" [ref=e541] [cursor=pointer]:
                  - /url: /how-randomness-works
              - listitem [ref=e542]:
                - link "Embed a spin wheel" [ref=e543] [cursor=pointer]:
                  - /url: /spin-wheel-widget
              - listitem [ref=e544]:
                - link "Christmas activity generator" [ref=e545] [cursor=pointer]:
                  - /url: /christmas-activity-generator
              - listitem [ref=e546]:
                - link "Dice roller" [ref=e547] [cursor=pointer]:
                  - /url: /dice-roller
              - listitem [ref=e548]:
                - link "Add images to wheels" [ref=e549] [cursor=pointer]:
                  - /url: /tutorial-adding-images-to-spin-wheels
              - listitem [ref=e550]:
                - link "How we compare with other pickers" [ref=e551] [cursor=pointer]:
                  - /url: /wheel-of-names-alternative
              - listitem [ref=e552]:
                - link "Wheel vs hat draw vs number generator" [ref=e553] [cursor=pointer]:
                  - /url: /comparison-spin-wheel-vs-traditional-methods
              - listitem [ref=e554]:
                - 'link "Example: school scenario" [ref=e555] [cursor=pointer]':
                  - /url: /case-study-school-using-spin-wheels
              - listitem [ref=e556]:
                - 'link "Example: community event scenario" [ref=e557] [cursor=pointer]':
                  - /url: /case-study-community-event-using-spin-wheels
          - generic [ref=e558]:
            - heading "Legal" [level=3] [ref=e559]
            - list [ref=e560]:
              - listitem [ref=e561]:
                - link "Privacy Policy" [ref=e562] [cursor=pointer]:
                  - /url: /privacy-policy
              - listitem [ref=e563]:
                - link "Cookie Policy" [ref=e564] [cursor=pointer]:
                  - /url: /cookie-policy
              - listitem [ref=e565]:
                - link "Terms & Conditions" [ref=e566] [cursor=pointer]:
                  - /url: /terms-and-conditions
              - listitem [ref=e567]:
                - link "Disclaimer" [ref=e568] [cursor=pointer]:
                  - /url: /disclaimer
              - listitem [ref=e569]:
                - link "Sitemap" [ref=e570] [cursor=pointer]:
                  - /url: /sitemap.xml
        - generic [ref=e572]:
          - paragraph [ref=e573]: © 2026 Online Spin Wheel. All rights reserved.
          - button "Cookie settings" [ref=e574] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | test.describe("Tier 2 mode differentiators", () => {
  4  |   test("yes-or-no-wheel: default weights own the pool + Best of 3", async ({
  5  |     page,
  6  |   }) => {
  7  |     await page.goto("/yes-or-no-wheel", { waitUntil: "domcontentloaded" });
  8  |     await expect(page.getByText("On the wheel now (5 slices)")).toBeVisible({
  9  |       timeout: 30_000,
  10 |     });
  11 |     await expect(page.getByText("Yes ×2")).toBeVisible();
  12 |     await expect(page.getByText("Maybe ×1")).toBeVisible();
  13 |     await page.locator("#w-yes").fill("4");
  14 |     await expect(page.getByText("Yes ×4")).toBeVisible();
  15 |     await page.locator('label[for="best-of-3"]').click();
  16 |     await expect(page.locator("#best-of-3")).toBeChecked();
  17 |   });
  18 | 
  19 |   test("dinner-picker-wheel: default cuisine pool + chains absorb", async ({
  20 |     page,
  21 |   }) => {
  22 |     await page.goto("/dinner-picker-wheel", { waitUntil: "domcontentloaded" });
  23 |     await expect(page.getByText("Italian pasta")).toBeVisible({ timeout: 30_000 });
  24 |     await page.getByRole("button", { name: "Fast-casual / chains" }).click();
  25 |     await expect(page.getByText("Burger chain")).toBeVisible();
  26 |     await page.getByRole("button", { name: "Leftovers" }).click();
  27 |     await expect(page.getByText("Fried rice with leftovers")).toBeVisible();
  28 |   });
  29 | 
  30 |   test("movie-picker-wheel: horror mood + watchlist paste", async ({ page }) => {
  31 |     await page.goto("/movie-picker-wheel", { waitUntil: "domcontentloaded" });
  32 |     await expect(page.getByText("Feel-good comedy")).toBeVisible({
  33 |       timeout: 30_000,
  34 |     });
  35 |     await page.getByRole("button", { name: "Horror / thriller" }).click();
  36 |     await expect(page.getByText("Classic horror")).toBeVisible();
  37 |     await page.getByRole("button", { name: "Paste my watchlist" }).click();
  38 |     await page.locator("#movie-list").fill("Dune\nArrival");
  39 |     await expect(page.getByText("Dune", { exact: true })).toBeVisible();
  40 |   });
  41 | 
  42 |   test("date-night-wheel: location + budget rebuild pool", async ({ page }) => {
  43 |     await page.goto("/date-night-wheel", { waitUntil: "domcontentloaded" });
> 44 |     await expect(page.getByText("Cook together")).toBeVisible({
     |                                                   ^ Error: expect(locator).toBeVisible() failed
  45 |       timeout: 30_000,
  46 |     });
  47 |     await page.getByRole("button", { name: "At home" }).click();
  48 |     await page.getByRole("button", { name: "Treat night" }).click();
  49 |     await expect(page.getByText("Spa-style night in")).toBeVisible();
  50 |   });
  51 | 
  52 |   test("zodiac-sign-wheel: 7/27 highlights Leo", async ({ page }) => {
  53 |     await page.goto("/zodiac-sign-wheel", { waitUntil: "domcontentloaded" });
  54 |     await expect(page.locator("#zodiac-month")).toBeVisible({ timeout: 30_000 });
  55 |     await expect(page.getByRole("listitem").filter({ hasText: /^Aries$/ })).toBeVisible();
  56 |     await page.locator("#zodiac-month").fill("7");
  57 |     await page.locator("#zodiac-day").fill("27");
  58 |     await page.getByRole("button", { name: /Show sign/i }).click();
  59 |     await expect(page.getByText(/7\/27/)).toBeVisible();
  60 |     await expect(page.getByText("Leo (highlighted)")).toBeVisible();
  61 |   });
  62 | });
  63 | 
```