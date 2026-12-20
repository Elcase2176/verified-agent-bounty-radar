export const scenarios=[
  {spec:{period:300,checks:[0],deadline:180,handling:15},card:'cycle-seam',query:'"cycle seam"'},
  {spec:{period:300,checks:[0,150],deadline:180,handling:15,lost:1},card:'dropped-poll',query:'"dropped poll"'},
  {spec:{period:300,checks:[0,75,150,225],deadline:180,handling:15,lost:1},card:'covered-cycle',query:'"covered cycle"'},
  {spec:{period:60,checks:[0,55],deadline:40,handling:8},card:'late-arrival',query:'"late arrival"'},
  {spec:{period:60,checks:[0],deadline:15,handling:15},card:'no-capacity',query:'"no capacity"'}
];
