import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend);

// Import chart components
import 'chart.js/auto';

// 3D Bar component for Three.js
const Bar3D = ({ position, height, color }) => {
  const meshRef = useRef();
  
  return (
    <mesh position={position} ref={meshRef}>
      <boxGeometry args={[0.8, height, 0.8]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

// 3D Chart component
const Chart3D = ({ data, xKey, yKey }) => {
  if (!data || data.length === 0 || !xKey || !yKey) return null;

  // Filter out any invalid data points
  const validData = data.filter(item => item && item[xKey] !== undefined && item[yKey] !== undefined);
  if (validData.length === 0) return null;

  // Safely get max value with fallback
  const maxValue = Math.max(1, ...validData.map(item => {
    const val = parseFloat(item[yKey]);
    return isNaN(val) ? 0 : val;
  }));
  
  const barSpacing = 1.5;
  const startX = -((validData.length - 1) * barSpacing) / 2;

  return (
    <Canvas camera={{ position: [0, 5, 10], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <OrbitControls />
      
      {validData.map((item, index) => {
        try {
          const numericValue = parseFloat(item[yKey]);
          const height = (numericValue / maxValue) * 5;
          const position = [startX + index * barSpacing, height / 2, 0];
          const hue = (index * 360) / validData.length;
          const color = new THREE.Color(`hsl(${hue}, 70%, 50%)`);
          const label = String(item[xKey] || '').substring(0, 5);
          
          return (
            <group key={index}>
              <Bar3D position={position} height={height} color={color} />
              <mesh position={[position[0], 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.5, 0.2]} />
                <meshBasicMaterial color="white">
                  <textGeometry args={[label, { size: 0.2, height: 0.1 }]} />
                </meshBasicMaterial>
              </mesh>
            </group>
          );
        } catch (error) {
          console.error('Error rendering 3D bar:', error);
          return null;
        }
      })}
    </Canvas>
  );
};

const ChartSelection = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');
  const [availableColumns, setAvailableColumns] = useState([]);
  const [chartType, setChartType] = useState('2d');
  const navigate = useNavigate();
  const chartRef = useRef(null);

  // Fetch available datasets
  useEffect(() => {
    const fetchDatasets = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('http://localhost:8000/api/data/datasets', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch datasets');
        }
        
        const data = await response.json();
        setDatasets(data);
        
        // Auto-select the first dataset if available
        if (data.length > 0) {
          const datasetId = data[0]._id || data[0].id; // Handle both _id and id
          setSelectedDataset(datasetId);
          await fetchDatasetData(datasetId);
        }
      } catch (err) {
        setError(err.message || 'Error loading datasets');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDatasets();
  }, []);

  // Fetch dataset data
  const fetchDatasetData = async (datasetId) => {
    if (!datasetId) return;
    
    try {
      setIsLoading(true);
      const response = await fetch(`http://localhost:8000/api/data/dataset/${datasetId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dataset data');
      }
      
      const data = await response.json();
      setChartData(data);
      
      // Extract available columns from the first row of data
      if (data.length > 0) {
        const columns = Object.keys(data[0]);
        setAvailableColumns(columns);
        if (columns.length >= 2) {
          setXAxis(columns[0]);
          setYAxis(columns[1]);
        }
      }
    } catch (err) {
      setError(err.message || 'Error loading dataset data');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle dataset selection change
  const handleDatasetChange = async (e) => {
    const datasetId = e.target.value;
    setSelectedDataset(datasetId);
    if (datasetId) {
      await fetchDatasetData(datasetId);
    }
  };

  const handleDeleteDataset = async (datasetId) => {
    if (window.confirm('Are you sure you want to delete this dataset? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:8000/api/data/${datasetId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        
        if (!response.ok) {
          throw new Error('Failed to delete dataset');
        }
        
        // Remove the deleted dataset from the list
        setDatasets(datasets.filter(ds => ds.id !== datasetId));
        
        // If the deleted dataset was selected, select the first available one
        if (selectedDataset === datasetId && datasets.length > 0) {
          const remainingDatasets = datasets.filter(ds => ds.id !== datasetId);
          setSelectedDataset(remainingDatasets[0]?.id || '');
        }
        
      } catch (err) {
        setError(err.message || 'Error deleting dataset');
      }
    }
  };

  // Prepare data for Chart.js
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'white',
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        displayColors: true,
        usePointStyle: true,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-US').format(context.parsed.y);
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: {
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            size: 12
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          drawBorder: false
        }
      },
      y: {
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            size: 12
          },
          callback: function(value) {
            return new Intl.NumberFormat('en-US').format(value);
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          drawBorder: false
        }
      }
    },
    layout: {
      padding: {
        left: 10,
        right: 10,
        top: 10,
        bottom: 10
      }
    }
  };

  const chartJsData = {
    labels: chartData && chartData.length > 0 && xAxis 
      ? chartData
          .map(item => {
            try {
              return item && item[xAxis] !== undefined 
                ? String(item[xAxis]).substring(0, 20) 
                : '';
            } catch (e) {
              console.error('Error processing label:', e);
              return '';
            }
          })
          .slice(0, 20) // Limit to 20 items for better performance
      : [],
    datasets: [
      {
        label: yAxis || 'Value',
        data: chartData && chartData.length > 0 && yAxis 
          ? chartData
              .map(item => {
                try {
                  if (!item || item[yAxis] === undefined) return 0;
                  const value = parseFloat(item[yAxis]);
                  return isNaN(value) ? 0 : value;
                } catch (e) {
                  console.error('Error processing data point:', e);
                  return 0;
                }
              })
              .slice(0, 20) // Match the number of labels
          : [],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1,
        borderRadius: 4,
        barThickness: 'flex',
        maxBarThickness: 40,
        minBarLength: 2,
      },
    ],
  };

  return (
    <div className="relative min-h-screen">
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url('/images/17.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      />
      
      {/* Dark Overlay */}
      <div className="fixed inset-0 z-0 bg-black/70"></div>
      
      {/* Content */}
      <div className="relative z-10 min-h-screen text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="backdrop-blur-md bg-white/5 rounded-xl p-6 shadow-lg border border-white/10 mb-6">
            <div className="md:flex md:items-center md:justify-between">
              <h1 className="text-3xl font-bold text-[#1a4b7f]">Chart Builder</h1>
              <button
                onClick={() => navigate('/upload')}
                className="px-4 py-2 bg-[#1a4b7f] hover:bg-[#1a4b7f]/90 backdrop-blur-sm rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#1a4b7f]/20"
              >
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Upload New Data
                </span>
              </button>
            </div>
          </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/30 border border-red-500/30 rounded-xl backdrop-blur-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="backdrop-blur-sm bg-white/5 rounded-lg p-1">
            <label className="block mb-2 text-gray-200 text-sm font-medium">Select Dataset</label>
            <select 
              className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/10 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 outline-none"
              style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)'
              }}
              value={selectedDataset}
              onChange={handleDatasetChange}
              disabled={isLoading}
            >
              <option value="">-- Select a dataset --</option>
              {datasets.map((dataset) => (
                <option key={dataset._id} value={dataset._id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex space-x-4">
            <div className="flex-1 backdrop-blur-sm bg-white/5 rounded-lg p-1">
              <label className="block mb-2 text-gray-200 text-sm font-medium">X-Axis</label>
              <select 
                className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/10 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 outline-none"
                value={xAxis}
                onChange={(e) => setXAxis(e.target.value)}
                disabled={!selectedDataset || isLoading}
              >
                <option value="">-- Select X-Axis --</option>
                {availableColumns.map((column) => (
                  <option key={`x-${column}`} value={column}>
                    {column}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 backdrop-blur-sm bg-white/5 rounded-lg p-1">
              <label className="block mb-2 text-gray-200 text-sm font-medium">Y-Axis</label>
              <select 
                className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/10 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 outline-none"
                value={yAxis}
                onChange={(e) => setYAxis(e.target.value)}
                disabled={!selectedDataset || isLoading}
              >
                <option value="">-- Select Y-Axis --</option>
                {availableColumns.map((column) => (
                  <option key={`y-${column}`} value={column}>
                    {column}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mb-6 flex space-x-4 p-1">
          <button
            onClick={() => setChartType('2d')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              chartType === '2d' 
                ? 'bg-[#1a4b7f] hover:bg-[#1a4b7f]/90 text-white shadow-lg shadow-[#1a4b7f]/20' 
                : 'bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white'
            }`}
          >
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
              2D Chart
            </span>
          </button>
          <button
            onClick={() => setChartType('3d')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              chartType === '3d' 
                ? 'bg-[#1a4b7f] hover:bg-[#1a4b7f]/90 text-white shadow-lg shadow-[#1a4b7f]/20' 
                : 'bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white'
            }`}
          >
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              3D Visualization
            </span>
          </button>
        </div>
        
        <div className="backdrop-blur-md bg-white/5 border border-white/10 p-6 rounded-xl h-[600px] shadow-xl overflow-hidden">
          <h2 className="text-xl font-semibold mb-4 text-gray-200">
            {chartType === '2d' ? '2D Chart' : '3D Visualization'}
          </h2>
          
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1a4b7f]"></div>
            </div>
          ) : chartData.length > 0 && xAxis && yAxis ? (
            <div className="h-[500px] w-full">
              {chartType === '2d' ? (
                <div className="h-full">
                  <Bar options={chartOptions} data={chartJsData} ref={chartRef} />
                </div>
              ) : (
                <Chart3D data={chartData} xKey={xAxis} yKey={yAxis} />
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              {!selectedDataset ? (
                'Please select a dataset'
              ) : !xAxis || !yAxis ? (
                'Please select both X and Y axes'
              ) : (
                'No data available for the selected axes'
              )}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartSelection;
