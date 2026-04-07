const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const buildings = [
  {
    id: 1,
    name: '图书馆',
    category: '教学',
    description: '学校中心图书馆，含阅览室与数字检索中心。',
    longitude: 116.39138,
    latitude: 39.9075,
    height: 30,
    manager: '教务处',
    phone: '010-88880001'
  },
  {
    id: 2,
    name: '信息工程楼',
    category: '教学',
    description: '信息学院教学与实验楼。',
    longitude: 116.3931,
    latitude: 39.90676,
    height: 40,
    manager: '信息学院',
    phone: '010-88880002'
  },
  {
    id: 3,
    name: '体育馆',
    category: '公共服务',
    description: '校内综合体育馆，可承办赛事与活动。',
    longitude: 116.38994,
    latitude: 39.90632,
    height: 25,
    manager: '体育部',
    phone: '010-88880003'
  },
  {
    id: 4,
    name: '学生中心',
    category: '公共服务',
    description: '一站式学生服务大厅与社团活动区。',
    longitude: 116.3922,
    latitude: 39.9082,
    height: 28,
    manager: '学工处',
    phone: '010-88880004'
  },
  {
    id: 5,
    name: '实验楼A',
    category: '科研',
    description: '科研实验与创新实践场所。',
    longitude: 116.3904,
    latitude: 39.9088,
    height: 35,
    manager: '科研处',
    phone: '010-88880005'
  }
];

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'server running' });
});

app.get('/api/buildings', (_req, res) => {
  res.json(buildings);
});

app.get('/api/buildings/search', (req, res) => {
  const keyword = String(req.query.name || '').trim().toLowerCase();

  if (!keyword) {
    return res.status(400).json({ message: 'name 参数不能为空' });
  }

  const matched = buildings.find((item) =>
    item.name.toLowerCase().includes(keyword)
  );

  if (!matched) {
    return res.status(404).json({ message: '未找到匹配建筑' });
  }

  return res.json(matched);
});

app.get('/api/buildings/:id', (req, res) => {
  const id = Number(req.params.id);
  const building = buildings.find((item) => item.id === id);

  if (!building) {
    return res.status(404).json({ message: '建筑不存在' });
  }

  return res.json(building);
});

app.listen(PORT, () => {
  console.log(`Campus GIS backend running on http://localhost:${PORT}`);
});
