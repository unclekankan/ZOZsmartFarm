const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const mysql = require('mysql2');
const app = express();
const PORT = 8000;

const THRESHOLDS = {
  soil_low: 30,      // 土壤湿度低于30%
  soil_high: 80,     // 高于80%
  temp_high: 35      // 温度高于35℃
};
// ========== 数据库连接 ==========
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'fz19652005',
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
const promiseConnection = connection.promise();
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
//alert
async function hasRecentAlert(fieldId, alertType, minutes = 5) {
  const sql = `
    SELECT id FROM alerts 
    WHERE field_id = ? AND alert_type = ? AND occurred_at > NOW() - INTERVAL ? MINUTE
    LIMIT 1
  `;
  const [rows] = await promiseConnection.query(sql, [fieldId, alertType, minutes]);
  return rows.length > 0;
}
//生成警报
async function checkAndInsertAlert(fieldId, type, value, threshold) {
  // 1. 去重检查
  const recent = await hasRecentAlert(fieldId, type);
  if (recent) {
    console.log(`地块 ${fieldId} 的 ${type} 报警在最近5分钟内已存在，跳过`);
    return;
  }

  // 2. 插入报警记录
  const insertSql = `
    INSERT INTO alerts (field_id, alert_type, alert_value, threshold_value)
    VALUES (?, ?, ?, ?)
  `;
  await promiseConnection.query(insertSql, [fieldId, type, String(value), String(threshold)]);
  console.log(`地块 ${fieldId} 触发 ${type} 报警，值=${value}，阈值=${threshold}`);
}
//定时任务：每分钟检查一次所有地块的传感器数据，生成报警
cron.schedule('* * * * *', async () => {
  console.log('开始生成模拟传感器数据...');

  // 1. 获取所有地块（type='plot'）
  const [plots] = await promiseConnection.query('SELECT id, soil_humidity, temperature FROM fields WHERE type = "plot"');

  // 2. 对每个地块生成新数据（示例：随机波动）
  for (const plot of plots) {
    const newHumidity = Math.random() * 100;     // 0-100 随机
    const newTemp = 20 + Math.random() * 20;     // 20-40 随机

    // 更新 fields 表
    await promiseConnection.query(
      'UPDATE fields SET soil_humidity = ?, temperature = ? WHERE id = ?',
      [newHumidity, newTemp, plot.id]
    );

    // 3. 检查报警
    // 土壤湿度过低
    if (newHumidity < THRESHOLDS.soil_low) {
      await checkAndInsertAlert(plot.id, 'soil_low', newHumidity, THRESHOLDS.soil_low);
    }
    // 土壤湿度过高
    else if (newHumidity > THRESHOLDS.soil_high) {
      await checkAndInsertAlert(plot.id, 'soil_high', newHumidity, THRESHOLDS.soil_high);
    }

    // 温度异常
    if (newTemp > THRESHOLDS.temp_high) {
      await checkAndInsertAlert(plot.id, 'temp_abnormal', newTemp, THRESHOLDS.temp_high);
    }
  }

  console.log('模拟数据生成及报警检查完成');
  // 4. 更新报警统计表（按月统计）
  console.log('开始同步报警月度统计...');
  await promiseConnection.execute(`
    INSERT INTO alert_statistics (stat_month, base_name, alert_type, total_count)
    SELECT 
        DATE_FORMAT(occurred_at, '%Y-%m-01') AS stat_month,
        f.base_name,
        a.alert_type,
        COUNT(*) AS total_count
    FROM alerts a
    JOIN fields f ON a.field_id = f.id
    WHERE f.base_name IS NOT NULL
      AND occurred_at >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')
      AND occurred_at < DATE_FORMAT(CURDATE(), '%Y-%m-01')
    GROUP BY stat_month, f.base_name, a.alert_type
    ON DUPLICATE KEY UPDATE total_count = VALUES(total_count)
  `);
  console.log('报警月度统计同步完成');
});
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
//alert接口
app.get('/api/alerts', (req, res) => {
  const query = `
    SELECT
      id,
      field_id,
      alert_type,
      alert_value,
      threshold_value,
      occurred_at
      FROM alerts
  `;

  connection.query(query, (err, results) => {
    if (err) {
      console.error('报警查询失败:', err);
      return res.status(500).json({ error: '报警查询失败' });
    }

    res.json(results);
  });
});
// 获取地块名称接口
app.get('/api/field-name/:fieldId', (req, res) => {
  const { fieldId } = req.params;
  const query = 'SELECT name , base_name FROM fields WHERE id = ?';

  connection.query(query, [fieldId], (err, results) => {
    if (err) {
      console.error('地块名称查询失败:', err);
      return res.status(500).json({ error: '地块名称查询失败' });
    }
    res.json(results);
  });
});
// 报警统计接口：按基地统计指定月份的报警数量
app.get('/api/stats/alerts/by-base', async (req, res) => {
  try {
    let { month } = req.query;
    let sql, params;
    if (month) {
      // 统计指定月份
      sql = `
        SELECT base_name, SUM(total_count) as count
        FROM alert_statistics
        WHERE stat_month = ?
        GROUP BY base_name
        ORDER BY base_name
      `;
      params = [month + '-01']; // 假设传入2026-01，转为2026-01-01
    } else {
      // 不传month时，统计最新一个月的数据（取最大stat_month）
      sql = `
        SELECT base_name, total_count as count
        FROM alert_statistics
        WHERE stat_month = (SELECT MAX(stat_month) FROM alert_statistics)
        ORDER BY base_name
      `;
      params = [];
    }
    const [rows] = await promiseConnection.execute(sql, params);
    const baseList = rows.map(r => r.base_name);
    const data = rows.map(r => r.count);
    res.json({ baseList, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '服务器错误' });
  }
});
// 报警统计接口：按报警类型统计指定月份的报警数量
app.get('/api/stats/alerts/by-type', async (req, res) => {
  try {
    let { month } = req.query;
    let sql, params;
    if (month) {
      sql = `
        SELECT alert_type, SUM(total_count) as count
        FROM alert_statistics
        WHERE stat_month = ?
        GROUP BY alert_type
      `;
      params = [month + '-01'];
    } else {
      sql = `
        SELECT alert_type, SUM(total_count) as count
        FROM alert_statistics
        WHERE stat_month = (SELECT MAX(stat_month) FROM alert_statistics)
        GROUP BY alert_type
      `;
      params = [];
    }
    const [rows] = await promiseConnection.execute(sql, params);
    // 将alert_type映射为中文名称
    const typeMap = {
      'soil_low': '土壤湿度过低',
      'soil_high': '土壤湿度过高',
      'temp_abnormal': '温度异常',
      'device_fault': '设备故障',
      'network_error': '网络异常'
    };
    const typeList = rows.map(r => typeMap[r.alert_type] || r.alert_type);
    const data = rows.map(r => r.count);
    res.json({ typeList, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '服务器错误' });
  }
});
// 其他接口（如报警详情、地块详情等）可以按需添加
app.get('/api/stats/alerts/trend', async (req, res) => {
  try {
    let months = parseInt(req.query.months) || 6;
    // 查询最近 N 个月（按stat_month分组，汇总所有基地）
    const sql = `
      SELECT 
        DATE_FORMAT(stat_month, '%Y-%m') as month_label,
        SUM(total_count) as count
      FROM alert_statistics
      WHERE stat_month >= DATE_SUB(LAST_DAY(CURDATE()) + INTERVAL 1 DAY, INTERVAL ? MONTH)
      GROUP BY stat_month
      ORDER BY stat_month
    `;
    const [rows] = await promiseConnection.execute(sql, [months]);
    const monthList = rows.map(r => {
      const [year, month] = r.month_label.split('-');
      return `${parseInt(month)}月`;
    });
    const data = rows.map(r => r.count);
    res.json({ monthList, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '服务器错误' });
  }
});
// ========== 启动服务 ==========
app.listen(PORT, () => {
  console.log(`🚀 服务运行中 → http://localhost:${PORT}`);
});

// 防止未捕获的异步异常导致进程退出
process.on('unhandledRejection', (reason) => {
  console.error('未处理的 Promise 拒绝:', reason);
});