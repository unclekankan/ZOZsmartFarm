const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();
const PORT = 8000;

// ========== 数据库连接 ==========
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Zt20060509',
  database: 'smartfarm'
});

connection.connect(err => {
  if (err) {
    console.error('❌ 数据库连接失败:', err.message);
  } else {
    console.log('✅ 数据库连接成功');
  }
});

app.use(cors());
app.use(express.json());

function parseDbGeoJSON(value) {
  if (value == null) return null;

  let raw = value;
  if (Buffer.isBuffer(raw)) {
    raw = raw.toString('utf8');
  }

  if (typeof raw === 'string') {
    const safe = raw.replace(/^\uFEFF/, '').trim();
    if (!safe) return null;
    raw = JSON.parse(safe);
  }

  if (!raw || typeof raw !== 'object') return null;
  if (!raw.type || !Object.prototype.hasOwnProperty.call(raw, 'coordinates')) return null;

  return {
    type: raw.type,
    coordinates: raw.coordinates
  };
}

// ========== 核心接口：返回标准 GeoJSON ==========
app.get('/api/feature', (req, res) => {
  const query = `
    SELECT
      id,
      type,
      base_name,
      base_id,
      plot_id,
      name,
      area_mu,
      crop,
      soil_humidity,
      temperature,
      radius_m,
      ST_AsGeoJSON(geom) AS geojson
    FROM fields
  `;

  connection.query(query, (err, results) => {
    if (err) {
      console.error('数据库查询失败:', err);
      return res.status(500).json({ error: '数据库查询失败' });
    }

    try {
      const features = results.map((row) => {
        const { geojson, ...props } = row;
        const geometry = parseDbGeoJSON(geojson);

        return {
          type: 'Feature',
          properties: props,
          geometry
        };
      });

      res.json({ type: 'FeatureCollection', features });
    } catch (parseErr) {
      console.error('GeoJSON 解析失败:', parseErr);
      res.status(500).json({ error: '数据格式转换错误' });
    }
  });
});

// ========== 边界接口 ==========
app.get('/api/borders', (req, res) => {
  const query = `
    SELECT
      id,
      adcode,
      name,
      level,
      site,
      ST_AsGeoJSON(center) AS center_geojson,
      ST_AsGeoJSON(geom) AS geojson
    FROM district_boundaries
  `;

  connection.query(query, (err, results) => {
    if (err) {
      console.error('边界查询失败:', err);
      return res.status(500).json({ error: '边界查询失败' });
    }

    try {
      const features = results.map((row) => {
        const { geojson, center_geojson, ...props } = row;
        const geometry = parseDbGeoJSON(geojson);
        const centerGeometry = parseDbGeoJSON(center_geojson);

        if (centerGeometry && centerGeometry.type === 'Point') {
          props.center = centerGeometry.coordinates;
        }

        return {
          type: 'Feature',
          properties: props,
          geometry
        };
      });

      res.json({ type: 'FeatureCollection', features });
    } catch (parseErr) {
      console.error('边界 GeoJSON 解析失败:', parseErr);
      res.status(500).json({ error: '边界数据格式转换错误' });
    }
  });
});
// 关键词搜索接口（支持多字段模糊匹配，返回标准 GeoJSON）
app.get('/api/query/:content', (req, res) => {
  const { content } = req.params;
  const keyword = `%${content}%`;

  // 在以下字段中搜索：基地名称、地块名称、作物类型
  const query = `
    SELECT
      id, type, base_name, base_id, plot_id, name,
      area_mu, crop, soil_humidity, temperature, radius_m,
      ST_AsGeoJSON(geom) AS geojson
    FROM fields
    WHERE
      base_name LIKE ? OR
      name LIKE ? OR
      crop LIKE ?
  `;

  const params = [keyword, keyword, keyword];

  connection.query(query, params, (err, results) => {
    if (err) {
      console.error('关键词查询失败:', err);
      return res.status(500).json({ error: '查询失败' });
    }

    try {
      const features = results.map(row => {
        // 解析 GeoJSON 字符串为对象
        let geomObj = row.geojson;
        if (typeof geomObj === 'string') {
          geomObj = JSON.parse(geomObj);
        }

        // 坐标调换：[lat, lng] → [lng, lat]（因数据库存储为 lat lng）
        const convertCoords = (coords) => {
          if (!coords || coords.length === 0) return [];
          if (typeof coords[0] === 'number') {
            return [coords[1], coords[0]];
          }
          return coords.map(convertCoords);
        };
        const correctedCoords = geomObj ? convertCoords(geomObj.coordinates) : [];

        // 剔除 geojson 字段，保留业务属性
        const { geojson, ...props } = row;

        return {
          type: 'Feature',
          properties: props,
          geometry: {
            type: geomObj ? geomObj.type : 'Point',
            coordinates: correctedCoords
          }
        };
      });

      res.json({
        type: 'FeatureCollection',
        features
      });
    } catch (parseErr) {
      console.error('GeoJSON 转换失败:', parseErr);
      res.status(500).json({ error: '数据格式转换错误' });
    }
  });
});

// ========== 启动服务 ==========
app.listen(PORT, () => {
  console.log(`🚀 服务运行中 → http://localhost:${PORT}`);
});

// 防止未捕获的异步异常导致进程退出
process.on('unhandledRejection', (reason) => {
  console.error('未处理的 Promise 拒绝:', reason);
});