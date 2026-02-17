import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  ReferenceLine,
  Area,
  LabelList,
} from 'recharts';
import {
  LayoutDashboard,
  Upload,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Factory,
  Settings,
  FileSpreadsheet,
  RefreshCw,
  FileCheck,
  AlertTriangle,
  Trash2,
} from 'lucide-react';

// --- Helper: Map Month Number to Name ---
const getMonthName = (monthIndex) => {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return months[monthIndex];
};

// --- Initial Data Structures ---

const fullYearStructure = [
  { month: 'Jan', output: 1111112, oee: 93.93, target: 90, reject: 1.2 },
  { month: 'Feb', output: 630759, oee: 94.48, target: 90, reject: 0.48 },
  { month: 'Mar', output: null, oee: null, target: 90, reject: null },
  { month: 'Apr', output: null, oee: null, target: 90, reject: null },
  { month: 'May', output: null, oee: null, target: 90, reject: null },
  { month: 'Jun', output: null, oee: null, target: 90, reject: null },
  { month: 'Jul', output: null, oee: null, target: 90, reject: null },
  { month: 'Aug', output: null, oee: null, target: 90, reject: null },
  { month: 'Sep', output: null, oee: null, target: 90, reject: null },
  { month: 'Oct', output: null, oee: null, target: 90, reject: null },
  { month: 'Nov', output: null, oee: null, target: 90, reject: null },
  { month: 'Dec', output: null, oee: null, target: 90, reject: null },
];

const initialFebData = [
  {
    date: '2026-02-02',
    oee: 94.78,
    availability: 95.35,
    performance: 99.66,
    quality: 99.74,
    output: 50804,
  },
  {
    date: '2026-02-03',
    oee: 94.67,
    availability: 95.35,
    performance: 99.53,
    quality: 99.75,
    output: 50737,
  },
  {
    date: '2026-02-04',
    oee: 95.12,
    availability: 96.0,
    performance: 99.4,
    quality: 99.8,
    output: 51200,
  },
  {
    date: '2026-02-06',
    oee: 92.19,
    availability: 92.71,
    performance: 99.68,
    quality: 99.76,
    output: 86122,
  },
  {
    date: '2026-02-07',
    oee: 93.29,
    availability: 93.75,
    performance: 99.7,
    quality: 99.81,
    output: 68482,
  },
  {
    date: '2026-02-10',
    oee: 91.65,
    availability: 92.71,
    performance: 99.06,
    quality: 99.81,
    output: 85586,
  },
];

const initialJanData = [
  {
    date: '2026-01-09',
    oee: 88.79,
    availability: 89.58,
    performance: 99.51,
    quality: 99.61,
    output: 59539,
  },
  {
    date: '2026-01-10',
    oee: 93.5,
    availability: 94.0,
    performance: 99.2,
    quality: 99.8,
    output: 60100,
  },
  {
    date: '2026-01-11',
    oee: 94.1,
    availability: 94.5,
    performance: 99.3,
    quality: 99.7,
    output: 61200,
  },
  {
    date: '2026-01-12',
    oee: 95.2,
    availability: 96.0,
    performance: 99.1,
    quality: 99.9,
    output: 62000,
  },
];

const initialAllDailyData = {
  Jan: initialJanData,
  Feb: initialFebData,
  Mar: [],
  Apr: [],
  May: [],
  Jun: [],
  Jul: [],
  Aug: [],
  Sep: [],
  Oct: [],
  Nov: [],
  Dec: [],
};

