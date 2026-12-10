/**
 * Demonstration photography from Unsplash (images.unsplash.com).
 * Every URL was checked to load and reviewed for fit with the East African coast.
 * Replace with MADZO's own photography before launch — the admin dashboard
 * lets you edit each listing's image URLs.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

export const img = {
  // Coast, beaches and aerials
  aerialPalmBeach: u('1542641734-3b824eaabad0'),
  aerialGreenShore: u('1634646350436-e1448c1d4f63'),
  aerialReef: u('1634646350448-8424a944b859'),
  aerialTurquoise: u('1634646350433-fe03ad698448'),
  aerialPalmsUmbrellas: u('1755517767062-009808cf5c8d'),
  aerialBeachOcean: u('1733128174420-78f4514aded1'),
  coastalPath: u('1692935045168-c80632f56b06'),
  coralRocks: u('1690305530718-9a89aa186560'),
  palmSeashore: u('1506953823976-52e1fdc0149a'),
  sunsetFence: u('1691161510065-298039a5b51b'),
  beachThatchedHuts: u('1706012955757-6c2048c32668'),
  clearWaterBeach: u('1667935837291-1dc178866251'),
  whiteBeachTrees: u('1651860282131-e3257674ccd1'),
  beachPalmsChairs: u('1633345778967-3760204a4c57'),
  islandBlueSea: u('1605368361773-6ff6cc8e2b66'),
  coastalBush: u('1723541944642-ac71a3e3a7f7'),
  boatsTurquoise: u('1621583628955-42fbc37bf424'),
  pierTurquoise: u('1575999502951-4ab25b5ca889'),
  hammockPalms: u('1646668072507-b2215b873c70'),
  beachPalmsLoungers: u('1665449417444-fe7fec4b7425'),
  palmsBeach: u('1680346087980-1dbc57f7ba56'),
  palmsSky: u('1564490292125-2e3c78a0ef44'),
  lowCoastline: u('1790008230759-754e4776866a'),
  wavesShore: u('1733128262716-7225c4b9b3d2'),
  calmShore: u('1613455387592-cef6059ca088'),
  sandyBeach: u('1688496737408-52f872f08df3'),
  goldenSand: u('1619550482668-b5a527f82fd9'),
  // Dhows and boats
  dhow: u('1619550481986-5751a79d0d1b'),
  dhowSunset: u('1602174423520-daa2d87175a0'),
  boatsOnSand: u('1788961490478-00c08f0175be'),
  creekPier: u('1757585756019-72284f0c8af4'),
  lamuSeafront: u('1711802536772-0ef59886bc1b'),
  // Thatch, villas and pools
  thatchedPath: u('1673262791211-55f7a4e13118'),
  makutiView: u('1669335358428-4e9cf47859df'),
  makutiPavilionPool: u('1758117638619-42ab7021183b'),
  makutiLounge: u('1635690280190-0eec6bc587fd'),
  makutiPoolDeck: u('1566073771259-6a8506099945'),
  swahiliVillasPool: u('1629553032544-3c1477c0eac9'),
  swahiliHousePool: u('1688496761159-e9df8bf438a8'),
  villaLapPool: u('1596178067639-5c6e68aea6dc'),
  archesPoolGarden: u('1708119063168-4785d1359824'),
  poolPalmGarden: u('1708119011395-eadb221b3e15'),
  palmsPoolBeach: u('1579005318686-5a86bbb3bf03'),
  coastalResidencePool: u('1758117638416-b083ab7d7228'),
  poolDeckOcean: u('1582719508461-905c673771fd'),
  doorwayOcean: u('1752836720470-5647462f707b'),
  carvedDoorLantern: u('1788959185378-e80e74dd71ff'),
  carvedDoor: u('1615748070839-b4db3488098f'),
  apartmentBlock: u('1748534262365-2825158389a2'),
  // Interiors
  bedroomBright: u('1658218729615-167c32d70537'),
  bedroomClassic: u('1505693416388-ac5ce068fe85'),
  bedroomModern: u('1540518614846-7eded433c457'),
  bedroomSoft: u('1616594039964-ae9021a400a0'),
  livingOpen: u('1600607687939-ce8a6c25118c'),
  livingPlants: u('1600210492486-724fe5c67fb0'),
  livingCosy: u('1502672260266-1c1ef2d93688'),
  apartmentInterior: u('1522708323590-d24dbb6b0267'),
  bathroom: u('1584622650111-993a426fbf0a'),
} as const;
