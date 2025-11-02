import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip as ChartTooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Bar, Pie, Scatter, Line } from 'react-chartjs-2';
import Plotly from 'plotly.js-dist-min';
import createPlotlyComponent from 'react-plotly.js/factory';
const Plot = createPlotlyComponent(Plotly);
import Dropzone from 'react-dropzone';
import * as XLSX from 'xlsx';

// Chart types
export const CHART_TYPES = {
  PIE: 'pie',
  BAR: 'bar',
  LINE: 'line',
  SCATTER: 'scatter',
  BUBBLE: 'bubble',
  SURFACE: 'surface'
};

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend, ArcElement, PointElement, LineElement);

const ChartSelection = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');
  const [availableColumns, setAvailableColumns] = useState([]);
  const [chartType, setChartType] = useState(CHART_TYPES.PIE);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [plotlyData, setPlotlyData] = useState(null);
  const navigate = useNavigate();
  const chartRef = useRef(null);

  // Handle file upload
  const handleFileUpload = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadedFile(file);
    setShowFileUpload(false);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const excelData = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
        
        // Filter out empty rows
        const filteredData = excelData.filter((item) => 
          !Object.values(item).every((value) => value === null || value === undefined || value === '')
        );
        
        if (filteredData.length > 0) {
          setChartData(filteredData);
          const columns = Object.keys(filteredData[0]);
          setAvailableColumns(columns);
          if (columns.length >= 2) {
            setXAxis(columns[0]);
            setYAxis(columns[1]);
          }
          preparePlotlyData(filteredData, columns);
        }
      } catch (err) {
        setError('Error processing Excel file: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  // Prepare data for Plotly charts
  const preparePlotlyData = useCallback((data, columns) => {
    if (!data || !columns || columns.length === 0) return;

    const plotlyData = {
      scatter: columns.map(col => ({
        x: data.map(item => item[col]),
        y: data.map(item => item[col]),
        type: 'scatter',
        mode: 'lines+markers',
        name: col,
      })),
      bar: columns.map(col => ({
        x: columns,
        y: data.map(item => item[col]),
        type: 'bar',
        name: col,
      })),
      box: columns.map(col => ({
        y: data.map(item => item[col]),
        type: 'box',
        name: col,
      })),
      bubble: columns.map(col => ({
        x: data.map(item => item[col]),
        y: data.map(item => item[col]),
        mode: 'markers',
        marker: {
          size: data.map(item => Math.abs(item[col] || 0) * 5),
        },
        name: col,
      })),
      surface: [{
        type: 'surface',
        z: data.slice(0, 10).map(item => 
          columns.slice(0, 10).map(col => item[col] || 0)
        ),
      }]
    };

    setPlotlyData(plotlyData);
  }, []);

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
          const datasetId = data[0]._id || data[0].id;
          setSelectedDataset(datasetId);
          await fetchDatasetData(datasetId);
        }
      } catch (err) {
        console.error('Error loading datasets:', err);
        setError('Error loading datasets. You can upload an Excel file instead.');
        setShowFileUpload(true);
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
  const bubbleChartOptions = {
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
        mode: 'point',
        intersect: true,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        usePointStyle: true,
        callbacks: {
          label: function(context) {
            const data = context.raw;
            return [
              `X: ${new Intl.NumberFormat('en-US').format(data.x)}`,
              `Y: ${new Intl.NumberFormat('en-US').format(data.y)}`,
              `Size: ${new Intl.NumberFormat('en-US').format(data.r)}`
            ];
          }
        }
      },
    },
    scales: {
      x: {
        type: 'linear',
        position: 'bottom',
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
        type: 'linear',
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
    elements: {
      point: {
        radius: function(context) {
          const size = context.dataset.data[context.dataIndex].r;
          return Math.min(Math.max(size / 10, 5), 20);
        },
        hoverRadius: function(context) {
          const size = context.dataset.data[context.dataIndex].r;
          return Math.min(Math.max(size / 8, 8), 25);
        },
        hoverBorderWidth: 2,
        hoverBorderColor: 'white'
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

const lineChartOptions = {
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
    elements: {
      line: {
        tension: 0.3,
        borderWidth: 2,
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        fill: true
      },
      point: {
        radius: 4,
        hoverRadius: 6,
        backgroundColor: 'white',
        borderWidth: 2,
        borderColor: 'rgba(75, 192, 192, 1)'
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

const barChartOptions = {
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

  const prepareChartData = () => {
    if (!chartData || !xAxis || !yAxis) return { labels: [], datasets: [] };

    const labels = chartData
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
      .slice(0, 10); // Limit to 10 items for better performance in pie charts

    const dataValues = chartData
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
      .slice(0, 10); // Match the number of labels

    // Generate colors based on the number of data points
    const backgroundColors = dataValues.map((_, i) => {
      const hue = (i * 360) / dataValues.length;
      return `hsl(${hue}, 70%, 60%)`;
    });

    return {
      labels,
      datasets: [{
        data: dataValues,
        backgroundColor: backgroundColors,
        borderColor: backgroundColors.map(color => color.replace('0.6', '1')),
        borderWidth: 1,
        hoverOffset: 15,
      }]
    };
  };

  const chartJsData = prepareChartData();
  
  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: 'white',
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        usePointStyle: true,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Render chart based on selected type
  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1a4b7f]"></div>
        </div>
      );
    }

    if (!chartData.length || !xAxis || !yAxis) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
          {!selectedDataset && !uploadedFile ? (
            <p>Please select a dataset or upload an Excel file</p>
          ) : !xAxis || !yAxis ? (
            'Please select both X and Y axes'
          ) : (
            'No data available for the selected axes'
          )}
          
          <button
            onClick={() => setShowFileUpload(!showFileUpload)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {showFileUpload ? 'Hide File Upload' : 'Upload Excel File'}
          </button>
          
          {showFileUpload && (
            <div className="w-full max-w-md p-4 bg-white/10 rounded-lg">
              <Dropzone onDrop={handleFileUpload} accept={"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"}>
                {({getRootProps, getInputProps}) => (
                  <div {...getRootProps()} className="border-2 border-dashed border-gray-400 rounded-lg p-8 text-center cursor-pointer hover:bg-white/5">
                    <input {...getInputProps()} />
                    <p>Drag & drop an Excel file here, or click to select</p>
                    <p className="text-sm text-gray-400 mt-2">Supports .xlsx, .xls, .csv</p>
                  </div>
                )}
              </Dropzone>
            </div>
          )}
        </div>
      );
    }

    switch(chartType) {
      case CHART_TYPES.PIE:
        return <Pie data={chartJsData} options={pieChartOptions} ref={chartRef} />;
      case CHART_TYPES.BAR:
        return <Bar data={chartJsData} options={barChartOptions} ref={chartRef} />;
      case CHART_TYPES.LINE:
        return <Line data={chartJsData} options={lineChartOptions} ref={chartRef} />;
      case CHART_TYPES.SCATTER:
        return plotlyData?.scatter ? (
          <Plot
            data={plotlyData.scatter}
            layout={{
              title: 'Scatter Plot',
              plot_bgcolor: 'rgba(0,0,0,0)',
              paper_bgcolor: 'rgba(0,0,0,0)',
              font: { color: 'white' },
              xaxis: { title: xAxis },
              yaxis: { title: yAxis },
            }}
            className="w-full h-full"
          />
        ) : null;
      case CHART_TYPES.BOX:
        return plotlyData?.box ? (
          <Plot
            data={plotlyData.box}
            layout={{
              title: 'Box Plot',
              plot_bgcolor: 'rgba(0,0,0,0)',
              paper_bgcolor: 'rgba(0,0,0,0)',
              font: { color: 'white' },
              yaxis: { title: 'Values' },
            }}
            className="w-full h-full"
          />
        ) : null;
      case CHART_TYPES.BUBBLE:
        if (!chartData.length || !xAxis || !yAxis) return null;
        
        // Prepare bubble chart data
        const bubbleData = chartData
          .filter(item => item && item[xAxis] !== undefined && item[yAxis] !== undefined)
          .map(item => ({
            x: parseFloat(item[xAxis]) || 0,
            y: parseFloat(item[yAxis]) || 0,
            r: Math.sqrt(Math.abs(parseFloat(item[yAxis]) || 1)) * 2 // Calculate bubble size based on y-value
          }));
        
        const bubbleChartData = {
          datasets: [{
            label: 'Bubble Chart',
            data: bubbleData,
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
            hoverBackgroundColor: 'rgba(54, 162, 235, 0.8)',
            hoverBorderColor: 'white'
          }]
        };
        
        return <Scatter data={bubbleChartData} options={bubbleChartOptions} ref={chartRef} />;
      case CHART_TYPES.SURFACE:
        return plotlyData?.surface ? (
          <Plot
            data={plotlyData.surface}
            layout={{
              title: '3D Surface Plot',
              plot_bgcolor: 'rgba(0,0,0,0)',
              paper_bgcolor: 'rgba(0,0,0,0)',
              font: { color: 'white' },
              scene: {
                xaxis: { title: 'X Axis' },
                yaxis: { title: 'Y Axis' },
                zaxis: { title: 'Z Value' },
              },
            }}
            className="w-full h-full"
          />
        ) : null;
      case CHART_TYPES.THREE_D:
        return <Chart3D data={chartData} xKey={xAxis} yKey={yAxis} />;
      default:
        return <Bar data={chartJsData} options={barChartOptions} ref={chartRef} />;
    }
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
              className="w-full p-3 rounded-lg bg-white/10 text-white border-2 border-blue-500/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none shadow-lg"
              value={selectedDataset}
              onChange={handleDatasetChange}
              disabled={isLoading}
            >
              <option value="" className="bg-gray-800 text-gray-400 font-medium">-- Select a dataset --</option>
              {datasets.map((dataset) => (
                <option 
                  key={dataset._id} 
                  value={dataset._id}
                  className="bg-gray-800 text-white hover:bg-blue-600 hover:text-white"
                >
                  {dataset.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex space-x-4">
            <div className="flex-1 backdrop-blur-sm bg-white/5 rounded-lg p-1">
              <label className="block mb-2 text-gray-200 text-sm font-medium">X-Axis</label>
              <select 
                className="w-full p-3 rounded-lg bg-white/10 text-white border-2 border-blue-500/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none shadow-lg"
                value={xAxis}
                onChange={(e) => setXAxis(e.target.value)}
                disabled={!selectedDataset || isLoading}
              >
                <option value="" className="bg-gray-800 text-gray-400 font-medium">-- Select X-Axis --</option>
                {availableColumns.map((column) => (
                  <option 
                    key={`x-${column}`} 
                    value={column}
                    className="bg-gray-800 text-white hover:bg-blue-600 hover:text-white"
                  >
                    {column}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 backdrop-blur-sm bg-white/5 rounded-lg p-1">
              <label className="block mb-2 text-gray-200 text-sm font-medium">Y-Axis</label>
              <select 
                className="w-full p-3 rounded-lg bg-white/10 text-white border-2 border-blue-500/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none shadow-lg"
                value={yAxis}
                onChange={(e) => setYAxis(e.target.value)}
                disabled={!selectedDataset || isLoading}
              >
                <option value="" className="bg-gray-800 text-gray-400 font-medium">-- Select Y-Axis --</option>
                {availableColumns.map((column) => (
                  <option 
                    key={`y-${column}`} 
                    value={column}
                    className="bg-gray-800 text-white hover:bg-blue-600 hover:text-white"
                  >
                    {column}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 p-1">
          {Object.entries({
            [CHART_TYPES.PIE]: { label: 'Pie Chart', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z' },
            [CHART_TYPES.BAR]: { label: 'Bar Chart', icon: 'M3 13h18v8a1 1 0 01-1 1H4a1 1 0 01-1-1v-8zm0-10v6h18V3a1 1 0 00-1-1H4a1 1 0 00-1 1z' },
            [CHART_TYPES.LINE]: { label: 'Line Chart', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            [CHART_TYPES.SCATTER]: { label: 'Scatter Plot', icon: 'M7 11v8a1 1 0 001 1h8m-9-14v4m0 0V5a2 2 0 012-2h4a2 2 0 012 2v2m-6 0h6m-6 0h6m-6 0v4m6-4v4m0 0v4m0 4h2a2 2 0 002-2v-2m0 0v-6m0 6v-6m0 0h-2m2 0h2' },
            [CHART_TYPES.BUBBLE]: { label: 'Bubble Chart', icon: 'M12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm0-10c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z' },
            [CHART_TYPES.SURFACE]: { label: '3D Surface', icon: 'M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
            [CHART_TYPES.THREE_D]: { label: '3D Bars', icon: 'M4 7v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2zm4 10H6v-4h2v4zm4 0h-2v-6h2v6zm4 0h-2v-8h2v8zm4 0h-2v-4h2v4z' },
          }).map(([type, { label, icon }]) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center ${
                chartType === type
                  ? 'bg-[#1a4b7f] hover:bg-[#1a4b7f]/90 text-white shadow-lg shadow-[#1a4b7f]/20'
                  : 'bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white'
              }`}
              title={label}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
              </svg>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
          
          <button
            onClick={() => setShowFileUpload(!showFileUpload)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center ${
              showFileUpload
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white'
            }`}
            title="Upload Excel File"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="hidden sm:inline">Upload Data</span>
          </button>
        </div>
        
        <div className="backdrop-blur-md bg-white/5 border border-white/10 p-6 rounded-xl h-[600px] shadow-xl overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-200">
              {chartType === CHART_TYPES.PIE ? 'Pie Chart' :
               chartType === CHART_TYPES.BAR ? 'Bar Chart' :
               chartType === CHART_TYPES.LINE ? 'Line Chart' :
               chartType === CHART_TYPES.SCATTER ? 'Scatter Plot' :
               chartType === CHART_TYPES.BUBBLE ? 'Bubble Chart' :
               chartType === CHART_TYPES.SURFACE ? '3D Surface' :
               '3D Visualization'}
            </h2>
            
            {(chartData.length > 0 && availableColumns.length > 0) && (
              <div className="flex space-x-2">
                <div className="relative group">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-200"></div>
                  <select
                    value={xAxis}
                    onChange={(e) => setXAxis(e.target.value)}
                    className="relative w-full bg-gray-800/90 text-white rounded-lg px-3 py-2 text-sm border border-gray-600 hover:border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-lg"
                  >
                    <option value="" className="bg-gray-800">Select X-Axis</option>
                    {availableColumns.map(col => (
                      <option key={`x-${col}`} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                
                {chartType !== CHART_TYPES.PIE && (
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-200"></div>
                    <select
                      value={yAxis}
                      onChange={(e) => setYAxis(e.target.value)}
                      className="relative w-full bg-gray-800/90 text-white rounded-lg px-3 py-2 text-sm border border-gray-600 hover:border-green-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 shadow-lg"
                    >
                      <option value="" className="bg-gray-800">Select Y-Axis</option>
                      {availableColumns.map(col => (
                        <option key={`y-${col}`} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="h-[500px] w-full">
            {renderChart()}
          </div>
          
          {showFileUpload && !uploadedFile && (
            <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
              <Dropzone 
                onDrop={handleFileUpload} 
                accept={"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, .csv"}
                multiple={false}
              >
                {({getRootProps, getInputProps}) => (
                  <div 
                    {...getRootProps()} 
                    className="border-2 border-dashed border-gray-400 rounded-lg p-8 text-center cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    <input {...getInputProps()} />
                    <p className="text-lg">Drag & drop an Excel file here</p>
                    <p className="text-sm text-gray-400 mt-2">or click to browse (supports .xlsx, .xls, .csv)</p>
                    {uploadedFile && (
                      <p className="mt-2 text-sm text-green-400">
                        Uploaded: {uploadedFile.name}
                      </p>
                    )}
                  </div>
                )}
              </Dropzone>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};

export default ChartSelection;
