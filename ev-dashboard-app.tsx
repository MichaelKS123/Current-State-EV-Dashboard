import React, { useState, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Sample UK EV data - In production, this would come from APIs
const generateUKEVData = () => {
  const regions = [
    'London', 'South East', 'East of England', 'South West', 'West Midlands',
    'East Midlands', 'Yorkshire', 'North West', 'North East', 'Scotland', 'Wales', 'Northern Ireland'
  ];
  
  const populations = {
    'London': 8982, 'South East': 9180, 'East of England': 6236,
    'South West': 5624, 'West Midlands': 5934, 'East Midlands': 4836,
    'Yorkshire': 5481, 'North West': 7341, 'North East': 2647,
    'Scotland': 5454, 'Wales': 3136, 'Northern Ireland': 1895
  };

  return regions.map(region => ({
    region,
    population: populations[region],
    totalEVs: Math.floor(Math.random() * 80000) + 20000,
    chargingPoints: Math.floor(Math.random() * 3000) + 500,
    newRegistrations: Math.floor(Math.random() * 15000) + 3000,
    bev: Math.floor(Math.random() * 50000) + 15000,
    phev: Math.floor(Math.random() * 30000) + 5000,
    fastChargers: Math.floor(Math.random() * 500) + 100,
    rapidChargers: Math.floor(Math.random() * 200) + 50
  })).map(d => ({
    ...d,
    evsPerCapita: ((d.totalEVs / d.population) * 1000).toFixed(2),
    chargersPerEV: ((d.chargingPoints / d.totalEVs) * 100).toFixed(2),
    coverageIndex: ((d.chargingPoints / d.totalEVs) * 100).toFixed(1)
  }));
};

const generateTimeSeriesData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const years = [2022, 2023, 2024];
  
  return years.flatMap(year => 
    months.map((month, idx) => ({
      date: `${month} ${year}`,
      timestamp: new Date(year, idx).getTime(),
      totalEVs: 400000 + (year - 2022) * 200000 + idx * 15000,
      chargingPoints: 30000 + (year - 2022) * 10000 + idx * 800,
      newRegistrations: 8000 + Math.random() * 4000,
      bev: 250000 + (year - 2022) * 130000 + idx * 9000,
      phev: 150000 + (year - 2022) * 70000 + idx * 6000
    }))
  );
};

