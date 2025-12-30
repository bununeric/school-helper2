import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, Calendar, CheckSquare, AlertTriangle, 
  BarChart3, ShieldCheck, Trash2,
  Clock, AlertCircle, Mail, RefreshCw, Plus, Repeat, Archive, Sparkles, FileText, Printer
} from 'lucide-react';

export default function AdminDashboard() {
  // ---------------- 資料初始化 ----------------
  const defaultProjects = [
    {
      id: 1,
      name: "三月份慶生會",
      owner: "陳大美",
      startDate: "2025-03-01",
      endDate: "2025-03-31",
      isRecurring: true, // 標記為循環專案
      tasks: [
        { id: 101, text: "壽星名單確認", deadline: "2025-03-05", completed: true },
        { id: 102, text: "蛋糕與禮物採購", deadline: "2025-03-20", completed: false },
        { id: 103, text: "活動場地佈置", deadline: "2025-03-25", completed: false },
      ]
    },
    {
      id: 2,
      name: "全園消防設施安檢",
      owner: "李志豪",
      startDate: "2025-03-01",
      endDate: "2025-03-15",
      isRecurring: true,
      tasks: [
        { id: 201, text: "滅火器效期檢查", deadline: "2025-03-10", completed: true },
        { id: 202, text: "逃生指示燈測試", deadline: "2025-03-12", completed: true }, 
      ]
    }
  ];

  const [projects, setProjects] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false); // 報表 Modal 狀態

  // 取得今日日期字串 (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0];

  // 新增專案表單
  const [newProject, setNewProject] = useState({
    name: '', owner: '', startDate: '', endDate: '', isRecurring: false, tasks: []
  });
  const [newTaskInput, setNewTaskInput] = useState({ text: '', deadline: '' });

  useEffect(() => {
    const loadData = () => {
      const saved = localStorage.getItem('school_projects');
      if (saved) {
        setProjects(JSON.parse(saved));
      } else {
        setProjects(defaultProjects);
        localStorage.setItem('school_projects', JSON.stringify(defaultProjects));
      }
      setLastUpdated(new Date());
    };
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const saveProjects = (newProjects) => {
    setProjects(newProjects);
    localStorage.setItem('school_projects', JSON.stringify(newProjects));
    setLastUpdated(new Date());
  };

  const refreshData = () => {
    const saved = localStorage.getItem('school_projects');
    if (saved) setProjects(JSON.parse(saved));
    setLastUpdated(new Date());
  };

  // ---------------- 核心邏輯：月結算與循環 ----------------

  const handleMonthlySettlement = () => {
    if (!confirm("確定要進行「月結算」嗎？\n\n1. 已完成的一次性專案 -> 刪除 (封存)\n2. 已完成的循環專案 -> 自動展延至下個月，任務重置\n3. 未完成的專案 -> 保留 (延遲)")) {
      return;
    }

    const nextProjects = [];
    let archivedCount = 0;
    let rolledOverCount = 0;

    projects.forEach(p => {
      const progress = calculateProgress(p.tasks);
      const isCompleted = progress === 100;

      if (!isCompleted) {
        nextProjects.push(p);
      } else {
        if (p.isRecurring) {
          const nextStart = new Date(p.startDate);
          nextStart.setMonth(nextStart.getMonth() + 1);
          const nextEnd = new Date(p.endDate);
          nextEnd.setMonth(nextEnd.getMonth() + 1);

          const nextTasks = p.tasks.map(t => {
            const tDate = new Date(t.deadline);
            tDate.setMonth(tDate.getMonth() + 1);
            return {
              ...t,
              deadline: tDate.toISOString().split('T')[0],
              completed: false,
              explanation: ''
            };
          });

          nextProjects.push({
            ...p,
            id: Date.now() + Math.random(),
            startDate: nextStart.toISOString().split('T')[0],
            endDate: nextEnd.toISOString().split('T')[0],
            tasks: nextTasks
          });
          rolledOverCount++;
        } else {
          archivedCount++;
        }
      }
    });

    saveProjects(nextProjects);
    alert(`結算完成！\n- 封存(刪除)了 ${archivedCount} 個已結案項目\n- 展延了 ${rolledOverCount} 個循環項目至下個月`);
  };

  // ---------------- 輔助邏輯 ----------------

  const calculateProgress = (tasks) => {
    if (!tasks || tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  };

  const checkStatus = (deadline, completed) => {
    if (completed) return 'ok';
    const today = new Date();
    const dueDate = new Date(deadline);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (deadline < todayStr) return 'overdue';
    if (diffDays <= 3 && diffDays >= 0) return 'warning';
    return 'normal';
  };

  const dashboardStats = useMemo(() => {
    let totalProjects = projects.length;
    let overdueTasks = 0;
    let warningTasks = 0;
    let completedProjects = 0;
    projects.forEach(p => {
      const progress = calculateProgress(p.tasks);
      if (progress === 100) completedProjects++;
      p.tasks.forEach(t => {
        const status = checkStatus(t.deadline, t.completed);
        if (status === 'overdue') overdueTasks++;
        if (status === 'warning') warningTasks++;
      });
    });
    return { totalProjects, overdueTasks, warningTasks, completedProjects };
  }, [projects]);

  // 列印報表功能
  const handlePrint = () => {
    const printContent = document.getElementById('report-content');
    const originalContents = document.body.innerHTML;

    if (printContent) {
        // 簡單的列印觸發，實際應用中可能會開新視窗
        window.print();
    }
  };

  // ---------------- CRUD 邏輯 (省略部分重複代碼以保持精簡) ----------------
  const handleAddTaskToNewProject = () => {
    if (!newTaskInput.text || !newTaskInput.deadline) return;
    setNewProject({
      ...newProject,
      tasks: [...newProject.tasks, { id: Date.now(), text: newTaskInput.text, deadline: newTaskInput.deadline, completed: false }]
    });
    setNewTaskInput({ text: '', deadline: '' });
  };
  const handleSubmitProject = () => {
    if (!newProject.name || !newProject.owner || newProject.tasks.length === 0) {
      alert("請填寫完整資訊"); return;
    }
    const updated = [...projects, { ...newProject, id: Date.now() }];
    saveProjects(updated);
    setNewProject({ name: '', owner: '', startDate: '', endDate: '', isRecurring: false, tasks: [] });
    setShowAddModal(false);
  };
  const handleToggleTask = (projectId, taskId) => {
    const newProjects = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) };
      }
      return p;
    });
    saveProjects(newProjects);
  };
  const handleDeleteProject = (projectId) => {
    if (confirm("確定要刪除此專案嗎？")) {
      saveProjects(projects.filter(p => p.id !== projectId));
    }
  };
  const openGmail = (owner, taskName, status) => {
    const subject = encodeURIComponent(`[園務提醒] 關於專案任務：${taskName}`);
    const body = encodeURIComponent(`${owner} 老師您好，\n\n系統顯示您的任務「${taskName}」需要關注。\n\n園長 敬上`);
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=&su=${subject}&body=${body}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-10 print:bg-white">
      
      {/* 頂部導航 (列印時隱藏) */}
      <div className="bg-emerald-800 text-white shadow-md sticky top-0 z-20 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-700 p-2 rounded-lg">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">新生幼兒園園務小幫手</h1>
              <p className="text-xs text-emerald-200 opacity-80">決策管理中心 (Admin)</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
             <button onClick={refreshData} className="p-2 bg-emerald-700 rounded hover:bg-emerald-600" title="同步資料"><RefreshCw size={16}/></button>
             
             {/* 報表按鈕 */}
             <button 
               onClick={() => setShowReportModal(true)} 
               className="flex items-center gap-1 bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded transition-colors shadow-sm border border-blue-500 font-bold"
             >
               <FileText size={16} /> 產出月報表
             </button>

             <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded transition-colors shadow-sm border border-emerald-500">
               <Plus size={16} /> 新增專案
             </button>
             <button onClick={handleMonthlySettlement} className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded transition-colors shadow-sm font-bold text-white border border-amber-500">
               <Archive size={16} /> 月結算
             </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 print:hidden">
        {/* 1. 數據總覽 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <p className="text-slate-500 font-medium text-sm">總監管專案</p>
            <div className="text-4xl font-bold text-slate-800 mt-2">{dashboardStats.totalProjects}</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <p className="text-emerald-600 font-medium text-sm">本月已結案</p>
            <div className="text-4xl font-bold text-emerald-600 mt-2">{dashboardStats.completedProjects}</div>
          </div>
          <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-100 ring-1 ring-red-200">
            <div className="flex justify-between items-start">
              <div><p className="text-red-700 font-bold text-sm">逾期滯留</p><div className="text-4xl font-bold text-red-700 mt-2">{dashboardStats.overdueTasks}</div></div>
              <AlertCircle className="text-red-400 w-8 h-8" />
            </div>
          </div>
          <div className="bg-amber-50 p-6 rounded-xl shadow-sm border border-amber-100">
             <div className="flex justify-between items-start">
              <div><p className="text-amber-700 font-bold text-sm">3日內急迫</p><div className="text-4xl font-bold text-amber-700 mt-2">{dashboardStats.warningTasks}</div></div>
              <Clock className="text-amber-400 w-8 h-8" />
            </div>
          </div>
        </div>

        {/* 2. 專案監控列表 */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800 border-l-4 border-emerald-600 pl-3">
            專案進度審核
          </h2>
          
          {projects.map((project) => {
            const progress = calculateProgress(project.tasks);
            const isCompleted = progress === 100;

            return (
              <div key={project.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all ${isCompleted ? 'border-emerald-200 opacity-80' : 'border-slate-200'}`}>
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        {project.isRecurring && <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded flex items-center gap-1 border border-purple-200"><Repeat size={12}/> 每月循環</span>}
                        {project.name}
                        {isCompleted && <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full border border-emerald-200">已結案</span>}
                      </h3>
                      <button onClick={() => handleDeleteProject(project.id)} className="text-slate-300 hover:text-red-500 p-2"><Trash2 size={18} /></button>
                    </div>
                    
                    <div className="flex gap-4 mt-2 text-sm text-slate-500">
                      <span className="flex items-center gap-1"><Users size={14} /> 負責: {project.owner}</span>
                      <span className="flex items-center gap-1"><Calendar size={14} /> {project.startDate} ~ {project.endDate}</span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-blue-600'}`} style={{ width: `${progress}%` }}></div>
                      </div>
                      <span className="text-xs font-bold w-10 text-right">{progress}%</span>
                    </div>
                  </div>
                </div>

                {/* 任務表格 */}
                <div className="p-0 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3 w-16 text-center">驗收</th>
                        <th className="px-6 py-3">任務細項</th>
                        <th className="px-6 py-3 w-32 text-center">期限</th>
                        <th className="px-6 py-3 w-28 text-center">狀態</th>
                        <th className="px-6 py-3 w-16 text-center">信件</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.tasks.map(task => {
                        const status = checkStatus(task.deadline, task.completed);
                        return (
                          <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-3 text-center">
                              <button
                                onClick={() => handleToggleTask(project.id, task.id)}
                                className={`transform transition-transform active:scale-95 ${task.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-emerald-400'}`}
                              >
                                {task.completed ? <CheckSquare size={22} /> : <div className="w-5 h-5 border-2 border-current rounded mx-auto" />}
                              </button>
                            </td>
                            <td className={`px-6 py-3 ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}`}>
                              {task.text}
                              {task.explanation && !task.completed && (
                                <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-1.5 max-w-md">
                                  <AlertTriangle size={14} className="flex-shrink-0 mt-0.5"/>
                                  <div><span className="font-bold">承辦回報：</span>{task.explanation}</div>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-3 text-center font-mono text-slate-500">{task.deadline}</td>
                            <td className="px-6 py-3 text-center">
                                {status === 'overdue' && <span className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-bold border border-red-100"><AlertTriangle size={12}/> 逾期</span>}
                                {status === 'warning' && <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded text-xs font-bold border border-amber-100"><Clock size={12}/> 急迫</span>}
                                {status === 'ok' && <span className="text-emerald-600 text-xs font-bold">完成</span>}
                                {status === 'normal' && <span className="text-slate-400 text-xs">進行中</span>}
                            </td>
                            <td className="px-6 py-3 text-center">
                              {!task.completed && (status === 'overdue' || status === 'warning') ? (
                                <button onClick={() => openGmail(project.owner, task.text, status)} className="text-slate-400 hover:text-red-600 transition-colors p-1"><Mail size={18} /></button>
                              ) : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>

       {/* 報表列印 Modal */}
       {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:p-0 print:static print:bg-white print:block">
          <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col print:shadow-none print:max-h-none print:overflow-visible print:w-full">
            
            {/* 報表標頭 */}
            <div className="p-8 border-b-2 border-slate-800 bg-slate-50 print:bg-white print:border-b-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">新生幼兒園 園務執行月報表</h2>
                  <p className="text-slate-500 font-medium">報表生成日期: {new Date().toLocaleDateString()}</p>
                </div>
                <div className="text-right print:hidden">
                  <button onClick={handlePrint} className="bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-900 mb-2">
                    <Printer size={18} /> 列印 / 另存 PDF
                  </button>
                  <button onClick={() => setShowReportModal(false)} className="block w-full text-slate-400 hover:text-slate-600 text-sm">關閉預覽</button>
                </div>
              </div>
            </div>

            {/* 報表內容 */}
            <div className="p-8 space-y-8" id="report-content">
              
              {/* 統計摘要 */}
              <div className="grid grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4 bg-slate-50 print:bg-white print:border-2">
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">總專案數</p>
                  <p className="text-2xl font-bold">{dashboardStats.totalProjects}</p>
                </div>
                <div>
                  <p className="text-xs text-emerald-600 uppercase font-bold">已結案</p>
                  <p className="text-2xl font-bold text-emerald-600">{dashboardStats.completedProjects}</p>
                </div>
                <div>
                  <p className="text-xs text-red-600 uppercase font-bold">逾期項目</p>
                  <p className="text-2xl font-bold text-red-600">{dashboardStats.overdueTasks}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-600 uppercase font-bold">總完成率</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {dashboardStats.totalProjects > 0 ? Math.round((dashboardStats.completedProjects / dashboardStats.totalProjects) * 100) : 0}%
                  </p>
                </div>
              </div>

              {/* 詳細列表 */}
              <div>
                <h3 className="text-lg font-bold border-l-4 border-slate-800 pl-3 mb-4">專案執行細項</h3>
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-200">
                      <th className="py-2 font-bold text-slate-600">專案名稱</th>
                      <th className="py-2 font-bold text-slate-600">負責人</th>
                      <th className="py-2 font-bold text-slate-600 text-center">進度</th>
                      <th className="py-2 font-bold text-slate-600">異常狀況</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p, idx) => {
                      const progress = calculateProgress(p.tasks);
                      const overdueList = p.tasks.filter(t => !t.completed && t.deadline < todayStr);
                      
                      return (
                        <tr key={idx} className="border-b border-slate-100">
                          <td className="py-3 font-medium">
                            {p.name}
                            {p.isRecurring && <span className="ml-2 text-[10px] bg-slate-100 px-1 rounded border">循環</span>}
                          </td>
                          <td className="py-3">{p.owner}</td>
                          <td className="py-3 text-center">
                            <span className={`font-bold ${progress === 100 ? 'text-emerald-600' : 'text-slate-600'}`}>
                              {progress}%
                            </span>
                          </td>
                          <td className="py-3">
                            {overdueList.length > 0 ? (
                              <div className="space-y-1">
                                {overdueList.map(t => (
                                  <div key={t.id} className="text-red-600 text-xs flex items-center gap-1">
                                    <AlertTriangle size={12}/> {t.text} (逾期)
                                    {t.explanation && <span className="text-slate-500 ml-1">[{t.explanation}]</span>}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="text-emerald-500 text-xs flex items-center gap-1"><CheckSquare size={12}/> 正常</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* 簽核區 (僅列印時有用) */}
              <div className="mt-12 pt-8 border-t border-slate-200 flex justify-between text-sm text-slate-500 print:flex">
                <div className="w-1/3 border-t border-slate-400 pt-2 text-center">承辦人員簽章</div>
                <div className="w-1/3 border-t border-slate-400 pt-2 text-center">園長簽章</div>
              </div>

            </div>
          </div>
        </div>
       )}

       {/* 新增專案 Modal (與之前相同) */}
       {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-emerald-50">
              <h3 className="text-lg font-bold text-slate-800">後台新增專案 / 指派任務</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-slate-500">專案名稱</label><input type="text" className="w-full px-3 py-2 border rounded" placeholder="例: 四月慶生會" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-slate-500">指派負責人</label><input type="text" className="w-full px-3 py-2 border rounded" placeholder="承辦人姓名" value={newProject.owner} onChange={e => setNewProject({...newProject, owner: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-slate-500">開始日期</label><input type="date" className="w-full px-3 py-2 border rounded" value={newProject.startDate} onChange={e => setNewProject({...newProject, startDate: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-slate-500">結束日期</label><input type="date" className="w-full px-3 py-2 border rounded" value={newProject.endDate} onChange={e => setNewProject({...newProject, endDate: e.target.value})} /></div>
              </div>
              <div className="flex items-center gap-2 bg-purple-50 p-3 rounded border border-purple-100">
                <input type="checkbox" id="recurring" checked={newProject.isRecurring} onChange={e => setNewProject({...newProject, isRecurring: e.target.checked})} className="w-4 h-4 text-purple-600" />
                <label htmlFor="recurring" className="text-sm font-bold text-purple-800 cursor-pointer">設為每月循環專案 (月結算時自動展延)</label>
              </div>
              <div className="border-t pt-4">
                <label className="text-sm font-bold text-slate-700 mb-2 block">任務細項</label>
                <div className="flex gap-2 mb-3">
                  <input type="text" placeholder="輸入任務..." className="flex-1 px-3 py-2 border rounded" value={newTaskInput.text} onChange={e => setNewTaskInput({...newTaskInput, text: e.target.value})} />
                  <input type="date" className="w-32 px-3 py-2 border rounded text-sm" value={newTaskInput.deadline} onChange={e => setNewTaskInput({...newTaskInput, deadline: e.target.value})} />
                  <button onClick={handleAddTaskToNewProject} className="bg-emerald-600 text-white w-10 h-10 rounded hover:bg-emerald-700 flex items-center justify-center"><Plus size={20} /></button>
                </div>
                <ul className="space-y-2">{newProject.tasks.map((t, i) => <li key={i} className="flex justify-between text-sm bg-slate-50 p-2 rounded"><span>{t.text}</span><span className="text-slate-400">{t.deadline}</span></li>)}</ul>
              </div>
            </div>
            <div className="p-4 border-t bg-slate-50 flex justify-end gap-2">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-200 rounded">取消</button>
              <button onClick={handleSubmitProject} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded font-bold">建立專案</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}