// --- Components ---

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-100 shadow-lg rounded-lg text-sm z-50">
        <p className="font-bold text-gray-700 mb-2">{label}</p>
        <div className="space-y-2">
          {payload.map((entry, index) => {
            let name = entry.name;
            if (name === 'oee') name = 'OEE';
            if (name === 'output') name = 'Output';
            if (name === 'availability') name = 'Availability';

            if (name === 'performance' || name === 'quality') return null;

            return (
              <div
                key={index}
                style={{ color: entry.color }}
                className="flex justify-between items-center w-48"
              >
                <span className="font-medium">{name}:</span>
                <span className="font-bold">
                  {entry.value.toLocaleString()}
                  {name === 'Output' ? '' : '%'}
                </span>
              </div>
            );
          })}

          {payload[0] && payload[0].payload.performance && (
            <div className="mt-3 pt-2 border-t border-gray-100 text-xs text-gray-500">
              <div className="flex justify-between w-48">
                <span>Availability:</span>
                <span>{payload[0].payload.availability}%</span>
              </div>
              <div className="flex justify-between w-48">
                <span>Performance:</span>
                <span>{payload[0].payload.performance}%</span>
              </div>
              <div className="flex justify-between w-48">
                <span>Quality:</span>
                <span>{payload[0].payload.quality}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

const renderOutputLabel = (props) => {
  const { x, y, width, value } = props;
  return (
    <text
      x={x + width / 2}
      y={y + 20}
      fill="#fff"
      textAnchor="middle"
      dy={-6}
      fontSize={9}
      fontWeight="bold"
      style={{ textShadow: '0px 1px 2px rgba(0,0,0,0.5)' }}
    >
      {value ? value.toLocaleString() : ''}
    </text>
  );
};

export default function App() {
  const [selectedMonth, setSelectedMonth] = useState('Feb');

  // State initialization with Local Storage check
  const [summaryData, setSummaryData] = useState(() => {
    const saved = localStorage.getItem('oee_dashboard_summary');
    return saved ? JSON.parse(saved) : fullYearStructure;
  });

  const [allDailyData, setAllDailyData] = useState(() => {
    const saved = localStorage.getItem('oee_dashboard_daily');
    return saved ? JSON.parse(saved) : initialAllDailyData;
  });

  const [uploadStatus, setUploadStatus] = useState('idle');
  const [uploadMessage, setUploadMessage] = useState('');
  const fileInputRef = useRef(null);
  const [xlsxLoaded, setXlsxLoaded] = useState(false);

  // Load SheetJS from CDN for Excel parsing
  useEffect(() => {
    const script = document.createElement('script');
    script.src =
      'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    script.async = true;
    script.onload = () => setXlsxLoaded(true);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Save to Local Storage whenever data changes
  useEffect(() => {
    localStorage.setItem('oee_dashboard_summary', JSON.stringify(summaryData));
  }, [summaryData]);

  useEffect(() => {
    localStorage.setItem('oee_dashboard_daily', JSON.stringify(allDailyData));
  }, [allDailyData]);

  const handleResetData = () => {
    if (confirm('คุณต้องการล้างข้อมูลทั้งหมดและกลับไปใช้ค่าเริ่มต้นหรือไม่?')) {
      setSummaryData(fullYearStructure);
      setAllDailyData(initialAllDailyData);
      localStorage.removeItem('oee_dashboard_summary');
      localStorage.removeItem('oee_dashboard_daily');
      setUploadStatus('idle');
      setUploadMessage('ข้อมูลถูกรีเซ็ตเรียบร้อยแล้ว');
    }
  };

  const currentDailyData = useMemo(() => {
    const data = allDailyData[selectedMonth] || [];
    return data.slice(-3); // Show last 3 days
  }, [selectedMonth, allDailyData]);

  const currentMonthStats = useMemo(() => {
    const monthStat = summaryData.find((m) => m.month === selectedMonth);
    return monthStat || { output: 0, oee: 0, target: 90, reject: 0 };
  }, [selectedMonth, summaryData]);

  const averageDailyOEE = useMemo(() => {
    if (currentDailyData.length === 0) return 0;
    return (
      currentDailyData.reduce((acc, curr) => acc + curr.oee, 0) /
      currentDailyData.length
    ).toFixed(2);
  }, [currentDailyData]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadStatus('processing');
    setUploadMessage(`กำลังประมวลผลไฟล์ ${file.name}...`);

    const reader = new FileReader();

    // Handle Excel (.xlsx, .xls)
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      if (!xlsxLoaded || !window.XLSX) {
        setUploadStatus('error');
        setUploadMessage(
          'ระบบอ่าน Excel ยังโหลดไม่เสร็จ กรุณารอสักครู่แล้วลองใหม่'
        );
        return;
      }

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = window.XLSX.read(data, { type: 'array' });

          let updatedSummary = [...summaryData];
          let updatedDaily = { ...allDailyData };
          let foundData = false;

          // Iterate through all sheets
          workbook.SheetNames.forEach((sheetName) => {
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = window.XLSX.utils.sheet_to_json(worksheet, {
              header: 1,
            });

            // Check for Summary Data
            const firstRowStr =
              jsonData[0] && JSON.stringify(jsonData[0])
                ? JSON.stringify(jsonData[0]).toLowerCase()
                : '';

            if (
              sheetName.toLowerCase().includes('summary') ||
              firstRowStr.includes('ttl out put')
            ) {
              const summaryParsed = parseExcelSummary(jsonData);
              if (summaryParsed.length > 0) {
                updatedSummary = mergeSummary(updatedSummary, summaryParsed);
                foundData = true;
              }
            }

            // Check for Daily Data (Sheet name usually contains Month or "OEE")
            if (
              sheetName.toLowerCase().includes('oee') ||
              hasDateColumn(jsonData)
            ) {
              const { parsedData, monthFound } = parseExcelDaily(jsonData);
              if (parsedData.length > 0 && monthFound) {
                updatedDaily[monthFound] = parsedData;
                if (!foundData) setSelectedMonth(monthFound); // Switch to first found month
                foundData = true;
              }
            }
          });

          if (foundData) {
            setSummaryData(updatedSummary);
            setAllDailyData(updatedDaily);
            setUploadStatus('success');
            setUploadMessage('อัปเดตข้อมูลจากไฟล์ Excel เรียบร้อยแล้ว');
          } else {
            throw new Error('ไม่พบข้อมูลที่รู้จักในไฟล์ Excel นี้');
          }
        } catch (error) {
          console.error(error);
          setUploadStatus('error');
          setUploadMessage('เกิดข้อผิดพลาดในการอ่าน Excel: ' + error.message);
        }
      };
      reader.readAsArrayBuffer(file);
    }
    // Handle CSV (.csv) - Legacy support
    else {
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n');
          const headerLine = lines[0] + lines[1] + lines[2];

          if (
            headerLine.includes('TTL Out put') ||
            (headerLine.includes('Month') && headerLine.includes('OEE'))
          ) {
            const newSummary = parseSummaryCSV(lines);
            setSummaryData(newSummary);
            setUploadStatus('success');
            setUploadMessage(
              'อัปเดตข้อมูล "Summary Monthly" (CSV) เรียบร้อยแล้ว'
            );
          } else if (
            headerLine.includes('Date') &&
            headerLine.includes('Machine') &&
            headerLine.includes('OEE')
          ) {
            const { parsedData, monthFound } = parseDailyCSV(lines);
            if (parsedData.length > 0 && monthFound) {
              setAllDailyData((prev) => ({
                ...prev,
                [monthFound]: parsedData,
              }));
              setSelectedMonth(monthFound);
              setUploadStatus('success');
              setUploadMessage(
                `อัปเดตข้อมูลรายวันเดือน ${monthFound} (CSV) เรียบร้อยแล้ว`
              );
            } else {
              throw new Error('ไม่พบข้อมูลวันที่ที่ถูกต้องในไฟล์ CSV');
            }
          } else {
            throw new Error('รูปแบบไฟล์ CSV ไม่ถูกต้อง');
          }
        } catch (error) {
          setUploadStatus('error');
          setUploadMessage('Error: ' + error.message);
        }
      };
      reader.readAsText(file);
    }
  };

  // --- Excel Parsing Logic ---

  const hasDateColumn = (rows) => {
    // Check first few rows for a date-like string or "Date" header
    for (let i = 0; i < Math.min(rows.length, 5); i++) {
      const row = rows[i];
      if (!row) continue;
      // Safer check against undefined/null rows
      const rowStr = JSON.stringify(row);
      if (
        rowStr &&
        (rowStr.toLowerCase().includes('date') ||
          rowStr.match(/\d{4}-\d{2}-\d{2}/))
      )
        return true;
    }
    return false;
  };

  const parseExcelSummary = (rows) => {
    const data = [];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    rows.forEach((row) => {
      if (
        Array.isArray(row) &&
        row.length > 2 &&
        typeof row[0] === 'string' &&
        months.includes(row[0].trim())
      ) {
        const output = parseFloat(row[1]); // Assuming Col 1 is Output
        const oeeRaw = parseFloat(row[2]); // Assuming Col 2 is OEE
        const oee = oeeRaw < 1.5 ? (oeeRaw * 100).toFixed(2) : oeeRaw;

        if (!isNaN(output)) {
          data.push({
            month: row[0].trim(),
            output: output,
            oee: isNaN(oee) ? null : Number(oee),
            target: 90,
            reject: 1.0,
          });
        }
      }
    });
    return data;
  };

  const mergeSummary = (current, newItems) => {
    return current.map((m) => {
      const found = newItems.find((d) => d.month === m.month);
      return found ? { ...m, ...found } : m;
    });
  };

  const parseExcelDaily = (rows) => {
    const data = [];
    let detectedMonth = null;
    let headerRowIndex = -1;

    // Find header row to identify column indices
    for (let i = 0; i < rows.length; i++) {
      if (
        Array.isArray(rows[i]) &&
        (rows[i].includes('Date') || rows[i].includes('Machine'))
      ) {
        headerRowIndex = i;
        break;
      }
    }

    if (headerRowIndex === -1) return { parsedData: [], monthFound: null };

    const headersRaw = rows[headerRowIndex];
    const headers = Array.from(headersRaw || []).map((h) =>
      h !== null && h !== undefined ? String(h).toLowerCase() : ''
    );

    const dateIdx = headers.findIndex((h) => h && h.includes('date'));
    const outputIdx = headers.findIndex(
      (h) => h && (h.includes('total') || h.includes('out put'))
    );
    const oeeIdx = headers.findIndex((h) => h === 'oee');

    const availIdx = headers.findIndex((h) => h && h.includes('avail'));
    const perfIdx = headers.findIndex((h) => h && h.includes('perform'));
    const qualIdx = headers.findIndex((h) => h && h.includes('qual'));

    for (let i = headerRowIndex + 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || !row[dateIdx]) continue;

      let dateStr = row[dateIdx];
      if (typeof dateStr === 'number') {
        const jsDate = new Date(Math.round((dateStr - 25569) * 86400 * 1000));
        const year = jsDate.getFullYear();
        const month = String(jsDate.getMonth() + 1).padStart(2, '0');
        const day = String(jsDate.getDate()).padStart(2, '0');
        dateStr = `${year}-${month}-${day}`;
      }

      if (typeof dateStr === 'string' && dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        if (!detectedMonth) {
          const d = new Date(dateStr);
          detectedMonth = getMonthName(d.getMonth());
        }

        const output = parseInt(row[outputIdx]);
        let oee = parseFloat(row[oeeIdx]);

        if (isNaN(oee) && row.length > 12) oee = parseFloat(row[12]);
        if (oee < 1.5) oee = oee * 100;

        let avail =
          availIdx !== -1 && row[availIdx] ? parseFloat(row[availIdx]) : 95.0;
        let perf =
          perfIdx !== -1 && row[perfIdx] ? parseFloat(row[perfIdx]) : 99.0;
        let qual =
          qualIdx !== -1 && row[qualIdx] ? parseFloat(row[qualIdx]) : 99.0;

        if (avail < 1.5) avail *= 100;
        if (perf < 1.5) perf *= 100;
        if (qual < 1.5) qual *= 100;

        if (!isNaN(output) && !isNaN(oee)) {
          data.push({
            date: dateStr,
            output: output,
            oee: Number(oee.toFixed(2)),
            availability: Number(avail.toFixed(2)),
            performance: Number(perf.toFixed(2)),
            quality: Number(qual.toFixed(2)),
          });
        }
      }
    }

    data.sort((a, b) => new Date(a.date) - new Date(b.date));
    return { parsedData: data, monthFound: detectedMonth };
  };

  // --- CSV Parsing Logic (Legacy) ---
  const parseSummaryCSV = (lines) => {
    const data = [];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    lines.forEach((line) => {
      const cols = line.split(',');
      if (cols.length > 5 && months.includes(cols[0].trim())) {
        const output = parseFloat(cols[1].replace(/,/g, ''));
        const oeeRaw = parseFloat(cols[2]);
        const oee = oeeRaw < 1.5 ? (oeeRaw * 100).toFixed(2) : oeeRaw;
        data.push({
          month: cols[0].trim(),
          output: isNaN(output) ? null : output,
          oee: isNaN(oee) ? null : Number(oee),
          target: 90,
          reject: 1.0,
        });
      }
    });
    return mergeSummary(fullYearStructure, data);
  };

  const parseDailyCSV = (lines) => {
    const data = [];
    let detectedMonth = null;
    lines.forEach((line) => {
      const cols = line.split(',');
      if (cols.length > 10 && cols[0].match(/^\d{4}-\d{2}-\d{2}$/)) {
        const dateStr = cols[0];
        if (!detectedMonth)
          detectedMonth = getMonthName(new Date(dateStr).getMonth());
        const output = parseInt(cols[4]);
        let oee = parseFloat(cols[12]);
        let avail = parseFloat(cols[9]);
        let perf = parseFloat(cols[10]);
        let qual = parseFloat(cols[11]);
        if (oee < 1.5) oee = oee * 100;
        if (avail < 1.5) avail = avail * 100;
        if (perf < 1.5) perf = perf * 100;
        if (qual < 1.5) qual = qual * 100;
        if (!isNaN(output) && !isNaN(oee)) {
          data.push({
            date: dateStr,
            output: output,
            oee: Number(oee.toFixed(2)),
            availability: Number(avail.toFixed(2)),
            performance: Number(perf.toFixed(2)),
            quality: Number(qual.toFixed(2)),
          });
        }
      }
    });
    data.sort((a, b) => new Date(a.date) - new Date(b.date));
    return { parsedData: data, monthFound: detectedMonth };
  };

  const formatNumber = (num) => {
    return num ? num.toLocaleString() : '-';
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Factory className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Production Dashboard
              </h1>
              <p className="text-sm text-gray-500">Solero Plating Division</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 w-full sm:w-auto justify-end">
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-32 p-2.5 pr-8 shadow-sm font-medium"
              >
                {[
                  'Jan',
                  'Feb',
                  'Mar',
                  'Apr',
                  'May',
                  'Jun',
                  'Jul',
                  'Aug',
                  'Sep',
                  'Oct',
                  'Nov',
                  'Dec',
                ].map((m) => (
                  <option key={m} value={m}>
                    {m}-26
                  </option>
                ))}
              </select>
              <Calendar className="absolute right-2 top-2.5 h-4 w-4 text-gray-500 pointer-events-none" />
            </div>
            <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
              <Settings size={18} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* OEE Score */}
          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-600 transition hover:shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Monthly OEE</p>
                <h3 className="text-3xl font-bold text-gray-800 mt-1">
                  {currentMonthStats.oee ? currentMonthStats.oee + '%' : '-'}
                </h3>
              </div>
              <div
                className={`p-2 rounded-full ${
                  currentMonthStats.oee >= currentMonthStats.target
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Target: {currentMonthStats.target}%
            </div>
          </div>

          {/* Total Output */}
          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-indigo-600 transition hover:shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Output
                </p>
                <h3 className="text-3xl font-bold text-gray-800 mt-1">
                  {formatNumber(currentMonthStats.output)}
                </h3>
              </div>
              <div className="p-2 rounded-full bg-indigo-100 text-indigo-600">
                <Factory size={20} />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">PCs.</div>
          </div>

          {/* Reject Rate */}
          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-orange-500 transition hover:shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">% Reject</p>
                <h3 className="text-3xl font-bold text-gray-800 mt-1">
                  {currentMonthStats.reject !== null
                    ? currentMonthStats.reject + '%'
                    : '-'}
                </h3>
              </div>
              <div className="p-2 rounded-full bg-orange-100 text-orange-600">
                <AlertCircle size={20} />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">Target: &lt; 1.0%</div>
          </div>

          {/* Status */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-sm p-5 text-white transition hover:shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-300">
                  System Status
                </p>
                <h3 className="text-xl font-bold mt-1">Normal</h3>
              </div>
              <CheckCircle size={20} className="text-green-400" />
            </div>
            <p className="mt-4 text-xs text-slate-400">Excel Support Enabled</p>
          </div>
        </div>

        {/* Main Chart Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Trend Chart (Summary Data) - Takes up 2/3 width */}
          <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-indigo-600" />
              Monthly Performance Trend (2026)
            </h2>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={summaryData}
                  margin={{ top: 20, right: 10, left: 0, bottom: 0 }}
                >
                  {/* Gradients */}
                  <defs>
                    <linearGradient
                      id="colorOutputBar"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#1e3a8a" stopOpacity={1} />
                      <stop
                        offset="95%"
                        stopColor="#3b82f6"
                        stopOpacity={0.8}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4b5563', fontSize: 12 }}
                  />

                  {/* Left Axis: OEE % */}
                  <YAxis
                    yAxisId="left"
                    orientation="left"
                    domain={[80, 100]}
                    hide={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4b5563', fontSize: 12 }}
                    unit="%"
                  />

                  {/* Right Axis: Output (Integer) */}
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 'auto']}
                    hide={true}
                  />

                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ paddingTop: '20px' }}
                    iconType="circle"
                  />

                  {/* Target Line */}
                  <ReferenceLine
                    y={90}
                    yAxisId="left"
                    stroke="#ef4444"
                    strokeDasharray="3 3"
                    label={{
                      position: 'insideTopRight',
                      value: 'Target 90%',
                      fill: '#ef4444',
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  />

                  {/* Output Bar - Dark Blue Gradient with Labels */}
                  <Bar
                    yAxisId="right"
                    dataKey="output"
                    name="Output"
                    fill="url(#colorOutputBar)"
                    radius={[4, 4, 0, 0]}
                    barSize={45}
                  >
                    <LabelList dataKey="output" content={renderOutputLabel} />
                  </Bar>

                  {/* OEE Line - Gold/Orange with Shadow and Labels */}
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="oee"
                    name="OEE"
                    stroke="#f59e0b"
                    strokeWidth={4}
                    dot={{
                      r: 6,
                      fill: '#fff',
                      stroke: '#f59e0b',
                      strokeWidth: 3,
                    }}
                    activeDot={{ r: 8, stroke: '#f59e0b', strokeWidth: 2 }}
                    filter="drop-shadow(0px 2px 4px rgba(245, 158, 11, 0.5))"
                  >
                    <LabelList
                      dataKey="oee"
                      position="top"
                      offset={10}
                      fill="#d97706"
                      fontSize={12}
                      fontWeight="bold"
                      formatter={(val) => val + '%'}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Daily Breakdown (OEE Feb-26) - Takes up 1/3 width */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center justify-between">
              <div className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-green-600" />
                Daily OEE ({selectedMonth})
              </div>
              <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                Last 3 Days
              </span>
            </h2>
            <div className="h-96 w-full">
              {currentDailyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={currentDailyData}
                    margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="colorOeeStock"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f0f0f0"
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={(str) => str.slice(-2)}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#6b7280' }}
                      interval={0}
                    />

                    {/* Left Axis: OEE % (Target 100% max) */}
                    <YAxis
                      yAxisId="left"
                      domain={['auto', 100]}
                      hide={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#6b7280' }}
                      tickCount={5}
                    />

                    {/* Right Axis: Output (Volume style - scaled to sit at bottom) */}
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 'dataMax * 4']}
                      hide={true}
                    />

                    <Tooltip content={<CustomTooltip />} />

                    {/* Target & Max Lines */}
                    <ReferenceLine
                      yAxisId="left"
                      y={100}
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                      label={{
                        position: 'right',
                        value: '100%',
                        fill: '#cbd5e1',
                        fontSize: 10,
                      }}
                    />
                    <ReferenceLine
                      yAxisId="left"
                      y={90}
                      stroke="#ef4444"
                      strokeDasharray="3 3"
                      label={{
                        position: 'insideBottomRight',
                        value: 'Target ≥ 90%',
                        fill: '#ef4444',
                        fontSize: 10,
                      }}
                    />

                    {/* Output as Volume Bars at Bottom */}
                    <Bar
                      yAxisId="right"
                      dataKey="output"
                      fill="#94a3b8"
                      opacity={0.5}
                      barSize={20}
                    />

                    {/* OEE as Area/Line Chart (Stock Style) */}
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="oee"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorOeeStock)"
                      activeDot={{
                        r: 6,
                        stroke: '#10b981',
                        strokeWidth: 2,
                        fill: 'white',
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                  <FileSpreadsheet className="h-12 w-12 mb-3 opacity-30" />
                  <p className="font-medium">No Data for {selectedMonth}</p>
                  <p className="text-xs mt-1">
                    Upload Excel/CSV to view daily stats
                  </p>
                </div>
              )}
            </div>
            <div className="mt-4 text-xs text-gray-500 flex justify-between items-center px-2">
              <span className="flex items-center">
                <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>{' '}
                OEE %
              </span>
              <span className="flex items-center">
                <span className="w-3 h-3 bg-slate-400 rounded-full mr-2"></span>{' '}
                Output Volume
              </span>
            </div>
          </div>
        </div>

        {/* Single Smart Upload Section with Reset */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <RefreshCw className="mr-2 h-5 w-5 text-gray-500" />
              Update Data (Smart Upload)
            </h2>

            <div
              className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition-colors 
                                ${
                                  uploadStatus === 'success'
                                    ? 'border-green-300 bg-green-50'
                                    : uploadStatus === 'error'
                                    ? 'border-red-300 bg-red-50'
                                    : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                }`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload({ target: { files: e.dataTransfer.files } });
              }}
            >
              {uploadStatus === 'idle' && (
                <>
                  <FileSpreadsheet className="h-12 w-12 text-gray-400 mb-3" />
                  <p className="text-base font-medium text-gray-700 mb-1">
                    Drag and drop your Excel or CSV file here
                  </p>
                  <p className="text-sm text-gray-500 mb-4 text-center max-w-md">
                    รองรับไฟล์ <strong>.xlsx, .xls, .csv</strong> (ทุกชีต)
                    <br />
                    (ระบบจะบันทึกข้อมูลล่าสุดไว้ในเครื่องนี้อัตโนมัติ)
                  </p>
                  <label className="cursor-pointer bg-blue-600 px-6 py-2 rounded-md shadow text-sm font-medium text-white hover:bg-blue-700 focus:outline-none transition-colors">
                    <span>Browse Files</span>
                    <input
                      type="file"
                      className="hidden"
                      accept=".csv,.txt,.xlsx,.xls"
                      onChange={handleFileUpload}
                      ref={fileInputRef}
                    />
                  </label>
                </>
              )}

              {uploadStatus === 'processing' && (
                <div className="flex flex-col items-center animate-pulse">
                  <RefreshCw className="h-10 w-10 text-blue-500 animate-spin mb-3" />
                  <p className="text-gray-600">{uploadMessage}</p>
                </div>
              )}

              {uploadStatus === 'success' && (
                <div className="flex flex-col items-center">
                  <FileCheck className="h-12 w-12 text-green-500 mb-3" />
                  <p className="text-green-700 font-medium mb-4">
                    {uploadMessage}
                  </p>
                  <button
                    onClick={() => {
                      setUploadStatus('idle');
                      setUploadMessage('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-sm text-green-600 hover:text-green-800 underline"
                  >
                    Upload another file
                  </button>
                </div>
              )}

              {uploadStatus === 'error' && (
                <div className="flex flex-col items-center">
                  <AlertTriangle className="h-12 w-12 text-red-500 mb-3" />
                  <p className="text-red-700 font-medium mb-4">
                    {uploadMessage}
                  </p>
                  <button
                    onClick={() => {
                      setUploadStatus('idle');
                      setUploadMessage('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-sm text-red-600 hover:text-red-800 underline"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="w-full md:w-1/4 flex flex-col justify-end">
            <button
              onClick={handleResetData}
              className="w-full flex items-center justify-center space-x-2 bg-white border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 hover:text-red-600 transition-colors"
            >
              <Trash2 size={18} />
              <span>Reset All Data</span>
            </button>
            <p className="text-xs text-gray-400 mt-2 text-center">
              ล้างข้อมูลที่จำไว้ทั้งหมดแล้วเริ่มใหม่
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
