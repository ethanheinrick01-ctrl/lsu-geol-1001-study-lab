/* The figure panels used in the four Final Exam investigations, in class order within each pair. */
(function (L) {
  'use strict';
  function image(file, width, height, alt, cap) {
    return {kind:'img', src:'assets/figures/final-investigations/'+file+'.webp', width, height, alt, cap};
  }

  const pairs = {
    'groundwater-review': [
      image('groundwater-review', 1287, 691, 'Rain on a hillside, surface runoff to a lake, a dashed underground line and flow arrows above and below it.', 'Groundwater · Chapter 17, slide 13')
    ],
    groundwater: [
      image('stream-a', 880, 217, 'Stream cross section with arrows on both banks pointing toward the channel.', 'Cross section A · Exploring Geology, §17.5D'),
      image('stream-b', 880, 263, 'Stream cross section with arrows extending down and away from the channel.', 'Cross section B · Exploring Geology, §17.5D')
    ],
    'el-nino-la-nina': [
      image('pacific-a', 489, 268, 'A red equatorial band extends across the Pacific to the coast of South America.', 'Map A · November 24 class activity'),
      image('pacific-b', 501, 268, 'Red water is concentrated in the western Pacific. A pale band extends west from South America.', 'Map B · November 24 class activity')
    ],
    'petroleum-review': [
      image('petroleum-review', 970, 824, 'Block diagram with arched beds, oil-migration arrows on both flanks and a dark petroleum accumulation.', 'Petroleum migration · Chapter 18, slide 5')
    ],
    petroleum: [
      image('petroleum-fold', 201, 122, 'Cross section of rock layers arched into a fold. The figure labels five locations A through E.', 'Lettered fold · Chapter 18 Connect, question 4'),
      image('petroleum-salt', 202, 155, 'Numbered cross section of rock layers that bend upward on both sides of a salt dome.', 'Numbered salt dome · Chapter 18 Connect, question 5')
    ],
    'spheroidal-weathering': [
      image('spheroidal-upper', 561, 419, 'A rounded rock core is surrounded by curved outer layers that have begun to separate.', 'Upper photograph · November 17 class activity'),
      image('spheroidal-lower', 573, 585, 'Intersecting fractures divide an outcrop into blocks with broad flat faces and angular edges.', 'Lower photograph · November 17 class activity')
    ]
  };
  function get(key) {
    return Object.hasOwn(pairs,key) ? pairs[key] : null;
  }
  function html(key) {
    const pair = get(key);
    return pair ? '<div data-class-pair="'+L.util.esc(key)+'">'+L.itemUI.mediaHTML(pair)+'</div>' : '';
  }
  L.finalClassFigures = {get, html};
})(window.L);
