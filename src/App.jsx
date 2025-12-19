import React, { useMemo, useState } from 'react';
import heartData from './data/heart_disease.json';
import HeartDetective from './components/HeartDetective';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Pie, Line, Scatter } from 'react-chartjs-2';
import { Activity, Heart, Users, Droplets, Zap, ChevronRight, Brain } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const App = () => {
  const [filterSex, setFilterSex] = React.useState('All');
  const [filterPresence, setFilterPresence] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isGameOpen, setIsGameOpen] = useState(false);

  const filteredData = useMemo(() => {
    return heartData.filter(d => {
      const sexMatch = filterSex === 'All' || (filterSex === 'Male' ? d.Sex === 1 : d.Sex === 0);
      const presenceMatch = filterPresence === 'All' || d['Heart Disease'] === filterPresence;
      const searchMatch = searchQuery === '' ||
        d.Age.toString().includes(searchQuery) ||
        d.Cholesterol.toString().includes(searchQuery);
      return sexMatch && presenceMatch && searchMatch;
    });
  }, [filterSex, filterPresence, searchQuery]);

  const stats = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) return { total: 0, presence: 0, avgAge: 0, avgChol: 0 };
    const presence = filteredData.filter(d => d['Heart Disease'] === 'Presence').length;
    const avgAge = Math.round(filteredData.reduce((acc, d) => acc + d.Age, 0) / total);
    const avgChol = Math.round(filteredData.reduce((acc, d) => acc + d.Cholesterol, 0) / total);
    return { total, presence, avgAge, avgChol };
  }, [filteredData]);

  const diseaseBySex = useMemo(() => {
    const data = {
      Male: { presence: 0, total: 0 },
      Female: { presence: 0, total: 0 }
    };
    heartData.forEach(d => {
      const sex = d.Sex === 1 ? 'Male' : 'Female';
      data[sex].total++;
      if (d['Heart Disease'] === 'Presence') data[sex].presence++;
    });
    return {
      labels: ['Male', 'Female'],
      datasets: [
        {
          label: 'Heart Disease Presence (%)',
          data: [
            data.Male.total ? Math.round((data.Male.presence / data.Male.total) * 100) : 0,
            data.Female.total ? Math.round((data.Female.presence / data.Female.total) * 100) : 0
          ],
          backgroundColor: ['rgba(99, 102, 241, 0.6)', 'rgba(168, 85, 247, 0.6)'],
          borderColor: ['#6366f1', '#a855f7'],
          borderWidth: 1,
        }
      ]
    };
  }, []);

  const radarData = useMemo(() => {
    const presenceData = heartData.filter(d => d['Heart Disease'] === 'Presence');
    const absenceData = heartData.filter(d => d['Heart Disease'] === 'Absence');

    const getAvg = (arr, key) => arr.reduce((acc, d) => acc + d[key], 0) / arr.length;

    const metrics = ['ST depression', 'Number of vessels fluro', 'EKG results', 'Thallium', 'Slope of ST'];

    return {
      labels: metrics,
      datasets: [
        {
          label: 'Presence',
          data: metrics.map(m => getAvg(presenceData, m)),
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          borderColor: '#ef4444',
          borderWidth: 2,
        },
        {
          label: 'Absence',
          data: metrics.map(m => getAvg(absenceData, m)),
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderColor: '#10b981',
          borderWidth: 2,
        }
      ]
    };
  }, []);

  const ageData = useMemo(() => {
    const bins = ['30-40', '40-50', '50-60', '60-70', '70+'];
    const counts = [0, 0, 0, 0, 0];
    heartData.forEach(d => {
      if (d.Age < 40) counts[0]++;
      else if (d.Age < 50) counts[1]++;
      else if (d.Age < 60) counts[2]++;
      else if (d.Age < 70) counts[3]++;
      else counts[4]++;
    });
    return {
      labels: bins,
      datasets: [{
        label: 'Patients',
        data: counts,
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
        borderColor: '#6366f1',
        borderWidth: 2,
        fill: true,
        tension: 0.4
      }]
    };
  }, []);

  const cholData = useMemo(() => {
    return {
      datasets: [{
        label: 'Age vs Cholesterol',
        data: heartData.map(d => ({ x: d.Age, y: d.Cholesterol })),
        backgroundColor: heartData.map(d =>
          d['Heart Disease'] === 'Presence' ? 'rgba(239, 68, 68, 0.6)' : 'rgba(16, 185, 129, 0.6)'
        ),
      }]
    };
  }, []);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#141418',
        titleColor: '#94a3b8',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: false
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
    }
  };

  return (
    <div className="app-container">
      <header className="animate-fade-in">
        <div>
          <h1 className="logo">VITALSCENE</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Heart Disease Intelligence Dashboard</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search Age/Chol..."
            className="filter-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="filter-input"
            value={filterSex}
            onChange={(e) => setFilterSex(e.target.value)}
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <select
            className="filter-input"
            value={filterPresence}
            onChange={(e) => setFilterPresence(e.target.value)}
          >
            <option value="All">All Results</option>
            <option value="Presence">Presence</option>
            <option value="Absence">Absence</option>
          </select>
          <button className="game-launch-btn" onClick={() => setIsGameOpen(true)}>
            <Brain size={16} /> Play Game
          </button>
          <div className="badge">Update: Dec 2025</div>
        </div>
      </header>

      {isGameOpen && <HeartDetective onClose={() => setIsGameOpen(false)} />}

      <div className="dashboard-grid">
        {/* Stats Cards */}
        <div className="card col-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="card-title"><Users size={16} /> Total Patients</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="card col-3 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="card-title"><Activity size={16} /> Disease Presence</div>
          <div className="stat-value" style={{ color: 'var(--status-presence)', background: 'none', webkitTextFillColor: 'unset' }}>
            {stats.presence}
          </div>
        </div>
        <div className="card col-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="card-title"><Heart size={16} /> Avg. Patient Age</div>
          <div className="stat-value">{stats.avgAge}</div>
        </div>
        <div className="card col-3 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="card-title"><Droplets size={16} /> Avg. Cholesterol</div>
          <div className="stat-value">{stats.avgChol}</div>
        </div>

        {/* Charts Section */}
        <div className="card col-8 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="card-title"><Activity size={16} /> Patient Age Distribution</div>
          <div style={{ height: '300px' }}>
            <Line data={ageData} options={{ ...chartOptions, maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card col-4 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <div className="card-title"><Activity size={16} /> Key Medical Indicators</div>
          <div style={{ height: '300px' }}>
            <Bar
              data={{
                labels: ['Presence', 'Absence'],
                datasets: [
                  {
                    label: 'Avg Max HR',
                    data: [
                      Math.round(heartData.filter(d => d['Heart Disease'] === 'Presence').reduce((a, b) => a + b['Max HR'], 0) / heartData.filter(d => d['Heart Disease'] === 'Presence').length),
                      Math.round(heartData.filter(d => d['Heart Disease'] === 'Absence').reduce((a, b) => a + b['Max HR'], 0) / heartData.filter(d => d['Heart Disease'] === 'Absence').length)
                    ],
                    backgroundColor: 'rgba(168, 85, 247, 0.5)',
                  }
                ]
              }}
              options={{ ...chartOptions, maintainAspectRatio: false }}
            />
          </div>
        </div>

        <div className="card col-4 animate-fade-in" style={{ animationDelay: '0.9s' }}>
          <div className="card-title"><Heart size={16} /> Medical Complexity Profile</div>
          <div style={{ height: '300px' }}>
            {/* Added a simple bar for gender comparison here and moved radar to col-8 */}
            <Bar data={diseaseBySex} options={{ ...chartOptions, maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card col-8 animate-fade-in" style={{ animationDelay: '1.0s' }}>
          <div className="card-title"><Activity size={16} /> Indicators by Diagnosis (Avg)</div>
          <div style={{ height: '300px' }}>
            {/* Using a radar chart but importing it first */}
            <Bar
              data={radarData}
              options={{
                ...chartOptions,
                maintainAspectRatio: false,
                plugins: { ...chartOptions.plugins, legend: { display: true, labels: { color: '#94a3b8' } } }
              }}
            />
          </div>
        </div>

        <div className="card col-6 animate-fade-in" style={{ animationDelay: '0.7s' }}>
          <div className="card-title"><Zap size={16} /> Age vs Cholesterol Scatter</div>
          <div style={{ height: '300px' }}>
            <Scatter data={cholData} options={{ ...chartOptions, maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card col-6 animate-fade-in" style={{ animationDelay: '0.8s' }}>
          <div className="card-title"><Heart size={16} /> Raw Patient Records ({filteredData.length})</div>
          <div className="table-container" style={{ height: '300px', overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Age</th>
                  <th>Sex</th>
                  <th>Chol</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((d, i) => (
                  <tr key={i}>
                    <td>{d.Age}</td>
                    <td>{d.Sex === 1 ? 'M' : 'F'}</td>
                    <td>{d.Cholesterol}</td>
                    <td>
                      <span className={`presence-pill ${d['Heart Disease'] === 'Presence' ? 'pill-presence' : 'pill-absence'}`}>
                        {d['Heart Disease']}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
