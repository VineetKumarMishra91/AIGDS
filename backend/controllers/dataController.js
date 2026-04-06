const GridData = require('../models/GridData');

const storeData = async (req, res) => {
  try {
    const { voltage, load } = req.body;

    if (voltage === undefined || load === undefined) {
      return res.status(400).json({ message: 'Please provide voltage and load' });
    }

    // 1. Fault Detection Logic
    let status = 'Normal';
    if (voltage < 200) {
      status = 'Warning'; // Low Voltage Warning
    } else if (voltage > 240) {
      status = 'Warning'; // High Voltage Warning
    } 
    
    // Load > 75% is warning, > 85% is critical/overload
    if (load > 75) {
      status = 'Warning';
    }
    if (load > 85) {
      status = 'Critical'; // Overload Detected overrides Warning
    }

    // 2. Micro-Blackout Prediction Logic
    let prediction = 'None';
    
    // Fetch last 5 data points
    const recentData = await GridData.find().sort({ timestamp: -1 }).limit(5);

    if (recentData.length >= 4) { // We can check trend with current + 4 old = 5 points
      const allPoints = [{ voltage, load }, ...recentData];
      let loadIncreasing = true;
      let voltageDecreasing = true;
      let criticalCount = 0;

      for (let i = 0; i < allPoints.length - 1; i++) {
        const newer = allPoints[i];
        const older = allPoints[i+1];

        // Relaxed from strict equality to allow flat line tests
        if (newer.load < older.load) {
          loadIncreasing = false;
        }
        if (newer.voltage > older.voltage) {
          voltageDecreasing = false;
        }
      }

      allPoints.forEach((p) => {
        if (p.load > 85 || p.voltage < 200) criticalCount++;
      });

      // Rule 1: Trend is worsening and we are in danger territory
      const trendDanger = loadIncreasing && voltageDecreasing && load >= 75 && voltage <= 220;
      
      // Rule 2: Sustained bounds testing
      const sustainedCritical = criticalCount >= 2;

      if (trendDanger || sustainedCritical) {
        prediction = 'Micro-Blackout Warning';
      }
    }

    const newData = await GridData.create({
      voltage,
      load,
      status,
      prediction
    });

    res.status(201).json(newData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRecentData = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    // Get newest N items, but return them sorted ascending by time for charts
    const data = await GridData.find().sort({ timestamp: -1 }).limit(limit);
    res.json(data.reverse());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLogs = async (req, res) => {
  try {
    // Return conditions that are NOT normal, or instances of blackout prediction
    const logs = await GridData.find({
      $or: [
        { status: { $in: ['Warning', 'Critical'] } },
        { prediction: 'Micro-Blackout Warning' }
      ]
    }).sort({ timestamp: -1 }).limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  storeData,
  getRecentData,
  getLogs
};
