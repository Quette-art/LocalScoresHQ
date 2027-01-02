import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { classifyGameNotification } from "../src/notificationPolicy.js";
import { applyVerifiedBasketballFinal, matchesSilentVerifiedBasketballFinal } from "../src/data/verifiedBasketballFinals.js";

const expected = [
  ["bb-e14b586d-a89a-4a3e-a61a-716c81ed34ab", 58, 40],
  ["bb-final-b-2027-01-01-mckinley-tech-kipp-legacy", 47, 44],
  ["bb-0aff73be-74e1-44d2-b5d0-320b93b10f8d", 44, 62],
  ["bb-final-b-2026-12-30-bowie-gwynn-park", 34, 41],
  ["bb-final-b-2026-12-30-arundel-high-point", 83, 28],
  ["bb-final-b-2026-12-30-wootton-cmit-north", 69, 49],
  ["bb-final-g-2026-12-30-jackson-reed-upper-st-clair", 43, 48],
  ["bb-final-b-2026-12-30-patriot-friendship-tech", 57, 52],
  ["bb-final-g-2026-12-30-dunbar-bonner-prendie", 48, 73],
  ["bb-final-b-2026-12-30-parkdale-patterson", 22, 45],
  ["bb-final-b-2026-12-30-friendly-gaithersburg", 67, 72],
  ["bb-final-b-2026-12-29-bard-penfield", 22, 64],
  ["bb-final-b-2026-12-29-landon-roosevelt", 50, 57],
  ["bb-940faed5-4bc1-424f-9e49-2124a763b61e", 65, 60],
  ["bb-64a7d181-e40b-4a96-9d27-b83e7996519b", 48, 78],
  ["bb-final-b-2026-12-29-benjamin-franklin-parkdale", 36, 43],
  ["bb-final-b-2026-12-29-poolesville-cmit-north", 72, 34],
  ["bb-final-b-2026-12-29-dci-patterson", 36, 44],
  ["bb-final-b-2026-12-28-bard-eisenhower", 64, 67],
  ["bb-final-g-2026-12-28-fairmont-heights-thomas-stone", 50, 77],
  ["bb-final-b-2026-12-29-dunbar-largo", 71, 55],
  ["bb-final-g-2026-12-29-coolidge-langley", 43, 66],
  ["bb-final-b-2026-12-29-friendship-tech-pallotti", 56, 61],
  ["bb-f9aae619-e460-4efb-9374-9916fc5a8539", 66, 47],
  ["bb-24ea3930-50ae-4e52-aa15-7d457fcb61e6", 49, 53],
  ["bb-confirmed-g-2026-12-29-ballou-at-thurgood-marshall-academy", 2, 0],
  ["bb-confirmed-b-2026-12-29-ballou-at-thurgood-marshall-academy", 51, 55],
  ["bb-final-b-2026-12-28-jackson-reed-mceachern", 71, 67],
  ["bb-final-b-2026-12-29-jackson-reed-christ-school", 63, 51],
  ["bb-final-b-2026-12-29-digital-pioneers-st-francis", 42, 83],
  ["bb-final-b-2026-12-29-kipp-college-prep-southern-wake", 72, 23],
  ["bb-final-b-2026-12-29-kipp-legacy-clayton", 58, 46],
  ["bb-final-b-2026-12-29-central-northwood", 48, 70],
  ["bb-final-b-2026-12-29-gwynn-park-arundel", 44, 53],
  ["bb-final-b-2026-12-29-oxon-hill-thomas-stone", 40, 62],
  ["bb-final-g-2026-12-29-flowers-imhotep", 33, 47],
  ["bb-final-g-2026-12-29-fairmont-heights-westlake", 20, 51],
  ["bb-final-b-2026-12-28-fairmont-heights-hereford", 45, 65],
  ["bb-final-b-2026-12-28-north-hagerstown-flowers", 69, 62],
  ["bb-final-b-2026-12-28-mckinley-tech-elizabeth", 47, 46],
  ["bb-final-b-2026-12-28-oakdale-dunbar", 50, 65],
  ["bb-final-b-2026-12-28-largo-hayfield", 63, 60],
  ["bb-final-g-2026-12-28-coolidge-whitman", 42, 33],
  ["bb-final-b-2026-12-28-northern-surrattsville", 58, 59],
  ["bb-final-b-2026-12-28-oxon-hill-la-plata", 59, 73],
  ["bb-301d4aa0-7afb-4304-914a-6ce722a47144", 42, 66],
  ["bb-final-b-2026-12-28-south-shore-friendship-tech", 46, 55],
  ["bb-final-b-2026-12-28-kipp-legacy-cresset", 66, 74],
  ["bb-final-b-2026-12-28-kipp-college-prep-harrells", 31, 61],
  ["bb-final-b-2026-12-28-digital-pioneers-pacifica", 67, 64],
  ["bb-final-g-2026-12-28-kipp-legacy-mckinley-tech", 42, 48],
  ["bb-final-b-2026-12-28-westlake-frederick-douglass", 39, 77],
  ["bb-final-g-2026-12-28-bowie-westlake", 36, 63],
  ["bb-final-g-2026-12-28-northern-crossland", 70, 18],
  ["bb-final-b-2026-12-27-mckinley-tech-lebanon", 63, 48],
  ["bb-final-b-2026-12-27-stony-brook-friendship-tech", 53, 59],
  ["bb-final-b-2026-12-26-eastside-digital-pioneers", 50, 82],
  ["bb-final-b-2026-12-26-queen-annes-fairmont-heights", 86, 71],
  ["bb-final-b-2026-12-26-flowers-milford-mill", 71, 38],
  ["bb-final-g-2026-12-23-suitland-gwynn-park", 55, 43],
  ["bb-final-g-2026-12-23-flowers-fairmont-heights", 65, 30],
  ["bb-final-b-2026-12-22-southern-thompson", 70, 26],
  ["bb-ceeb4dca-23b2-43ba-a93c-ce66e79446a0", 70, 34],
  ["bb-bd6c4a1d-45cc-4960-82a0-4b714c10bf8c", 30, 40],
  ["bb-6a158d94-b8ca-48cc-ae11-6630e68ea3d4", 69, 26],
  ["bb-1edf3470-d2b7-421a-ac55-6392ea882c8a", 43, 40],
  ["bb-final-g-2026-12-22-suitland-friendly", 62, 30],
  ["bb-final-g-2026-12-22-flowers-gwynn-park", 60, 34],
  ["bb-final-b-2026-12-22-bladensburg-mt-zion-blue", 59, 53],
  ["bb-final-b-2026-12-22-riverdale-baptist-eleanor-roosevelt", 72, 31],
  ["bb-final-b-2026-12-22-digital-pioneers-audenried", 66, 72],
  ["bb-wise-boys-2026-12-21", 60, 67],
  ["bb-final-b-2026-12-21-washington-leadership-shawnee", 43, 34],
  ["bb-final-b-2026-12-19-coolidge-frederick-douglass", 67, 31],
  ["bb-final-b-2026-12-19-jackson-reed-clinton-grace", 65, 78],
  ["bb-final-b-2026-12-19-bladensburg-north-point", 50, 63],
  ["bb-18752a84-a3b2-4cc7-ac4c-553cf208adaf", 64, 47],
  ["bb-confirmed-b-2026-12-19-john-r-thompson-jr-at-suitland", 49, 57],
  ["bb-d3fb71d2-430c-471a-9cc5-0a83c95933d7", 73, 61],
  ["bb-ad27a7a9-2c0a-40c8-9003-7577c78b91f2", 79, 29],
  ["bb-ef43227e-0a4e-4eed-b058-a18baf040543", 64, 61],
  ["bb-confirmed-g-2026-12-18-ballou-at-h-d-woodson", 39, 51],
  ["bb-final-b-2026-12-18-patriot-largo", 45, 75],
  ["bb-confirmed-b-2026-12-19-meade-at-flowers", 59, 76],
  ["bb-final-b-2026-12-19-mckinley-tech-huntingtown", 51, 12],
  ["bb-1a412d32-6bf5-4463-ac38-bde3059070e0", 91, 99],
  ["bb-9e6a196a-d62e-4a0a-b4e3-0e17dc44c93b", 41, 17],
  ["bb-final-b-2026-12-18-surrattsville-at-calvert", 65, 61],
  ["bb-confirmed-b-2026-12-17-bladensburg-at-suitland", 100, 46],
  ["bb-f6c29e21-535a-4ee7-84c5-1cc8a9d4425a", 47, 54],
  ["bb-final-b-2026-12-18-phelps-at-ron-brown", 30, 65],
  ["bb-a0ad783b-7177-4731-9d05-25b3a9ca0e48", 36, 27],
  ["bb-final-g-2026-12-18-bowie-oakland-mills", 75, 44],
  ["bb-final-g-2026-12-18-frederick-douglass-great-mills", 40, 37],
  ["bb-confirmed-b-2026-12-17-flowers-at-duval", 90, 56],
  ["bb-confirmed-b-2026-12-17-parkdale-at-high-point", 69, 43],
  ["bb-final-b-2026-12-17-cmit-south-potomac", 51, 50],
  ["bb-confirmed-g-2026-12-17-duval-at-flowers", 21, 61],
  ["bb-confirmed-g-2026-12-17-high-point-at-parkdale", 21, 54],
  ["bb-confirmed-g-2026-12-17-suitland-at-bladensburg", 52, 7],
  ["bb-final-g-2026-12-17-fairmont-heights-international-largo", 70, 0],
  ["bb-confirmed-g-2026-12-16-columbia-heights-educational-campus-at-anacostia", 8, 40],
  ["bb-6b3c9247-a0ce-4cfe-9f59-e03dbca65887", 33, 72],
  ["bb-4f4e1f6d-e4b5-469a-8bfc-028516e0678a", 8, 60],
  ["bb-04d4c58b-7c70-426d-af37-c455c2e43b3c", 62, 71],
  ["bb-final-b-2026-12-17-largo-oxon-hill", 82, 43],
  ["bb-final-b-2026-12-17-cmit-north-frederick-douglass", 40, 61],
  ["bb-final-b-2026-12-17-central-college-park-academy", 50, 52],
  ["bb-confirmed-g-2026-12-17-northwestern-at-eleanor-roosevelt", 36, 57],
  ["bb-90cfe404-71c2-4ff5-bf00-06644720952e", 43, 58],
  ["bb-final-g-2026-12-17-oxon-hill-largo", 46, 59],
  ["bb-final-g-2026-12-17-cmit-south-at-potomac", 61, 16],
  ["bb-final-g-2026-12-17-cmit-north-frederick-douglass", 17, 59],
  ["bb-b633e272-aefe-43e8-975a-d5c40bd094c3", 44, 35],
  ["bb-final-g-2026-12-17-friendly-surrattsville", 26, 4],
  ["bb-confirmed-b-2026-12-16-columbia-heights-educational-campus-at-anacostia", 75, 56],
  ["bb-32fbfc0c-a668-4723-8d9d-b4ce191b789a", 58, 55],
  ["bb-0c10e270-ba13-4de0-9b14-d4cbdeb01ac0", 85, 71],
  ["bb-a259d1a3-ac56-42ba-b396-c557da44cb99", 32, 54],
  ["bb-final-g-2026-12-16-phelps-sww", 3, 52],
  ["bb-final-g-2026-12-16-hd-woodson-at-mckinley-tech", 51, 43],
  ["bb-confirmed-g-2026-12-16-westlake-at-bowie", 64, 50],
  ["bb-final-g-2026-12-16-annapolis-at-largo", 55, 58],
  ["bb-confirmed-g-2026-12-15-parkdale-at-suitland", 41, 53],
  ["bb-f02ffb31-23a8-40da-b432-828ec9109d11", 66, 88],
  ["bb-d6366957-750e-4a0c-bd81-ba8cad1de27d", 11, 58],
  ["bb-3014f34d-94c3-4dbb-8b85-9c8fcb1ecb48", 7, 57],
  ["bb-35f31bc9-faf0-47fb-8642-0f1ff5fad96b", 63, 85],
  ["bb-confirmed-b-2026-12-15-bowie-at-bladensburg", 70, 66],
  ["bb-confirmed-b-2026-12-15-suitland-at-parkdale", 38, 59],
  ["bb-wise-boys-2026-12-15", 73, 82],
  ["bb-confirmed-g-2026-12-15-bladensburg-at-bowie", 11, 71],
  ["bb-final-b-2026-12-15-cmit-north-at-largo", 17, 72],
  ["bb-final-b-2026-12-15-central-at-gwynn-park", 48, 73],
  ["bb-final-b-2026-12-15-college-park-academy-at-oxon-hill", 27, 83],
  ["bb-confirmed-b-2026-12-14-phelps-at-john-r-thompson-jr", 72, 83],
  ["bb-6ef22ecb-5455-4a17-b92f-a7eb7fc43b08", 35, 38],
  ["gbb-roosevelt-2026-12-14", 20, 53],
  ["bb-5a5480af-1a2b-463d-8a03-b7e2db03ac92", 40, 89],
  ["bb-ba27b6f3-daa0-48eb-b7c5-1f6022a8e022", 64, 65],
  ["bb-1ba7f071-544c-4820-82de-056911722034", 34, 81],
  ["bb-7dbfd4b3-7500-4da1-8c47-483cd535e80d", 10, 70],
  ["bb-confirmed-g-2026-12-14-anacostia-at-cardozo", 13, 36],
  ["bb-31a22475-6c0f-4e66-8a75-c94e96171686", 58, 26],
  ["bb-640c113c-b129-42ff-90ef-eb34770484c6", 19, 67],
  ["bb-32ad65ad-e582-4722-b7b5-2803a8e7e9e2", 47, 62],
  ["bb-8dd6ddf1-685a-41e5-a3a0-d5a49d627724", 80, 48],
  ["bb-5585dfcc-3bf1-4338-a635-c813c241c4f9", 40, 56],
  ["bb-confirmed-b-2026-12-15-flowers-at-high-point", 118, 11],
  ["bb-confirmed-g-2026-12-15-high-point-at-flowers", 24, 72],
  ["bb-final-b-2026-12-15-potomac-fairmont-heights", 79, 67],
  ["bb-final-b-2026-12-15-frederick-douglass-friendly", 66, 61],
  ["bb-final-b-2026-12-15-surrattsville-cmit-south", 68, 37],
  ["bb-final-g-2026-12-15-oxon-hill-college-park-academy", 58, 3],
  ["bb-final-g-2026-12-15-potomac-fairmont-heights", 8, 48],
  ["bb-final-g-2026-12-15-frederick-douglass-friendly", 67, 27],
  ["bb-final-g-2026-12-15-surrattsville-cmit-south", 3, 51],
  ["bb-final-g-2026-12-15-cmit-north-largo", 40, 62],
  ["bb-final-b-2026-12-14-banneker-at-chec", 78, 47],
  ["bb-confirmed-g-2026-12-14-ballou-at-dunbar", 9, 53],
  ["bb-final-b-2026-12-14-ron-brown-at-hd-woodson", 66, 24],
  ["bb-final-b-2026-12-13-thompson-caravel-academy", 40, 76],
  ["bb-final-b-2026-12-12-ron-brown-at-springdale-prep-regional", 54, 63],
  ["bb-final-b-2026-12-12-coolidge-at-st-albans", 86, 72],
  ["bb-755a5efd-e31c-4d86-9893-719dec8091da", 57, 75],
  ["bb-final-b-2026-12-14-parkdale-towson", 41, 65],
  ["bb-final-b-2026-12-14-crossland-at-international-high-school-at-largo", 83, 14],
  ["bb-final-b-2026-12-14-washington-leadership-at-coppin-academy", 78, 39],
  ["bb-final-g-2026-12-14-duval-annapolis", 31, 67],
  ["bb-8d2765dd-af85-4bce-b709-13068de2a3d7", 44, 66],
  ["bb-final-g-2026-12-13-dunbar-high-school-for-construction", 45, 29],
  ["bb-final-g-2026-12-13-digital-pioneers-west-catholic", 54, 38],
  ["bb-final-g-2026-12-13-kipp-dc-legacy-nightingale-bamford", 38, 53],
  ["bb-final-g-2026-12-12-dunbar-kipp-nyc-college-prep", 55, 52],
  ["bb-final-g-2026-12-12-digital-pioneers-kecoughtan", 33, 49],
  ["bb-1e86fa24-d4ba-4952-91ea-ff610d5d09f3", 63, 94],
  ["bb-f12a5bac-6230-4f29-8053-b79f585243cf", 51, 29],
  ["bb-34e01256-2496-4d6d-b947-e82d2ff898bf", 52, 48],
  ["bb-21a7af00-035e-4dba-bd8a-f8c4e7eb67c4", 54, 36],
  ["bb-df256f31-ddeb-401a-b6c1-fa86c154caf8", 73, 47],
  ["bb-ee4f1a70-b7ed-404e-9d27-9bba6c843427", 33, 76],
  ["bb-eef742e3-43f6-464d-8224-cf651fb681d1", 34, 40],
  ["bb-final-g-2026-12-11-orlando-christian-prep-largo", 68, 39],
  ["bb-final-g-2026-12-11-independence-digital-pioneers", 35, 37],
  ["bb-final-g-2026-12-11-cardozo-bard", 36, 19],
  ["bb-d8b814bb-b8d4-4555-8288-ecfb7c8dbe65", 38, 60],
  ["bb-confirmed-b-2026-12-11-chesapeake-math-it-academy-south-at-duval", 55, 60],
  ["bb-confirmed-b-2026-12-11-eleanor-roosevelt-at-lackey", 45, 53],
  ["bb-final-b-2026-12-11-gwynn-park-potomac", 63, 25],
  ["bb-final-b-2026-12-11-central-chesapeake-science-point", 58, 57],
  ["bb-final-g-2026-12-11-duval-st-charles", 16, 60],
  ["bb-final-g-2026-12-11-kecoughtan-oxon-hill", 57, 51],
  ["bb-confirmed-b-2026-12-10-northwestern-at-high-point", 70, 63],
  ["bb-wise-boys-2026-12-10", 65, 38],
  ["bb-df3290c1-4b9c-4f19-b32a-fd7775dc9d90", 68, 63],
  ["bb-final-b-2026-12-10-largo-frederick-douglass", 70, 62],
  ["bb-final-b-2026-12-10-college-park-academy-surrattsville", 24, 71],
  ["bb-4c929182-f22a-4d58-81fe-125ced4b67d3", 51, 37],
  ["bb-final-g-2026-12-10-frederick-douglass-largo", 31, 42],
  ["bb-final-g-2026-12-10-potomac-gwynn-park", 18, 58],
  ["bb-f81c883c-2fe6-4131-bca5-f04d9dc22890", 6, 64],
  ["bb-confirmed-b-2026-12-09-banneker-at-ballou", 53, 64],
  ["bb-confirmed-b-2026-12-10-eleanor-roosevelt-at-bowie", 48, 68],
  ["bb-final-b-2026-12-10-flowers-suitland", 84, 43],
  ["bb-confirmed-g-2026-12-10-bowie-at-eleanor-roosevelt", 45, 48],
  ["bb-confirmed-g-2026-12-10-flowers-at-suitland", 61, 31],
  ["bb-confirmed-g-2026-12-10-high-point-at-northwestern", 30, 61],
  ["bb-wise-girls-2026-12-10", 17, 56],
  ["bb-final-b-2026-12-10-friendly-oxon-hill", 55, 64],
  ["bb-final-g-2026-12-10-friendly-oxon-hill", 30, 56],
  ["bb-final-g-2026-12-10-college-park-academy-surrattsville", 25, 4],
  ["bb-a1eaed63-d71e-4ca5-bb73-52c5cc35ee12", 22, 63],
  ["bb-final-g-2026-12-09-chec-at-mckinley-tech", 3, 71],
  ["bb-final-g-2026-12-08-chec-at-el-haynes", 9, 26],
  ["bb-6b83729d-5dda-4490-a397-da91194b05ce", 23, 32],
  ["bb-confirmed-b-2026-12-08-international-high-school-at-largo-at-high-point", 21, 68],
  ["bb-confirmed-g-2026-12-08-international-high-school-at-largo-at-high-point", 5, 55],
  ["bb-confirmed-b-2026-12-08-potomac-at-duval", 47, 74],
  ["bb-final-b-2026-12-08-college-park-academy-bladensburg", 21, 92],
  ["bb-final-g-2026-12-08-college-park-academy-bladensburg", 28, 5],
  ["bb-final-b-2026-12-08-largo-north-point", 64, 59],
  ["bb-2a14ab71-738a-4444-8958-04fee7551b0f", 33, 75],
  ["bb-a58b439b-e847-484f-b931-20efe3162029", 54, 84],
  ["bb-67e76675-53a9-4617-9352-53ed9e4aa7d2", 61, 72],
  ["bb-3f179913-3500-441b-b61e-65b13090fc20", 6, 68],
  ["bb-d540f53e-9989-490c-81b3-896175fca5d7", 55, 54],
  ["bb-9762d91a-873e-4784-ac67-bcfbe7f3065e", 59, 90],
  ["bb-confirmed-b-2026-12-08-bowie-at-fairmont-heights", 57, 54],
  ["bb-confirmed-b-2026-12-08-parkdale-at-southern", 41, 85],
  ["bb-confirmed-g-2026-12-08-duval-at-bowie", 38, 81],
  ["bb-final-b-2026-12-08-northwestern-at-chesapeake-science-point", 66, 41],
  ["bb-final-b-2026-12-08-frederick-douglass-suitland", 78, 34],
  ["bb-final-b-2026-12-08-lackey-at-oxon-hill", 64, 57],
  ["bb-final-b-2026-12-07-mcdonough-at-friendly", 98, 59],
  ["bb-confirmed-g-2026-12-07-international-high-school-at-largo-at-northwestern", 8, 70],
  ["bb-2e7171bb-d3d9-4321-9c7d-a5c972418ec3", 79, 39],
  ["bb-16cd3010-7e05-4bb7-b3bd-1a501c5d7dae", 76, 62],
  ["bb-b6d6d35c-d5b1-4a46-bfe8-4936cfd1af8c", 76, 87],
  ["bb-418557f7-ac2a-41b6-a190-c7aefa3ecb35", 5, 63],
  ["bb-7c6d5d1d-45d6-40c1-83ae-1fad88dd16aa", 41, 73],
  ["bb-75eab8a2-5701-413f-b984-ffed497aebbd", 64, 81],
  ["bb-d2751546-51a3-47d2-9927-81957c2d367f", 77, 34],
  ["bb-confirmed-g-2026-12-07-phelps-at-cardozo", 40, 21],
  ["bb-16ced326-85f9-4f30-b79a-2f04583093b3", 48, 65],
  ["bb-final-b-2026-12-07-chec-at-ron-brown", 36, 60],
  ["bb-77c2906d-2e0b-4885-81a8-f4a7ec771a3f", 39, 13],
];

