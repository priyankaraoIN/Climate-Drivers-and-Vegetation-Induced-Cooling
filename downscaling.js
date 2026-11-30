// ##### STUDY AREA AND PERIOD

var geometry = Bologna;

var startDate = '2021-06-01';
var endDate   = '2021-09-01';


// ##### CLOUD MASKING FUNCTIONS

function maskL8(image) {
  var qa = image.select('QA_PIXEL');

  var cloudBit  = 1 << 3;
  var shadowBit = 1 << 4;

  var mask = qa.bitwiseAnd(cloudBit).eq(0)
    .and(qa.bitwiseAnd(shadowBit).eq(0));

  return image.updateMask(mask);
}


function maskS2(image) {

  var scl = image.select('SCL');

  var mask = scl.neq(3)
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  return image
    .updateMask(mask)
    .divide(10000);
}


// ##### LANDSAT LST USING SWM MODULE

var LandsatLST = require(
  'users/sofiaermida/landsat_smw_lst:modules/Landsat_LST.js'
);

var landsatCollection = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(geometry)
  .filterDate(startDate, endDate)
  .map(maskL8);

var lstCollection = LandsatLST.collection(
  'L8',
  startDate,
  endDate,
  geometry,
  true
);


// ##### LANDSAT SUMMER COMPOSITES

var landsatMax = landsatCollection.max();

var LST = lstCollection
  .select('LST')
  .max()
  .subtract(273.15)
  .rename('LST');

var L8_NDVI = landsatMax
  .normalizedDifference(['SR_B5', 'SR_B4'])
  .rename('NDVI');

var L8_NDBI = landsatMax
  .normalizedDifference(['SR_B6', 'SR_B5'])
  .rename('NDBI');

var L8_NDWI = landsatMax
  .normalizedDifference(['SR_B3', 'SR_B5'])
  .rename('NDWI');


// ##### SENTINEL-2 SUMMER COMPOSITES

var sentinelCollection = ee.ImageCollection('COPERNICUS/S2_SR')
  .filterBounds(geometry)
  .filterDate(startDate, endDate)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .map(maskS2)
  .select(['B3', 'B4', 'B8', 'B11']);

var sentinelMax = sentinelCollection.max();

var S2_NDVI = sentinelMax
  .normalizedDifference(['B8', 'B4'])
  .rename('NDVI');

var S2_NDBI = sentinelMax
  .normalizedDifference(['B11', 'B8'])
  .rename('NDBI');

var S2_NDWI = sentinelMax
  .normalizedDifference(['B3', 'B8'])
  .rename('NDWI');


// ##### TRAINING DATA

var trainingImage = L8_NDVI
  .addBands(L8_NDBI)
  .addBands(L8_NDWI)
  .addBands(LST)
  .updateMask(LST.mask());

var trainingSamples = trainingImage.sample({
  region: geometry,
  scale: 30,
  numPixels: 20000,
  seed: 42
});


// ##### GRADIENT TREE BOOSTING MODEL

var gtbModel = ee.Classifier.smileGradientTreeBoost({
  numberOfTrees: 250,
  samplingRate: 0.7,
  maxNodes: 40
})
.setOutputMode('REGRESSION')
.train({
  features: trainingSamples,
  classProperty: 'LST',
  inputProperties: ['NDVI', 'NDBI', 'NDWI']
});


// ##### SENTINEL-2 BASED LST PREDICTION

var predictorStack = S2_NDVI
  .addBands(S2_NDBI)
  .addBands(S2_NDWI);

var S2_LST = predictorStack
  .classify(gtbModel)
  .rename('LST');


// ##### VALIDATION FUNCTION

function calculateMetrics(observed, predicted, scale) {

  var error = predicted.subtract(observed).rename('error');

  var rmse = ee.Number(
    error.pow(2)
      .reduceRegion({
        reducer: ee.Reducer.mean(),
        geometry: geometry,
        scale: scale,
        maxPixels: 1e13
      })
      .get('error')
  ).sqrt();

  var mae = error.abs()
    .reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: geometry,
      scale: scale,
      maxPixels: 1e13
    })
    .get('error');

  var bias = error.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: geometry,
    scale: scale,
    maxPixels: 1e13
  }).get('error');

  var sample = observed.rename('obs')
    .addBands(predicted.rename('pred'))
    .sample({
      region: geometry,
      scale: scale,
      numPixels: 10000,
      seed: 42
    });

  var correlation = sample.reduceColumns({
    reducer: ee.Reducer.pearsonsCorrelation(),
    selectors: ['obs', 'pred']
  });

  return {
    RMSE: rmse,
    MAE: mae,
    BIAS: bias,
    R: correlation.get('correlation')
  };
}


// ##### VALIDATION AT 30 M

var S2_LST_30m = S2_LST
  .resample('bilinear')
  .reproject({
    crs: LST.projection(),
    scale: 30
  });

var metrics30m = calculateMetrics(
  LST,
  S2_LST_30m,
  30
);

print('Validation at 30 m', metrics30m);


// ##### VALIDATION AT 10 M

var LST_10m = LST
  .resample('bilinear')
  .reproject({
    crs: S2_LST.projection(),
    scale: 10
  });

var metrics10m = calculateMetrics(
  LST_10m,
  S2_LST,
  10
);

print('Validation at 10 m', metrics10m);


// ##### VISUALISATION

Map.centerObject(geometry, 11);

Map.addLayer(
  S2_LST,
  {
    min: 20,
    max: 35,
    palette: ['blue', 'yellow', 'red']
  },
  'Downscaled LST (10 m)'
);


// ##### EXPORT

Export.image.toDrive({
  image: S2_LST,
  description: 'Bologna_S2_LST_10m_Summer_2021',
  folder: 'LSTPrediction_ComparingModels',
  region: geometry,
  scale: 10,
  maxPixels: 1e13
});