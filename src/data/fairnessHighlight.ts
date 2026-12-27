/**
 * One wheel from the published fairness study (src/generated/fairnessStudy.json): how often each of
 * 8 equal slices won in 10,000 spins. Kept apart so the homepage does not carry the whole study; the
 * test beside this file checks it against the study.
 */
export const EIGHT_SLICE_RUN = {
  spins: 10_000,
  expected: 1_250,
  chiSquare: 6.2176,
  limit: 14.067,
  wins: [1251, 1241, 1237, 1300, 1262, 1223, 1198, 1288],
  sizesTested: 10,
  sizesPassed: 9,
};