test("nightly finals appear once with the existing score order and schedule provenance", () => {
  for (const [id, score1, score2] of expected) {
    const game = games.find((entry) => entry.id === id);
    assert.ok(game, id);
    const pair = [game.team1, game.team2].sort().join("|");
    assert.equal(games.filter((entry) => entry.date === game.date && entry.division === game.division &&
      [entry.team1, entry.team2].sort().join("|") === pair).length, 1, id);
    assert.deepEqual([game.score1, game.score2], [score1, score2], id);
    assert.match(game.sourceUrl, /^https:\/\//);
    assert.match(game.scheduleSourceUrl, /^https:\/\//);
    const pending = { ...game, score1: null, score2: null };
    assert.deepEqual([applyVerifiedBasketballFinal(pending).score1, applyVerifiedBasketballFinal(pending).score2],
      [score1, score2]);
    for (const unsafe of [{ ...pending, team1: "Wrong school" }, { ...pending, score2: 99 },
      { ...pending, status: "postponed" }]) assert.equal(applyVerifiedBasketballFinal(unsafe), unsafe);
  }
});

test("new and backfilled finals match the narrow website-only push exemption", () => {
  for (const [id] of expected) {
    const { sport, ...snapshotGame } = games.find((entry) => entry.id === id);
    assert.equal(classifyGameNotification(undefined, snapshotGame), "score");
    assert.equal(classifyGameNotification({ ...snapshotGame, score1: null, score2: null }, snapshotGame), "score");
    assert.ok(matchesSilentVerifiedBasketballFinal(snapshotGame));
    const correction = { ...snapshotGame, score1: snapshotGame.score1 + 1 };
    assert.equal(classifyGameNotification(snapshotGame, correction), "score");
    for (const changed of [correction, { ...snapshotGame, id: "other-game" },
      { ...snapshotGame, team2: "Wrong school" }, { ...snapshotGame, date: "2099-01-01" },
      { ...snapshotGame, division: "Girls JV" }, { ...snapshotGame, forfeit: true }]) assert.ok(!matchesSilentVerifiedBasketballFinal(changed));
  }
});

test("official forfeit uses the existing W/L display and suppresses only its exact alert", () => {
  const id = "bb-confirmed-g-2026-12-07-ballou-at-anacostia";
  const matches = games.filter(game => game.date === "2026-12-07" &&
    game.division === "Girls Varsity" && [game.team1, game.team2].sort().join("|") === "Anacostia|Ballou");
  assert.equal(matches.length, 1);
  const [final] = matches;
  assert.deepEqual([final.id, final.team1, final.team2, final.score1, final.score2, final.forfeit],
    [id, "Ballou", "Anacostia", "W", "L", true]);
  const pending = { ...final, score1: null, score2: null, forfeit: false };
  assert.equal(classifyGameNotification(pending, final), "score");
  assert.deepEqual(applyVerifiedBasketballFinal(pending), final);
  assert.ok(matchesSilentVerifiedBasketballFinal(final));
  for (const changed of [{ ...final, forfeit: false }, { ...final, score1: "L", score2: "W" },
    { ...final, score1: 2, score2: 0, forfeit: false }]) {
    assert.ok(!matchesSilentVerifiedBasketballFinal(changed));
  }
});

test("Dec. 9 official forfeits preserve both team orders and remain exact website-only updates", () => {
  const expected = [
    ["gbb-roosevelt-2026-12-09", "Eastern", "Theodore Roosevelt", "L", "W"],
    ["bb-f21a5a80-6654-4f98-a4f1-e7908f7e3aa0", "John R. Thompson Jr.", "H.D. Woodson", "W", "L"],
    ["bb-confirmed-g-2026-12-09-bard-at-anacostia", "Bard", "Anacostia", "W", "L"],
  ];
  for (const [id, team1, team2, score1, score2] of expected) {
    const matches = games.filter(game => game.date === "2026-12-09" && game.division === "Girls Varsity" &&
      [game.team1,game.team2].sort().join("|") === [team1,team2].sort().join("|"));
    assert.equal(matches.length, 1, id);
    const [game] = matches;
    assert.deepEqual([game.id,game.team1,game.team2,game.score1,game.score2,game.forfeit],
      [id,team1,team2,score1,score2,true]);
    assert.equal(classifyGameNotification({ ...game, score1: null, score2: null, forfeit: false }, game), "score");
    assert.ok(matchesSilentVerifiedBasketballFinal(game));
    assert.ok(!matchesSilentVerifiedBasketballFinal({ ...game, score1: score2, score2: score1 }));
    assert.ok(!matchesSilentVerifiedBasketballFinal({ ...game, forfeit: false }));
  }
});
