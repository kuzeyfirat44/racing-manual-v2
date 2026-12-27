// Find your series. Each answer: [label, points per championship, reason shown when it gave 2 or more points]
export default [
  ['How long do you want to watch?', [
    ['About an hour', { dtm: 3, gt3: 1 }, 'its races are short, about an hour'],
    ['Around two hours', { f1: 3, indycar: 3, 'super-gt': 2 }, 'most races take around two hours'],
    ['Three or four hours', { nascar: 3, gt1: 2, gt3: 1 }, 'a race fills a whole afternoon'],
    ['All day and all night', { wec: 3, imsa: 3, gt3: 2 }, 'it has a 24-hour race'],
  ]],
  ['Which cars do you like the look of?', [
    ['Open wheels and one seat', { f1: 3, indycar: 3 }, 'the cars are open-wheel single-seaters'],
    ['Something like a supercar on the road', { gt3: 3, dtm: 3, gt1: 3, 'super-gt': 2 }, 'the cars look like ones you could buy'],
    ['Low, wide and futuristic', { wec: 3, imsa: 3 }, 'the fastest class is low, wide and built only to race'],
    ['Big, heavy and loud', { nascar: 4 }, 'the cars are big, heavy V8s'],
  ]],
  ['What sounds most exciting?', [
    ['Cars bumping side by side', { nascar: 3, dtm: 2, gt3: 1 }, 'close contact is a normal part of it'],
    ['Clever strategy and new technology', { f1: 3, wec: 2 }, 'strategy and technology decide a lot'],
    ['Enormous top speed', { indycar: 3, f1: 2 }, 'the cars can pass 350 km/h'],
    ['Many races happening at once', { imsa: 3, 'super-gt': 3, wec: 2 }, 'faster and slower classes share the track'],
  ]],
  ['Where should it race?', [
    ['All around the world', { f1: 3, wec: 3, gt3: 2 }, 'it races around the world'],
    ['Mostly in America', { imsa: 3, indycar: 3, nascar: 3 }, 'it is based in America'],
    ['Mostly in Japan', { 'super-gt': 5 }, 'it is Japan\'s biggest series'],
    ['Mostly in Germany', { dtm: 5, gt3: 1 }, 'it is Germany\'s home series'],
    ['I don\'t mind', {}, ''],
  ]],
  ['Who would you like to see win?', [
    ['A famous driver', { f1: 3, nascar: 1 }, 'its drivers are the best known in the sport'],
    ['Anyone, as long as it\'s close', { indycar: 3, gt3: 3, nascar: 2, dtm: 2, 'super-gt': 2 }, 'the rules keep the cars close together'],
    ['A big car company', { wec: 3, 'super-gt': 3, imsa: 2 }, 'big car companies race to beat each other'],
  ]],
  ['New races or old ones?', [
    ['Races I can watch live', { gt1: -20 }, ''],
    ['Classics I can look up', { gt1: 9 }, 'its races are from the 1990s, ready to look up'],
    ['Both', {}, ''],
  ]],
];
