import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Award, 
  Flame, 
  Plus, 
  Trash2, 
  Download, 
  UploadCloud, 
  TrendingUp, 
  Sparkles, 
  FileSpreadsheet, 
  Info, 
  Check, 
  Settings, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  Activity,
  BookOpen,
  Trophy,
  Medal,
  Crown,
  Lock,
  Key
} from 'lucide-react';
import { StepRecord, ActiveTab, CalendarDay, ModalState } from './types';
import { RainbowProgress } from './components/RainbowProgress';
import { DashboardGauge } from './components/DashboardGauge';
import { TrendChart } from './components/TrendChart';
import { CustomModal } from './components/CustomModal';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';

// Mock data corresponding to real screenshots for demonstration
const formatDateLocal = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseDateLocal = (str: string): Date => {
  const [yr, mo, dy] = str.split("-").map(Number);
  return new Date(yr, mo - 1, dy, 12, 0, 0);
};

const INITIAL_IMAGE_MOCK_DATA: StepRecord = {
  "2026-05-01": 11500, "2026-05-02": 13000, "2026-05-03": 8900, "2026-05-04": 4200, "2026-05-05": 12000,
  "2026-05-06": 11500, "2026-05-07": 10400, "2026-05-08": 12500, "2026-05-09": 6800, "2026-05-10": 11000,
  "2026-05-11": 13200, "2026-05-12": 14000, "2026-05-13": 11200, "2026-05-14": 12300, "2026-05-15": 10900,
  "2026-05-16": 3200,  "2026-05-17": 10500, "2026-05-18": 11800, "2026-05-19": 10300, "2026-05-20": 12000,
  "2026-05-21": 14200, "2026-05-22": 11300, "2026-05-23": 4800,  "2026-05-24": 3100,  "2026-05-25": 11800,
  "2026-05-26": 7200,  "2026-05-27": 10000,
  
  "2026-04-06": 4500, "2026-04-07": 5200, "2026-04-08": 11000, "2026-04-09": 10500, "2026-04-10": 3900,
  "2026-04-11": 11800, "2026-04-12": 10200, "2026-04-13": 11000, "2026-04-14": 5600, "2026-04-15": 12500,
  "2026-04-16": 11200, "2026-04-17": 11900, "2026-04-18": 2800, "2026-04-19": 10500, "2026-04-20": 12300,
  "2026-04-21": 10800, "2026-04-22": 11400, "2026-04-23": 13200, "2026-04-24": 12800, "2026-04-25": 9200,
  "2026-04-26": 11600, "2026-04-27": 12100, "2026-04-28": 11400, "2026-04-29": 8500, "2026-04-30": 3100
};