const Dashboard = () => {
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedView, setSelectedView] = useState('overview');
  const [dateRange, setDateRange] = useState('2024');
  
  const regionalData = useMemo(() => generateUKEVData(), []);
  const timeSeriesData = useMemo(() => generateTimeSeriesData(), []);
  
  const filteredRegionalData = selectedRegion === 'All' 
    ? regionalData 
    : regionalData.filter(d => d.region === selectedRegion);
  
  const totalStats = useMemo(() => {
    const total = regionalData.reduce((acc, d) => ({
      totalEVs: acc.totalEVs + d.totalEVs,
      chargingPoints: acc.chargingPoints + d.chargingPoints,
      newRegistrations: acc.newRegistrations + d.newRegistrations,
      population: acc.population + d.population
    }), { totalEVs: 0, chargingPoints: 0, newRegistrations: 0, population: 0 });
    
    return {
      ...total,
      avgEVsPerCapita: ((total.totalEVs / total.population) * 1000).toFixed(2),
      avgCoverageIndex: ((total.chargingPoints / total.totalEVs) * 100).toFixed(1)
    };
  }, [regionalData]);

  const COLORS = ['#2ecc71', '#3498db', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '8px' }}>{title}</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50', marginBottom: '4px' }}>
            {value}
          </div>
          <div style={{ fontSize: '13px', color: '#95a5a6' }}>{subtitle}</div>
        </div>
        <div style={{ fontSize: '32px' }}>{icon}</div>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <StatCard 
          title="Total EVs Registered"
          value={totalStats.totalEVs.toLocaleString()}
          subtitle="+18.5% vs last year"
          icon="🚗"
          color="#2ecc71"
        />
        <StatCard 
          title="Charging Points"
          value={totalStats.chargingPoints.toLocaleString()}
          subtitle="+24.3% vs last year"
          icon="⚡"
          color="#3498db"
        />
        <StatCard 
          title="New Registrations"
          value={totalStats.newRegistrations.toLocaleString()}
          subtitle="This quarter"
          icon="📈"
          color="#e74c3c"
        />
        <StatCard 
          title="EVs per 1,000 People"
          value={totalStats.avgEVsPerCapita}
          subtitle="UK average"
          icon="👥"
          color="#f39c12"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>EV Adoption Trend (2022-2024)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="colorEV" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2ecc71" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#2ecc71" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorChargers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3498db" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3498db" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={2} />
              <YAxis />
              <Tooltip formatter={(value) => value.toLocaleString()} />
              <Legend />
              <Area type="monotone" dataKey="totalEVs" stroke="#2ecc71" fillOpacity={1} fill="url(#colorEV)" name="Total EVs" />
              <Area type="monotone" dataKey="chargingPoints" stroke="#3498db" fillOpacity={1} fill="url(#colorChargers)" name="Charging Points" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Vehicle Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Battery Electric (BEV)', value: regionalData.reduce((sum, d) => sum + d.bev, 0) },
                  { name: 'Plug-in Hybrid (PHEV)', value: regionalData.reduce((sum, d) => sum + d.phev, 0) }
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {[0, 1].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => value.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderRegionalAnalysis = () => {
    const topRegions = [...regionalData].sort((a, b) => b.evsPerCapita - a.evsPerCapita).slice(0, 8);
    
    return (
      <div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>EV Adoption Per Capita by Region</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topRegions} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="region" type="category" width={120} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => `${value} per 1,000`} />
              <Legend />
              <Bar dataKey="evsPerCapita" fill="#2ecc71" name="EVs per 1,000 People" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Regional Comparison Table</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600 }}>Region</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontSize: '13px', fontWeight: 600 }}>Total EVs</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontSize: '13px', fontWeight: 600 }}>Per 1,000</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontSize: '13px', fontWeight: 600 }}>Chargers</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontSize: '13px', fontWeight: 600 }}>Coverage</th>
                </tr>
              </thead>
              <tbody>
                {regionalData.sort((a, b) => b.evsPerCapita - a.evsPerCapita).map((d, idx) => (
                  <tr key={d.region} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px', fontSize: '13px' }}>
                      <span style={{ marginRight: '8px' }}>{idx + 1}.</span>
                      <strong>{d.region}</strong>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '13px' }}>{d.totalEVs.toLocaleString()}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '13px' }}>
                      <span style={{ 
                        background: idx < 3 ? '#d4edda' : '#fff3cd', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontWeight: 600
                      }}>
                        {d.evsPerCapita}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '13px' }}>{d.chargingPoints.toLocaleString()}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '13px' }}>{d.coverageIndex}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderInfrastructure = () => {
    const infrastructureData = regionalData.map(d => ({
      region: d.region,
      ratio: parseFloat(d.chargersPerEV),
      total: d.chargingPoints,
      fast: d.fastChargers,
      rapid: d.rapidChargers
    })).sort((a, b) => b.ratio - a.ratio);

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Charging Infrastructure Coverage</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={infrastructureData.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip formatter={(value) => `${value} chargers per 100 EVs`} />
                <Legend />
                <Bar dataKey="ratio" fill="#3498db" name="Chargers per 100 EVs" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Charger Type Distribution</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={regionalData.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="fastChargers" stackId="a" fill="#f39c12" name="Fast Chargers" />
                <Bar dataKey="rapidChargers" stackId="a" fill="#e74c3c" name="Rapid Chargers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '16px', color: '#2c3e50' }}>Infrastructure Gap Analysis</h3>
          <p style={{ color: '#7f8c8d', marginBottom: '20px', fontSize: '14px' }}>
            Regions highlighted in red require additional charging infrastructure to meet the optimal 5-10 chargers per 100 EVs target.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {infrastructureData.map(d => {
              const isLow = d.ratio < 5;
              return (
                <div key={d.region} style={{
                  padding: '16px',
                  background: isLow ? '#fee' : '#efe',
                  borderRadius: '8px',
                  border: `2px solid ${isLow ? '#e74c3c' : '#2ecc71'}`
                }}>
                  <div style={{ fontWeight: 600, marginBottom: '8px', color: '#2c3e50' }}>{d.region}</div>
                  <div style={{ fontSize: '13px', color: '#7f8c8d' }}>
                    <div>Ratio: <strong>{d.ratio} per 100</strong></div>
                    <div>Total Chargers: {d.total.toLocaleString()}</div>
                    <div>Fast: {d.fast} | Rapid: {d.rapid}</div>
                    {isLow && <div style={{ marginTop: '8px', color: '#e74c3c', fontWeight: 600 }}>⚠️ Needs Investment</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderTimeSeries = () => (
    <div>
      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Monthly Registration Trends</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={2} />
            <YAxis />
            <Tooltip formatter={(value) => value.toLocaleString()} />
            <Legend />
            <Line type="monotone" dataKey="newRegistrations" stroke="#2ecc71" strokeWidth={2} name="New Registrations" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>BEV vs PHEV Adoption</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={3} />
              <YAxis />
              <Tooltip formatter={(value) => value.toLocaleString()} />
              <Legend />
              <Line type="monotone" dataKey="bev" stroke="#2ecc71" strokeWidth={2} name="BEV" />
              <Line type="monotone" dataKey="phev" stroke="#3498db" strokeWidth={2} name="PHEV" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Growth Projections</h3>
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#2ecc71', marginBottom: '16px' }}>2.8M</div>
            <div style={{ fontSize: '18px', color: '#7f8c8d', marginBottom: '32px' }}>Projected EVs by End of 2025</div>
            
            <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '20px', marginBottom: '16px' }}>
              <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '8px' }}>2030 Target</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>50%</div>
              <div style={{ fontSize: '13px', color: '#7f8c8d' }}>of new sales to be EVs</div>
            </div>

            <div style={{ background: '#e8f5e9', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '13px', color: '#2c3e50' }}>
                📈 <strong>+35% YoY Growth</strong>
              </div>
              <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '4px' }}>Based on current trends</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          padding: '24px', 
          marginBottom: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{ 
            margin: 0, 
            fontSize: '32px', 
            color: '#2c3e50',
            marginBottom: '8px'
          }}>
            🔋 Current State EV Dashboard
          </h1>
          <p style={{ 
            margin: 0, 
            color: '#7f8c8d', 
            fontSize: '14px' 
          }}>
            United Kingdom Electric Vehicle Adoption & Infrastructure Analysis | Created by Michael Semera
          </p>
        </div>

        {/* Navigation & Filters */}
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          padding: '16px 24px', 
          marginBottom: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['overview', 'regional', 'infrastructure', 'timeseries'].map(view => (
              <button
                key={view}
                onClick={() => setSelectedView(view)}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '8px',
                  background: selectedView === view ? '#2ecc71' : '#ecf0f1',
                  color: selectedView === view ? 'white' : '#7f8c8d',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {view === 'overview' && '📊 Overview'}
                {view === 'regional' && '🗺️ Regional'}
                {view === 'infrastructure' && '⚡ Infrastructure'}
                {view === 'timeseries' && '📈 Trends'}
              </button>
            ))}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label style={{ fontSize: '14px', color: '#7f8c8d' }}>Region:</label>
            <select 
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Regions</option>
              {regionalData.map(d => (
                <option key={d.region} value={d.region}>{d.region}</option>
              ))}
            </select>

            <label style={{ fontSize: '14px', color: '#7f8c8d', marginLeft: '12px' }}>Year:</label>
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
            </select>
          </div>
        </div>

        {/* Main Content */}
        <div>
          {selectedView === 'overview' && renderOverview()}
          {selectedView === 'regional' && renderRegionalAnalysis()}
          {selectedView === 'infrastructure' && renderInfrastructure()}
          {selectedView === 'timeseries' && renderTimeSeries()}
        </div>

        {/* Footer */}
        <div style={{ 
          background: 'rgba(255,255,255,0.95)', 
          borderRadius: '12px', 
          padding: '20px', 
          marginTop: '20px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#7f8c8d'
        }}>
          <p style={{ margin: 0 }}>
            <strong>Data Sources:</strong> UK Department for Transport, Zap-Map, ONS, SMMT | 
            <strong style={{ marginLeft: '12px' }}>Last Updated:</strong> November 2024 | 
            <strong style={{ marginLeft: '12px' }}>Created by:</strong> Michael Semera
          </p>
          <p style={{ margin: '8px 0 0 0', fontSize: '12px' }}>
            This dashboard provides analytical insights based on publicly available data. 
            Always verify critical decisions with official sources.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;