export default function App() {
  // Local storage steps state
  const [stepRecords, setStepRecords] = useState<StepRecord>(() => {
    try {
      const localData = localStorage.getItem('stepRecords_react_concentric');
      return localData ? JSON.parse(localData) : {};
    } catch {
      return {};
    }
  });

  const [targetSteps, setTargetSteps] = useState<number>(() => {
    try {
      const localTarget = localStorage.getItem('stepTarget_react_concentric');
      if (localTarget) {
        const parsed = parseInt(localTarget, 10);
        // If it was the old default of 10000, or parsed is invalid, use 6000. Otherwise use the saved target.
        return (parsed === 10000 || isNaN(parsed)) ? 6000 : parsed;
      }
      return 6000;
    } catch {
      return 6000;
    }
  });

  const [dateInput, setDateInput] = useState<string>(() => formatDateLocal(new Date()));
  const [stepsInput, setStepsInput] = useState<string>('');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // User custom Gemini API key state & visibility
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem("user_gemini_api_key") || "";
  });
  const [showApiKeyInput, setShowApiKeyInput] = useState<boolean>(() => {
    return !localStorage.getItem("user_gemini_api_key");
  });

  useEffect(() => {
    localStorage.setItem("user_gemini_api_key", userApiKey);
  }, [userApiKey]);

  // Gemini state handling
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPasteZoneFocused, setIsPasteZoneFocused] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [chartRange, setChartRange] = useState<number>(7);

  // Month navigation view state (starts at current month)
  const [viewDate, setViewDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const dropzoneRef = useRef<HTMLDivElement>(null);

  // Custom modal messages
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    type: 'alert',
    title: '',
    message: '',
    onConfirm: null
  });

  const showAlert = (title: string, message: string) => {
    setModal({ isOpen: true, type: 'alert', title, message, onConfirm: null });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setModal({ isOpen: true, type: 'confirm', title, message, onConfirm });
  };

  const showWarning = (title: string, message: string, onConfirm: () => void) => {
    setModal({ isOpen: true, type: 'warning', title, message, onConfirm });
  };

  const triggerCelebration = () => {
    const duration = 2 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  // Sync state modifications to Local Storage
  useEffect(() => {
    localStorage.setItem('stepRecords_react_concentric', JSON.stringify(stepRecords));
  }, [stepRecords]);

  useEffect(() => {
    localStorage.setItem('stepTarget_react_concentric', String(targetSteps));
  }, [targetSteps]);

  // Handle selected date change & populate steps if present
  const handleDateChange = (newDate: string) => {
    setDateInput(newDate);
    if (stepRecords[newDate] !== undefined) {
      setStepsInput(String(stepRecords[newDate]));
    } else {
      setStepsInput('');
    }
  };

  const handlePrevDay = () => {
    const current = parseDateLocal(dateInput);
    if (!isNaN(current.getTime())) {
      current.setDate(current.getDate() - 1);
      handleDateChange(formatDateLocal(current));
    }
  };

  const handleNextDay = () => {
    const current = parseDateLocal(dateInput);
    if (!isNaN(current.getTime())) {
      current.setDate(current.getDate() + 1);
      handleDateChange(formatDateLocal(current));
    }
  };

  const quickAddSteps = (val: number) => {
    setStepsInput(prev => {
      const parsed = parseInt(prev, 10) || 0;
      return String(parsed + val);
    });
  };

  const setToTarget = () => {
    setStepsInput(String(targetSteps));
  };

  const handleSave = () => {
    if (!dateInput) {
      showAlert('提示', '請先選擇日期！');
      return;
    }
    const steps = parseInt(stepsInput, 10);
    if (isNaN(steps) || steps < 0) {
      showAlert('輸入錯誤', '請輸入正確的步數數字！');
      return;
    }

    setStepRecords(prev => ({
      ...prev,
      [dateInput]: steps
    }));

    if (steps >= targetSteps) {
      triggerCelebration();
      showAlert('🎉 達成目標！太棒了', `恭喜您在 ${dateInput} 達成了目標步數 ${targetSteps.toLocaleString()} 步！\n目前記錄為 ${steps.toLocaleString()} 步，繼續保持！`);
    } else {
      showAlert('儲存成功', `已儲存 ${dateInput} 紀錄為 ${steps.toLocaleString()} 步！`);
    }
  };

  const handleDelete = (dateStr: string) => {
    showConfirm('刪除紀錄', `確定要刪除 ${dateStr} 的健走紀錄嗎？`, () => {
      setStepRecords(prev => {
        const copy = { ...prev };
        delete copy[dateStr];
        return copy;
      });
    });
  };

  const handleClearAll = () => {
    showWarning(
      '危險操作警告', 
      '警告！這將會永久清除此瀏覽器存放的所有歷史健走紀錄，且無法復原。確定要繼續格式化嗎？', 
      () => {
        setStepRecords({});
        localStorage.removeItem('stepRecords_react_concentric');
        showAlert('清理成功', '已清空所有本機健走紀錄。');
      }
    );
  };

  const handleLoadMock = () => {
    showConfirm(
      '載入模擬資料', 
      '這會覆蓋當前資料並自動載入與圖片一致的歷史運動資料，便於展示月曆分析。確定載入嗎？', 
      () => {
        setStepRecords(INITIAL_IMAGE_MOCK_DATA);
        setDateInput("2026-05-26");
        setStepsInput("7200");
        showAlert('載入成功', '已成功匯入模擬連續健走打卡資料！');
      }
    );
  };

  // Backoff retry algorithm for resilient endpoint communication
  const fetchWithBackoff = async (url: string, options: RequestInit, maxRetries = 3) => {
    let delay = 1000;
    for (let idx = 0; idx < maxRetries; idx++) {
      try {
        const response = await fetch(url, options);
        if (response.ok) return response;
        throw new Error(`Server returned HTTP ${response.status}`);
      } catch (err) {
        if (idx === maxRetries - 1) throw err;
      }
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 1.5;
    }
    throw new Error("伺服器回應超時，請稍後再試！");
  };

  // Call full stack express endpoint for processing images via base64 encoded streams
  const processImageWithGemini = (file: File) => {
    if (!file) return;
    if (!userApiKey || userApiKey.trim() === "") {
      showAlert(
        "🔑 請先設定您的 Gemini API 金鑰 (API Key)",
        "本小工具已切換為「金鑰自備 / 隱私安全」模式。請在下方「客製化 Gemini API 金鑰設定」輸入框，貼上或填入您的 Gemini API 金鑰 (API Key)，即可即時解鎖並使用計步截圖 AI 辨識功能！"
      );
      return;
    }
    setIsProcessing(true);
    setProcessingStatus("📷 正在讀取圖片像素與編碼資料...");
    
    // Create preview url
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        setProcessingStatus("🧠 正在與後端 Gemini 3.5-flash 連線分析運動資料...");
        const rawResult = e.target?.result as string;
        if (!rawResult) throw new Error("File reading failed.");
        
        const base64Data = rawResult.split(',')[1];
        const mimeType = file.type;

        const response = await fetchWithBackoff("/api/analyze-steps", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            image: base64Data, 
            mimeType: mimeType,
            userApiKey: userApiKey 
          })
        });

        const data = await response.json();
        if (data && typeof data.steps === 'number') {
          if (data.steps === -1) {
            showAlert(
              '⚠️ 無法辨識截圖數據',
              `分析依據：${data.reason || "系統在該相片中無法找出清晰的運動步數或日期標記。"}\n\n提醒：為了保障您的運動歷史精準度，系統絕對不會自動「生成」、「編寫」或「捏造」虛假數據。請挑選其他清晰、字體完整的運動截圖重新貼上，或使用下方手動輸入。`
            );
            return;
          }

          // Parse and sanitize date format
          const rawDate = data.date ? data.date.trim() : "";
          let finalDate = rawDate.replace(/[\/\.]/g, '-');
          let hasDefaultedDate = false;

          if (!finalDate) {
            const todayStr = formatDateLocal(new Date());
            finalDate = todayStr;
            hasDefaultedDate = true;
          }
          
          setDateInput(finalDate);
          setStepsInput(String(data.steps));
          setStepRecords(prev => ({ 
            ...prev, 
            [finalDate]: data.steps 
          }));

          const isAchieved = data.steps >= targetSteps;
          if (isAchieved) {
            triggerCelebration();
            showAlert(
              '🎉 Gemini 辨識 & 達成目標！', 
              `已成功從您的相片底層提取出真實數據：\n\n📅 記錄日期：${finalDate}${hasDefaultedDate ? ' (相片未標示明確日期，已自動匹配為今日)' : ''}\n🚶 實測步數：${data.steps.toLocaleString()} 步\n\n恭喜您已達成了今日目標計畫 ${targetSteps.toLocaleString()} 步！已綻放彩虹進度環！`
            );
          } else {
            showAlert(
              '🎉 Gemini 智慧辨識成果', 
              `已成功從您的相片底層提取出真實數據：\n\n📅 記錄日期：${finalDate}${hasDefaultedDate ? ' (相片未標示明確日期，已自動匹配為今日)' : ''}\n🚶 實測步數：${data.steps.toLocaleString()} 步\n\n(此數據已經同步儲存至下方日曆打卡牆中！)`
            );
          }
        } else if (data.error) {
          throw new Error(data.error);
        } else {
          throw new Error("無法從模型中提取預期之 steps 與 date 欄位。");
        }

      } catch (error: any) {
        console.error("OCR Image error:", error);
        showAlert(
          "影像辨識失敗", 
          `出錯詳情：${error.message || "未知伺服器錯誤"}\n\n請確認圖片為正常的運動步數截圖且光線清晰。`
        );
      } finally {
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      showAlert("讀檔錯誤", "本機照片讀取失敗。");
      setIsProcessing(false);
    };

    reader.readAsDataURL(file);
  };

  // Clipboard event binding handler (Ctrl + V)
  const handlePasteEvent = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const items = event.clipboardData?.items;
    let foundImg = false;
    if (items) {
      for (let idx = 0; idx < items.length; idx++) {
        if (items[idx].type.indexOf('image') !== -1) {
          const file = items[idx].getAsFile();
          if (file) {
            processImageWithGemini(file);
            foundImg = true;
            break;
          }
        }
      }
    }
    if (!foundImg) {
      showAlert("貼上失敗", "剪貼簿內並無圖片資料！請先在穿戴裝置/手機App截圖並複製後再次貼上。");
    }
  };

  // Global window listener fallback to allow ease of capture paste when active inputs are blurred
  useEffect(() => {
    const handleGlobalPaste = (event: ClipboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA') {
        return; // Avoid intercepting native text field inputs
      }
      const items = event.clipboardData?.items;
      if (items) {
        for (let idx = 0; idx < items.length; idx++) {
          if (items[idx].type.indexOf('image') !== -1) {
            const file = items[idx].getAsFile();
            if (file) {
              processImageWithGemini(file);
              event.preventDefault();
              break;
            }
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => {
      window.removeEventListener('paste', handleGlobalPaste);
    };
  }, [stepRecords, userApiKey]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageWithGemini(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (files && files[0] && files[0].type.indexOf('image') !== -1) {
      processImageWithGemini(files[0]);
    }
  };

  // Handle month switches for the double layout
  const handlePrevMonthClick = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonthClick = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleTodayMonthClick = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  // Overall statistics summaries
  const statsSummary = useMemo(() => {
    const currentMonthPrefix = formatDateLocal(new Date()).slice(0, 7);
    let total = 0;
    let count = 0;
    let achievedCount = 0;
    
    Object.entries(stepRecords).forEach(([date, steps]) => {
      const stepsVal = Number(steps) || 0;
      if (date.startsWith(currentMonthPrefix)) {
        total += stepsVal;
        count++;
        if (stepsVal >= targetSteps) achievedCount++;
      }
    });

    return {
      total,
      average: count > 0 ? Math.round(total / count) : 0,
      achievedCount,
      count
    };
  }, [stepRecords, targetSteps]);

  // Cumulative total days meeting the goal
  const cumulativeAchievedDays = useMemo(() => {
    let count = 0;
    Object.values(stepRecords).forEach(steps => {
      const stepsValue = Number(steps) || 0;
      if (stepsValue >= targetSteps) {
        count++;
      }
    });
    return count;
  }, [stepRecords, targetSteps]);

  // Current active consecutive walking streak ending on the selected date
  const currentStreak = useMemo(() => {
    if (!dateInput) return 0;

    const runningDate = parseDateLocal(dateInput);
    let streak = 0;

    while (true) {
      const dStr = formatDateLocal(runningDate);
      const steps = stepRecords[dStr] || 0;
      if (steps >= targetSteps) {
        streak++;
        runningDate.setDate(runningDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [stepRecords, targetSteps, dateInput]);

  // Longest historical consecutive streak
  const longestStreak = useMemo(() => {
    const achievedDates = Object.keys(stepRecords).filter(dateStr => {
      const steps = stepRecords[dateStr] || 0;
      return steps >= targetSteps;
    });

    if (achievedDates.length === 0) return 0;

    achievedDates.sort((a, b) => parseDateLocal(a).getTime() - parseDateLocal(b).getTime());

    let maxStreak = 0;
    let currentRun = 0;
    let prevDate: Date | null = null;

    achievedDates.forEach(dateStr => {
      const currentDate = parseDateLocal(dateStr);
      if (prevDate === null) {
        currentRun = 1;
      } else {
        const diffTime = currentDate.getTime() - prevDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          currentRun++;
        } else if (diffDays > 0) {
          maxStreak = Math.max(maxStreak, currentRun);
          currentRun = 1;
        }
      }
      prevDate = currentDate;
    });

    maxStreak = Math.max(maxStreak, currentRun);
    return maxStreak;
  }, [stepRecords, targetSteps]);

  // Dynamic streak slogan based on target steps and consecutives
  const streakSlogan = useMemo(() => {
    if (currentStreak === 0) {
      return "";
    }
    return `🔥 連續達標 ${currentStreak} 天`;
  }, [currentStreak]);

  // JSON exporter backups
  const exportBackup = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stepRecords, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `健步小工具系統備份_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch {
      showAlert('備份失敗', '資料匯出發生未知異常。');
    }
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (typeof parsed === 'object' && parsed !== null) {
          setStepRecords(prev => ({
            ...prev,
            ...parsed
          }));
          showAlert('匯入成功', '🎉 資料庫備份還原成功！已成功合併現有資料。');
        } else {
          showAlert('格式錯誤', '檔案內容結構不符預期，請挑選原匯出備份 JSON 檔。');
        }
      } catch {
        showAlert('解析錯誤', '無法正確讀取 JSON 符號，檔案可能已損壞。');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Clean input reference
  };

  // CSV table formatter exporter
  const exportToCSV = () => {
    const sorted = Object.keys(stepRecords).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    if (sorted.length === 0) {
      showAlert('匯出失敗', '目前沒有任何資料紀錄可以匯出！');
      return;
    }

    let csvContent = "\uFEFF日期,步數,是否達標,目標額度\r\n";
    sorted.forEach(date => {
      const steps = stepRecords[date];
      csvContent += `${date},${steps},${steps >= targetSteps ? "是" : "否"},${targetSteps}\r\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `健步每日步數資料報表_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Concentric calendar date generator: Starting strictly on Monday
  const getMonthCalendarDays = (year: number, month: number) => {
    const firstDayIdx = new Date(year, month, 1).getDay();
    // Monday first conversion
    const mondayStartIdx = firstDayIdx === 0 ? 6 : firstDayIdx - 1;
    const totalDays = new Date(year, month + 1, 0).getDate();
    const days: CalendarDay[] = [];

    // Fill offset indices
    for (let idx = 0; idx < mondayStartIdx; idx++) {
      days.push({ empty: true });
    }

    // Fill days
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        day: d,
        dateStr,
        steps: stepRecords[dateStr]
      });
    }

    return days;
  };

  const todayStatus = useMemo(() => {
    const steps = stepRecords[dateInput] || 0;
    return {
      steps
    };
  }, [stepRecords, dateInput]);

  const formattedSelectedChineseDate = useMemo(() => {
    if (!dateInput) return '';
    try {
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return dateInput;
      return `${d.getFullYear()} 年 ${String(d.getMonth() + 1).padStart(2, '0')} 月 ${String(d.getDate()).padStart(2, '0')} 日`;
    } catch {
      return dateInput;
    }
  }, [dateInput]);

  const doubleMonthData = useMemo(() => {
    const currentYear = viewDate.getFullYear();
    const currentMonth = viewDate.getMonth();
    const currentCalendarDays = getMonthCalendarDays(currentYear, currentMonth);

    return {
      currentYear,
      currentMonth,
      currentCalendarDays
    };
  }, [viewDate, stepRecords]);

  return (
    <div className="flex h-screen w-screen bg-slate-50 dark:bg-zinc-950 font-sans text-slate-900 dark:text-zinc-100 overflow-hidden" id="app-viewport-root">
      
      {/* ========================================================================= */}
      {/* Main Content Workspace Stack                                              */}
      {/* ========================================================================= */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden" id="main-content-stack">
        
        {/* Dynamic header navigation bar */}
        <header className="h-16 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-850 px-6 flex items-center justify-between shrink-0" id="main-content-header">
          <div className="flex items-center gap-3">
            {/* Show tiny brand title on screens larger than mobile */}
            <h1 className="text-sm md:text-base font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              智慧步數健走紀錄小工具 <span className="text-[10px] bg-blue-100 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-bold rounded px-1.5 py-0.5 font-mono">v1.1</span>
            </h1>
          </div>
        </header>

        {/* Scrolling operational dashboard grid */}
        <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-zinc-950 space-y-6" id="scrolling-main-body">
          
          <div className="max-w-3xl mx-auto space-y-6">

            {/* Step 1: Real-time progress dashboard nested inside styled neon header pane */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 dark:bg-zinc-850 px-5 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-xs font-black text-slate-700 dark:text-zinc-300 flex items-center gap-2 tracking-wide uppercase">
                  <span className="flex items-center justify-center w-5 h-5 rounded bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold">01</span>
                  {dateInput === formatDateLocal(new Date()) ? "今日" : `${dateInput}`} 運動目標與連續達標統計
                </h2>
                <button 
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 font-bold flex items-center gap-1 transition-all"
                >
                  <Settings className="w-3.5 h-3.5" /> 更改目標額度
                </button>
              </div>

              {/* Dynamic configs dropdown settings block */}
              {showSettings && (
                <div className="p-5 border-b border-slate-100 dark:border-zinc-800/60 bg-slate-50/50 dark:bg-zinc-950/40 flex flex-col gap-4 animate-fadeIn" id="inline-settings-container">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-500 dark:text-zinc-400" htmlFor="targetStepsInputInline">每日目標步數</label>
                      <input 
                        id="targetStepsInputInline"
                        type="number" 
                        value={targetSteps} 
                        onChange={(e) => setTargetSteps(parseInt(e.target.value, 10) || 6000)} 
                        className="w-full text-sm bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono" 
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <button 
                        type="button" 
                        onClick={handleLoadMock} 
                        className="p-3 border border-dashed border-slate-350 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 text-xs font-bold rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-all active:scale-95 shadow-sm"
                      >
                        載入 2 個月份大卡模擬資料
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Large summary dynamic dashboard */}
              <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-b-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-inner">
                <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 opacity-10">
                  <Flame className="w-48 h-48" />
                </div>
                <div className="relative z-10 flex flex-col gap-4 flex-1 w-full">
                  <div className="flex justify-between items-center gap-2">
                    <span className="bg-white/20 backdrop-blur-md text-white font-bold text-[11px] px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                      <Award className="w-3.5 h-3.5 text-yellow-300" />
                      {dateInput === formatDateLocal(new Date()) ? "今日" : `${dateInput}`} 健走進度
                    </span>
                    {currentStreak > 0 && (
                      <span className="bg-orange-500 text-white font-black text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 shadow-lg animate-pulse">
                        <Flame className="w-4 h-4 fill-current" />
                        連續達標 {currentStreak} 天！
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black tracking-tight font-sans">
                        {todayStatus.steps.toLocaleString()}
                      </span>
                      <span className="text-emerald-100/80 font-bold text-sm">
                        / {targetSteps.toLocaleString()} 步
                      </span>
                    </div>
                    <div className="text-xs text-emerald-100/90 mt-2 font-medium leading-relaxed flex flex-col gap-1.5">
                    </div>
                  </div>
                </div>

                <div className="relative z-10 shrink-0">
                  <DashboardGauge steps={todayStatus.steps} target={targetSteps} />
                </div>
              </div>
            </section>

            {/* Step 2: Gemini photo direct analyzer upload / manual input form */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 dark:bg-zinc-850 px-5 py-3 border-b border-slate-200 dark:border-zinc-800">
                <h2 className="text-xs font-black text-slate-700 dark:text-zinc-300 flex items-center gap-2 tracking-wide uppercase">
                  <span className="flex items-center justify-center w-5 h-5 rounded bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold">02</span>
                  Gemini API 運動截圖辨識與紀錄輸入
                </h2>
              </div>
              
              <div className="p-5 flex flex-col gap-6">
                
                {/* Custom API Key Input Block */}
                <div className="bg-slate-50/50 dark:bg-zinc-950/40 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-black text-slate-700 dark:text-zinc-200">輸入 Gemini API 金鑰 (API Key)</span>
                  </div>
                  <div className="relative">
                    <input 
                      type="password"
                      value={userApiKey}
                      onChange={(e) => setUserApiKey(e.target.value)}
                      placeholder="貼上您的 Gemini API Key (AIzaSy...)"
                      className="w-full text-xs font-mono bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg pl-3 pr-16 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {userApiKey && (
                      <button
                        type="button"
                        onClick={() => setUserApiKey("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xs font-bold"
                      >
                        清除
                      </button>
                    )}
                  </div>
                </div>

                {/* Upload drag drop paste zone */}
                <div 
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  id="paste-drag-box-styled"
                  className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3 transition-all relative overflow-hidden min-h-[170px] focus:outline-none ${
                    isProcessing 
                      ? 'border-blue-500 bg-blue-50/10' 
                      : isPasteZoneFocused
                        ? 'border-blue-500 ring-4 ring-blue-500/10 bg-blue-50/5 dark:bg-blue-950/10'
                        : 'border-slate-200 dark:border-zinc-800 hover:border-blue-400 hover:bg-slate-50/30 dark:hover:bg-zinc-800/30'
                  }`}
                >
                  {isProcessing && (
                    <div className="absolute left-0 w-full h-0.5 bg-blue-500 shadow-[0_0_10px_#3b82f6] scanner-line z-20" />
                  )}

                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-3 py-4 z-10 text-center">
                      <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                      <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400 text-center px-4 leading-relaxed">{processingStatus}</p>
                      
                      {previewUrl && (
                        <div className="flex flex-col items-center mt-2">
                          <span className="text-[9px] text-slate-400 mb-1">正在上傳解析...</span>
                          <img src={previewUrl} alt="原始像素" className="max-h-24 rounded-lg border dark:border-zinc-800 shadow animate-pulse" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-2 text-center w-full">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                        isPasteZoneFocused 
                          ? 'bg-blue-600 text-white scale-110 shadow-md shadow-blue-500/20' 
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                      }`}>
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col px-2">
                        <span className="text-xs md:text-sm font-black text-slate-700 dark:text-zinc-300">
                          {isPasteZoneFocused 
                            ? '🟢 已鎖定焦點！現在請按 Ctrl + V 貼上任何計步截圖' 
                            : '點擊此處選中焦點，即可直接按 Ctrl + V 貼上截圖'
                          }
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1 max-w-md leading-relaxed">
                          支援 Apple Watch, Garmin, 小米運動, 小米手環, Fitbit 等任何中英文截圖。
                        </span>
                      </div>
                      
                      {previewUrl && !isProcessing && (
                        <div className="mt-2 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full">✓ 剛才讀取的圖片</span>
                          <img src={previewUrl} className="max-h-16 rounded border dark:border-zinc-800 opacity-60" alt="縮圖" />
                        </div>
                      )}

                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          document.getElementById('pickPhotoBtnInput')?.click();
                        }}
                        className="mt-2.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-white text-xs font-bold rounded-lg shadow transition-all active:scale-95 z-30"
                      >
                        或從本機選取照片
                      </button>
                      
                      <input 
                        type="file" 
                        id="pickPhotoBtnInput" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="hidden"
                      />
                    </div>
                  )}

                  {/* Clipboard target wrapper overlay */}
                  <div
                    ref={dropzoneRef}
                    contentEditable={!isProcessing}
                    suppressContentEditableWarning={true}
                    onPaste={handlePasteEvent}
                    onFocus={() => { if (!isProcessing) setIsPasteZoneFocused(true); }}
                    onBlur={() => setIsPasteZoneFocused(false)}
                    onInput={(e) => { (e.target as HTMLDivElement).innerHTML = ""; }}
                    onKeyDown={(e) => { if (!e.ctrlKey && !e.metaKey) e.preventDefault(); }}
                    className="absolute inset-0 opacity-100 bg-transparent z-10 cursor-pointer overflow-hidden select-none outline-none"
                    style={{ 
                      caretColor: 'transparent',  
                      userSelect: 'none'
                    }}
                  ></div>
                </div>

                {/* Form interactive elements with polish layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-black text-slate-500 dark:text-zinc-400" htmlFor="targetDateInput">選擇日期</label>
                    <div className="flex items-center gap-1">
                      <button 
                        type="button" 
                        onClick={handlePrevDay}
                        className="p-3 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded-xl text-slate-600 dark:text-zinc-300 transition-all active:scale-90 border border-slate-200/50 dark:border-zinc-700/50"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <input 
                        id="targetDateInput"
                        type="date"
                        value={dateInput}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-zinc-100 text-center font-bold font-mono"
                      />
                      <button 
                        type="button" 
                        onClick={handleNextDay}
                        className="p-3 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded-xl text-slate-600 dark:text-zinc-300 transition-all active:scale-90 border border-slate-200/50 dark:border-zinc-700/50"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-black text-slate-500 dark:text-zinc-400" htmlFor="manualStepsCountInput">健走步數 (可手動修改)</label>
                    <input 
                      id="manualStepsCountInput"
                      type="number"
                      value={stepsInput}
                      onChange={(e) => setStepsInput(e.target.value)}
                      placeholder="例如: 8432"
                      className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-zinc-100 h-[46px] font-mono font-bold text-center"
                    />
                  </div>
                </div>

                {/* Fast offset add-on modifiers */}
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    type="button" 
                    onClick={() => quickAddSteps(1000)} 
                    className="py-2.5 bg-slate-100 dark:bg-zinc-850 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200/50 dark:border-zinc-750 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 transition-all active:scale-95"
                  >
                    +1,000 步
                  </button>
                  <button 
                    type="button" 
                    onClick={() => quickAddSteps(5000)} 
                    className="py-2.5 bg-slate-100 dark:bg-zinc-850 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200/50 dark:border-zinc-750 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 transition-all active:scale-95"
                  >
                    +5,000 步
                  </button>
                  <button 
                    type="button" 
                    onClick={setToTarget} 
                    className="py-2.5 bg-slate-100 dark:bg-zinc-850 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200/50 dark:border-zinc-750 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 transition-all active:scale-95"
                  >
                    填滿十萬步
                  </button>
                </div>

                <button 
                  type="button" 
                  onClick={handleSave} 
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-extrabold rounded-xl shadow transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" /> 儲存當日健走紀錄
                </button>

              </div>
            </section>

            {/* Step 3: Analysis calendar wall & chart graphics tabs pane container */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 dark:bg-zinc-850 px-5 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-xs font-black text-slate-700 dark:text-zinc-300 flex items-center gap-2 tracking-wide uppercase">
                  <span className="flex items-center justify-center w-5 h-5 rounded bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold">03</span>
                  每日打卡牆、趨勢分析與資料日誌
                </h2>
              </div>

              <div className="p-5 flex flex-col gap-5">
                
                {/* Visual view segment tabs */}
                <div className="flex border-b border-slate-100 dark:border-zinc-800 pb-1">
                  <nav className="flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setActiveTab('calendar')}
                      className={`pb-2 font-extrabold text-sm border-b-2 transition-all ${
                        activeTab === 'calendar' 
                          ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                          : 'border-transparent text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300'
                      }`}
                    >
                      📅 彩虹打卡牆
                    </button>
                    <button 
                      type="button"
                      onClick={() => setActiveTab('chart')}
                      className={`pb-2 font-extrabold text-sm border-b-2 transition-all ${
                        activeTab === 'chart' 
                          ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                          : 'border-transparent text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300'
                      }`}
                    >
                      📊 趨勢分析
                    </button>
                    <button 
                      type="button"
                      onClick={() => setActiveTab('list')}
                      className={`pb-2 font-extrabold text-sm border-b-2 transition-all ${
                        activeTab === 'list' 
                          ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                          : 'border-transparent text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300'
                      }`}
                    >
                      📋 歷史日誌 ({Object.keys(stepRecords).length})
                    </button>
                  </nav>
                </div>

                {/* Sub Tab View 1: Calendar concentrics */}
                {activeTab === 'calendar' && (
                  <div className="w-full flex flex-col gap-6 select-none animate-fadeIn bg-white dark:bg-zinc-900" id="calendar-tab-view">
                    
                    {/* Month header switcher panel */}
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-zinc-950 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-zinc-800">
                      <button 
                        type="button"
                        onClick={handlePrevMonthClick}
                        aria-label="上個月"
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-850 text-slate-600 dark:text-zinc-400 active:scale-95 transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <div className="text-center flex flex-col items-center">
                        <span className="text-xs font-black text-slate-800 dark:text-white tracking-wide">
                          {doubleMonthData.currentYear} 年 {doubleMonthData.currentMonth + 1} 月
                        </span>
                        <p className="text-[10px] font-bold text-orange-500 dark:text-orange-400 mt-1">
                          當前選取日期：{formattedSelectedChineseDate}
                        </p>
                      </div>
                      <button 
                        type="button"
                        onClick={handleNextMonthClick}
                        aria-label="下個月"
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-850 text-slate-600 dark:text-zinc-400 active:scale-95 transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Day index starting strictly on Monday */}
                    <div className="grid grid-cols-7 text-center border-b border-slate-100 dark:border-zinc-800/60 pb-2">
                      {['一', '二', '三', '四', '五', '六', '日'].map((h, i) => (
                        <div key={i} className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider">{h}</div>
                      ))}
                    </div>

                    {/* Current Month Card Layout Stack */}
                    <div className="flex flex-col gap-3">
                      <div className="pl-1 border-l-2 border-emerald-500 flex justify-between items-center">
                        <h3 className="text-sm font-black text-slate-800 dark:text-white tracking-wide">{doubleMonthData.currentMonth + 1}月 打卡環</h3>
                        <button 
                          type="button"
                          onClick={handleTodayMonthClick}
                          className="text-[10px] font-extrabold text-blue-600 hover:text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 px-2 py-0.5 rounded transition-all"
                        >
                          顯示本月
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-y-7 gap-x-2 text-center">
                        {doubleMonthData.currentCalendarDays.map((dayObj, idx) => {
                          if (dayObj.empty) return <div key={`curr-empty-${idx}`} className="aspect-square opacity-0 pointer-events-none select-none" />;
                          
                          const isLogged = dayObj.steps !== undefined;
                          const isAchieved = isLogged && (dayObj.steps || 0) >= targetSteps;
                          const isToday = dayObj.dateStr === formatDateLocal(new Date());
                          const isSelected = dayObj.dateStr === dateInput;

                          return (
                            <div 
                              key={`curr-${dayObj.day}`} 
                              onClick={() => handleDateChange(dayObj.dateStr || '')}
                              className="flex flex-col items-center justify-between cursor-pointer relative group transition-transform duration-150 hover:-translate-y-0.5"
                            >
                              <RainbowProgress steps={dayObj.steps || 0} target={targetSteps} />

                              <div className="h-6 flex flex-col items-center justify-center mt-2 relative">
                                {isAchieved ? (
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow transition-transform duration-200 group-hover:scale-110 ${
                                    isSelected ? 'bg-blue-600 scale-105 ring-2 ring-blue-400 ring-offset-2 dark:ring-offset-zinc-900' : 'bg-emerald-500'
                                  }`}>
                                    <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />
                                  </div>
                                ) : (
                                  <span className={`text-xs font-bold transition-all ${
                                    isSelected 
                                      ? 'text-blue-600 dark:text-blue-400 text-sm font-black scale-110' 
                                      : isToday
                                        ? 'text-slate-900 dark:text-zinc-100 font-black decoration-underline'
                                        : 'text-slate-700 dark:text-zinc-300'
                                  }`}>
                                    {dayObj.day}
                                  </span>
                                )}

                                {isToday && (
                                  <div className="absolute -bottom-1 w-4 h-0.5 bg-slate-900 dark:bg-zinc-100 rounded-full" />
                                )}

                                {isSelected && !isAchieved && (
                                  <div className="absolute -bottom-1.5 w-1 h-1 bg-blue-500 dark:bg-blue-400 rounded-full animate-pulse" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Indicator labels */}
                    <div className="flex justify-center gap-4 text-[10px] text-slate-400 dark:text-zinc-500 mt-4 border-t border-slate-100 dark:border-zinc-800/50 pt-3">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> 成功達標</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500" /> 未足額</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-100 dark:bg-zinc-800" /> 尚無紀錄</span>
                    </div>

                    {/* 成就勳章牆 (Achievement Badge Wall) */}
                    <div className="mt-8 border-t border-slate-200 dark:border-zinc-800 pt-6" id="achievement-badges-block">
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex flex-col gap-0.5">
                          <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200 flex items-center gap-2">
                            <Trophy className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                            🏆 階段性成就勳章牆
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                            持續累積生活動能。只要單日步數達到目標計劃，即刻計入！
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right bg-orange-50 dark:bg-orange-950/20 px-3 py-1 rounded-lg border border-orange-100 dark:border-orange-900/40">
                            <span className="text-xs font-black text-orange-600 dark:text-orange-400 font-mono">
                              {longestStreak}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-400 font-bold">
                              {" "}天最長連續
                            </span>
                          </div>
                          <div className="text-right bg-blue-50 dark:bg-blue-950/20 px-3 py-1 rounded-lg border border-blue-100 dark:border-blue-900/40 font-semibold">
                            <span className="text-xs font-black text-blue-600 dark:text-blue-400 font-mono">
                              {cumulativeAchievedDays}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-zinc-400 font-bold">
                              {" "}天累計達標
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Badge 1: 7 days */}
                        {(() => {
                          const target = 7;
                          const isUnlocked = cumulativeAchievedDays >= target;
                          const progress = Math.min(100, (cumulativeAchievedDays / target) * 100);
                          return (
                            <motion.div 
                              whileHover={isUnlocked ? { scale: 1.03, y: -4 } : {}}
                              className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between overflow-hidden cursor-default ${
                                isUnlocked 
                                  ? 'bg-gradient-to-br from-amber-50/80 to-orange-50/30 dark:from-amber-950/20 dark:to-orange-950/5 border-amber-200 dark:border-amber-900/60 shadow-md shadow-amber-500/5' 
                                  : 'bg-slate-50/40 dark:bg-zinc-900/40 border-slate-200 dark:border-zinc-800 text-slate-400 dark:text-zinc-600'
                              }`}
                              style={{ contentVisibility: 'auto' }}
                            >
                              {/* Background subtle star glow */}
                              {isUnlocked && (
                                <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-28 h-28 bg-amber-500/10 dark:bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
                              )}
                              
                              <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                                  isUnlocked 
                                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300 text-white shadow-lg shadow-amber-500/20' 
                                    : 'bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-550'
                                }`}>
                                  <Medal className="w-6 h-6 shrink-0" />
                                </div>
                                <div className="flex flex-col gap-1 min-w-0">
                                  <span className={`text-xs font-black tracking-tight ${isUnlocked ? 'text-amber-800 dark:text-amber-300' : 'text-slate-500 dark:text-zinc-550'}`}>
                                    初星起跑：七日健步
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold leading-relaxed">
                                    健康起跑！累積成功達標滿 7 天。
                                  </span>
                                </div>
                              </div>

                              <div className="mt-5">
                                <div className="flex justify-between items-center text-[9px] font-bold mb-1.5">
                                  <span>累積進度：{cumulativeAchievedDays} / {target} 天</span>
                                  {isUnlocked ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 font-black">
                                      <Check className="w-3 h-3 stroke-[3]" /> 已解鎖
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-zinc-500 flex items-center gap-0.5">
                                      <Lock className="w-2.5 h-2.5 text-slate-450 dark:text-zinc-500" /> 還差 {target - cumulativeAchievedDays} 天
                                    </span>
                                  )}
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isUnlocked 
                                        ? 'bg-gradient-to-r from-amber-400 to-orange-500' 
                                        : 'bg-slate-300 dark:bg-zinc-700'
                                    }`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })()}

                        {/* Badge 2: 30 days */}
                        {(() => {
                          const target = 30;
                          const isUnlocked = cumulativeAchievedDays >= target;
                          const progress = Math.min(100, (cumulativeAchievedDays / target) * 100);
                          return (
                            <motion.div 
                              whileHover={isUnlocked ? { scale: 1.03, y: -4 } : {}}
                              className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between overflow-hidden cursor-default ${
                                isUnlocked 
                                  ? 'bg-gradient-to-br from-teal-50/80 to-emerald-50/30 dark:from-teal-950/20 dark:to-emerald-950/5 border-teal-200 dark:border-teal-900/60 shadow-md shadow-teal-500/5' 
                                  : 'bg-slate-50/40 dark:bg-zinc-900/40 border-slate-200 dark:border-zinc-800 text-slate-400 dark:text-zinc-650'
                              }`}
                              style={{ contentVisibility: 'auto' }}
                            >
                              {/* Background subtle star glow */}
                              {isUnlocked && (
                                <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-28 h-28 bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-xl pointer-events-none" />
                              )}
                              
                              <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                                  isUnlocked 
                                    ? 'bg-gradient-to-br from-teal-400 to-emerald-500 border-teal-300 text-white shadow-lg shadow-teal-500/20' 
                                    : 'bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-550'
                                }`}>
                                  <Trophy className="w-5 h-5 shrink-0" />
                                </div>
                                <div className="flex flex-col gap-1 min-w-0">
                                  <span className={`text-xs font-black tracking-tight ${isUnlocked ? 'text-teal-800 dark:text-teal-300' : 'text-slate-500 dark:text-zinc-550'}`}>
                                    百萬堅持：月圓勳章
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold leading-relaxed">
                                    精益求精！累積成功達標滿 30 天。
                                  </span>
                                </div>
                              </div>

                              <div className="mt-5">
                                <div className="flex justify-between items-center text-[9px] font-bold mb-1.5">
                                  <span>累積進度：{cumulativeAchievedDays} / {target} 天</span>
                                  {isUnlocked ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 font-black">
                                      <Check className="w-3 h-3 stroke-[3]" /> 已解鎖
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-zinc-500 flex items-center gap-0.5">
                                      <Lock className="w-2.5 h-2.5 text-slate-450 dark:text-zinc-500" /> 還差 {target - cumulativeAchievedDays} 天
                                    </span>
                                  )}
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isUnlocked 
                                        ? 'bg-gradient-to-r from-teal-400 to-emerald-500' 
                                        : 'bg-slate-300 dark:bg-zinc-700'
                                    }`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })()}

                        {/* Badge 3: 100 days */}
                        {(() => {
                          const target = 100;
                          const isUnlocked = cumulativeAchievedDays >= target;
                          const progress = Math.min(100, (cumulativeAchievedDays / target) * 100);
                          return (
                            <motion.div 
                              whileHover={isUnlocked ? { scale: 1.03, y: -4 } : {}}
                              className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between overflow-hidden cursor-default ${
                                isUnlocked 
                                  ? 'bg-gradient-to-br from-indigo-50/80 to-purple-50/10 dark:from-indigo-950/20 dark:to-purple-950/5 border-indigo-200 dark:border-indigo-900/60 shadow-md shadow-indigo-500/5' 
                                  : 'bg-slate-50/40 dark:bg-zinc-900/40 border-slate-200 dark:border-zinc-800 text-slate-400 dark:text-zinc-650'
                              }`}
                              style={{ contentVisibility: 'auto' }}
                            >
                              {/* Background subtle star glow */}
                              {isUnlocked && (
                                <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-28 h-28 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                              )}
                              
                              <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                                  isUnlocked 
                                    ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 border-indigo-300 text-white shadow-lg shadow-indigo-500/20 shadow-pink-500/10' 
                                    : 'bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-750 text-slate-400 dark:text-zinc-500'
                                }`}>
                                  <Crown className="w-5 h-5 shrink-0" />
                                </div>
                                <div className="flex flex-col gap-1 min-w-0">
                                  <span className={`text-xs font-black tracking-tight ${isUnlocked ? 'text-indigo-800 dark:text-indigo-300' : 'text-slate-500 dark:text-zinc-550'}`}>
                                    登峰造極：健步戰神
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold leading-relaxed">
                                    超越自我！累積成功達標滿 100 天。
                                  </span>
                                </div>
                              </div>

                              <div className="mt-5">
                                <div className="flex justify-between items-center text-[9px] font-bold mb-1.5">
                                  <span>累積進度：{cumulativeAchievedDays} / {target} 天</span>
                                  {isUnlocked ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 font-black">
                                      <Check className="w-3 h-3 stroke-[3]" /> 已解鎖
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-zinc-500 flex items-center gap-0.5">
                                      <Lock className="w-2.5 h-2.5 text-slate-450 dark:text-zinc-500" /> 還差 {target - cumulativeAchievedDays} 天
                                    </span>
                                  )}
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isUnlocked 
                                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500' 
                                        : 'bg-slate-300 dark:bg-zinc-700'
                                    }`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })()}
                      </div>
                    </div>

                  </div>
                )}

                {/* Sub Tab View 2: Trend Chart analysis (SVG graph) */}
                {activeTab === 'chart' && (
                  <div className="w-full flex flex-col gap-3" id="trend-chart-tab-view">
                    <div className="flex justify-end gap-1 px-1">
                      <button 
                        type="button" 
                        onClick={() => setChartRange(7)}
                        className={`px-3 py-1 font-bold rounded-lg text-[11px] transition-all ${chartRange === 7 ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300'}`}
                      >
                        最近 7 天
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setChartRange(30)}
                        className={`px-3 py-1 font-bold rounded-lg text-[11px] transition-all ${chartRange === 30 ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300'}`}
                      >
                        最近 30 天
                      </button>
                    </div>

                    <TrendChart stepRecords={stepRecords} targetSteps={targetSteps} chartRange={chartRange} />
                  </div>
                )}

                {/* Sub Tab View 3: Logger list table */}
                {activeTab === 'list' && (
                  <div className="w-full flex flex-col max-h-[300px] overflow-y-auto pr-1 animate-fadeIn" id="logger-tab-view">
                    {Object.keys(stepRecords).length > 0 ? (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500">
                            <th className="pb-2 text-xs font-bold uppercase tracking-wider">日期</th>
                            <th className="pb-2 text-xs font-bold uppercase tracking-wider">當日健行步數</th>
                            <th className="pb-2 text-xs font-bold uppercase tracking-wider text-right">刪除</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.keys(stepRecords)
                            .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
                            .map(date => {
                              const steps = stepRecords[date];
                              const isAchieved = steps >= targetSteps;
                              return (
                                <tr 
                                  key={date} 
                                  onClick={() => handleDateChange(date)}
                                  className="border-b border-slate-50 dark:border-zinc-905 last:border-0 hover:bg-slate-50/50 dark:hover:bg-zinc-800/15 cursor-pointer transition-colors"
                                  title="點擊可載入至上方修改區域"
                                >
                                  <td className="py-3 text-xs font-bold font-mono text-slate-600 dark:text-zinc-300">{date}</td>
                                  <td className="py-3 text-xs font-extrabold text-slate-800 dark:text-zinc-200">
                                    <span className="flex items-center gap-1">
                                      {steps.toLocaleString()} 步 {isAchieved && <span className="text-yellow-400 text-xs" title="恭喜達標！">👑</span>}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right" onClick={(e) => e.stopPropagation()}>
                                    <button 
                                      type="button"
                                      onClick={() => handleDelete(date)} 
                                      className="text-slate-450 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-all active:scale-90"
                                      aria-label="刪除此筆記錄"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          }
                        </tbody>
                      </table>
                    ) : (
                      <div className="text-center py-12 text-slate-400 dark:text-zinc-500 bg-slate-50/40 dark:bg-zinc-950/20 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                        <BookOpen className="w-8 h-8 opacity-40 mx-auto mb-2" />
                        <p className="text-xs font-bold">目前暫無歷史健走紀錄，請點選上方開始辨識！</p>
                      </div>
                    )}
                  </div>
                )}

              </div>
            </section>

            {/* Step 4: Double column list stats backups utility cards */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 dark:bg-zinc-850 px-5 py-3 border-b border-slate-200 dark:border-zinc-800">
                <h2 className="text-xs font-black text-slate-700 dark:text-zinc-300 flex items-center gap-2 tracking-wide uppercase">
                  <span className="flex items-center justify-center w-5 h-5 rounded bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-bold">04</span>
                  系統還原、備份匯出與資料管理
                </h2>
              </div>
              
              <div className="p-5 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button 
                    type="button" 
                    onClick={exportToCSV} 
                    className="py-3 px-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-355 transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> 匯出為 CSV 報表
                  </button>
                  <button 
                    type="button" 
                    onClick={exportBackup} 
                    className="py-3 px-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-355 transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
                  >
                    <Download className="w-4 h-4 text-blue-500" /> 備份匯出 JSON
                  </button>
                  <button 
                    type="button" 
                    onClick={() => document.getElementById('importFileReactInput')?.click()} 
                    className="py-3 px-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-355 transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
                  >
                    <UploadCloud className="w-4 h-4 text-orange-500" /> 備份還原 JSON
                  </button>
                  <input 
                    type="file" 
                    id="importFileReactInput" 
                    style={{ display: 'none' }} 
                    accept=".json" 
                    onChange={importBackup} 
                  />
                </div>

                <button 
                  type="button" 
                  onClick={handleClearAll} 
                  className="w-full py-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-500 font-extrabold rounded-xl text-xs transition-all border border-dashed border-red-200 dark:border-red-950/40 active:scale-95 text-center block"
                >
                  🔥 格式化並清除本機所有資料 (警告！此動作無法復原)
                </button>
              </div>
            </section>

            {/* General safe systems declarative information */}
            <footer className="flex gap-3 p-4 bg-slate-100 dark:bg-zinc-900/50 rounded-xl border border-slate-200/50 dark:border-zinc-800/50">
              <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
                <b>安全宣言 & 隱私宣告：</b>本小工具使用 Full-Stack Architecture 開發，圖片經由安全加密之 API 通道 Proxy 傳送。您上傳的截圖或貼上之資料僅於 Gemini 核心記憶體中單次比對解析。您的歷史步數僅安全保存在您本機瀏覽器 localStorage，具有 100% 隱私與安全性！
              </p>
            </footer>

          </div>
        </div>

      </main>

      {/* Handcrafted modal popup dialog window layout */}
      <CustomModal modal={modal} setModal={setModal} />
    </div>
  );
}
