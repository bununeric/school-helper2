import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { 
  // 基礎圖示
  UserCog, Calendar, Plus, Trash2, ArrowRight, CalendarPlus, FileText, CheckCircle2, RefreshCw, Repeat, Archive, Sparkles, PartyPopper, Zap, AlertTriangle,
  // 後台專用
  CheckSquare, BarChart3, ShieldCheck, Mail, Printer, KeyRound,
  // 導航與狀態
  Lock, Home,
  // ★★★ 剛剛漏掉的統計與時間圖示 ★★★
  Clock, PieChart, Trophy, AlertCircle
} from 'lucide-react';

// ==========================================
// 1. 後台元件 (AdminDashboard) - 綠色專業版 + 密碼鎖
// ==========================================
function AdminDashboard() {
  // --- 🔐 後台密碼設定 ---
  const ADMIN_PASSWORD = "520332413"; 
  // -----------------------

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputPassword, setInputPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (inputPassword === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      setErrorMsg("密碼錯誤，請重新輸入");
      setInputPassword("");
    }
  };

  const defaultProjects = [
    {
      id: 1, name: "三月份慶生會", owner: "陳大美", startDate: "2025-03-01", endDate: "2025-03-31", isRecurring: true,
      tasks: [
        { id: 101, text: "壽星名單確認", deadline: "2025-03-05", completed: true },
        { id: 102, text: "蛋糕與禮物採購", deadline: "2025-03-20", completed: false },
        { id: 103, text: "活動場地佈置", deadline: "2025-03-25", completed: false },
      ]
    },
    {
      id: 2, name: "全園消防設施安檢", owner: "李志豪", startDate: "2025-03-01", endDate: "2025-03-15", isRecurring: true,
      tasks: [
        { id: 201, text: "滅火器效期檢查", deadline: "2025-03-10", completed: true },
        { id: 202, text: "逃生指示燈測試", deadline: "2025-03-12", completed: true }, 
      ]
    }
  ];

  const [projects, setProjects] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];
  const [newProject, setNewProject] = useState({ name: '', owner: '', startDate: '', endDate: '', isRecurring: false, tasks: [] });
  const [newTaskInput, setNewTaskInput] = useState({ text: '', deadline: '' });

  useEffect(() => {
    const loadData = () => {
      const saved = localStorage.getItem('school_projects');
      if (saved) { setProjects(JSON.parse(saved)); } 
      else { setProjects(defaultProjects); localStorage.setItem('school_projects', JSON.stringify(defaultProjects)); }
    };
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const saveProjects = (newProjects) => {
    setProjects(newProjects);
    localStorage.setItem('school_projects', JSON.stringify(newProjects));
    window.dispatchEvent(new Event('storage'));
  };

  const refreshData = () => {
    const saved = localStorage.getItem('school_projects');
    if (saved) setProjects(JSON.parse(saved));
  };

  const handleMonthlySettlement = () => {
    if (!confirm("確定要進行「月結算」嗎？")) return;
    const nextProjects = [];
    projects.forEach(p => {
      const progress = calculateProgress(p.tasks);
      if (progress !== 100) { nextProjects.push(p); } 
      else if (p.isRecurring) {
        const nextStart = new Date(p.startDate); nextStart.setMonth(nextStart.getMonth() + 1);
        const nextEnd = new Date(p.endDate); nextEnd.setMonth(nextEnd.getMonth() + 1);
        const nextTasks = p.tasks.map(t => {
          const tDate = new Date(t.deadline); tDate.setMonth(tDate.getMonth() + 1);
          return { ...t, deadline: tDate.toISOString().split('T')[0], completed: false, explanation: '' };
        });
        nextProjects.push({ ...p, id: Date.now() + Math.random(), startDate: nextStart.toISOString().split('T')[0], endDate: nextEnd.toISOString().split('T')[0], tasks: nextTasks });
      }
    });
    saveProjects(nextProjects);
    alert("結算完成！");
  };

  const calculateProgress = (tasks) => {
    if (!tasks || tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
  };

  const checkStatus = (deadline, completed) => {
    if (completed) return 'ok';
    const diffDays = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (deadline < todayStr) return 'overdue';
    if (diffDays <= 3 && diffDays >= 0) return 'warning';
    return 'normal';
  };

  const dashboardStats = useMemo(() => {
    let totalProjects = projects.length, overdueTasks = 0, warningTasks = 0, completedProjects = 0;
    projects.forEach(p => {
      if (calculateProgress(p.tasks) === 100) completedProjects++;
      p.tasks.forEach(t => {
        const status = checkStatus(t.deadline, t.completed);
        if (status === 'overdue') overdueTasks++;
        if (status === 'warning') warningTasks++;
      });
    });
    return { totalProjects, overdueTasks, warningTasks, completedProjects };
  }, [projects]);

  const handleAddTaskToNewProject = () => {
    if (!newTaskInput.text || !newTaskInput.deadline) return;
    setNewProject({ ...newProject, tasks: [...newProject.tasks, { id: Date.now(), text: newTaskInput.text, deadline: newTaskInput.deadline, completed: false }] });
    setNewTaskInput({ text: '', deadline: '' });
  };
  const handleSubmitProject = () => {
    if (!newProject.name) return;
    const updated = [...projects, { ...newProject, id: Date.now() }];
    saveProjects(updated);
    setNewProject({ name: '', owner: '', startDate: '', endDate: '', isRecurring: false, tasks: [] });
    setShowAddModal(false);
  };
  const handleToggleTask = (projectId, taskId) => {
    const newProjects = projects.map(p => {
      if (p.id === projectId) return { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) };
      return p;
    });
    saveProjects(newProjects);
  };
  const handleDeleteProject = (projectId) => {
    if (confirm("確定刪除？")) saveProjects(projects.filter(p => p.id !== projectId));
  };

  // 登入檢查
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
          <div className="text-center mb-6">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">園務決策中心</h2>
            <p className="text-slate-500 text-sm mt-2">請輸入管理員密碼</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 text-slate-400" size={20} />
              <input type="password" value={inputPassword} onChange={(e) => setInputPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" placeholder="輸入密碼..." autoFocus />
            </div>
            {errorMsg && <p className="text-red-500 text-sm text-center font-bold">{errorMsg}</p>}
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-200">解鎖進入</button>
            <button type="button" onClick={() => navigate('/')} className="w-full text-slate-400 hover:text-slate-600 text-sm py-2">返回前台首頁</button>
          </form>
        </div>
      </div>
    );
  }

  // 登入後顯示後台
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-10">
      <div className="bg-emerald-800 text-white shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
             <button onClick={() => navigate('/')} className="bg-emerald-700 p-2 rounded hover:bg-emerald-600" title="返回前台"><Home size={20}/></button>
            <h1 className="text-xl font-bold">園務小幫手 (後台)</h1>
          </div>
          <div className="flex gap-2">
             <button onClick={refreshData} className="p-2 bg-emerald-700 rounded"><RefreshCw size={16}/></button>
             <button onClick={() => setShowReportModal(true)} className="bg-blue-600 px-3 py-1.5 rounded flex items-center gap-1"><FileText size={16}/> 報表</button>
             <button onClick={() => setShowAddModal(true)} className="bg-emerald-600 px-3 py-1.5 rounded flex items-center gap-1"><Plus size={16}/> 新增</button>
             <button onClick={handleMonthlySettlement} className="bg-amber-600 px-3 py-1.5 rounded flex items-center gap-1"><Archive size={16}/> 月結</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           <div className="bg-white p-4 rounded shadow">總專案: <span className="text-2xl font-bold block">{dashboardStats.totalProjects}</span></div>
           <div className="bg-white p-4 rounded shadow text-emerald-600">已結案: <span className="text-2xl font-bold block">{dashboardStats.completedProjects}</span></div>
           <div className="bg-red-50 p-4 rounded shadow text-red-600">逾期任務: <span className="text-2xl font-bold block">{dashboardStats.overdueTasks}</span></div>
           <div className="bg-amber-50 p-4 rounded shadow text-amber-600">急迫任務: <span className="text-2xl font-bold block">{dashboardStats.warningTasks}</span></div>
        </div>

        {projects.map((project) => {
           const progress = calculateProgress(project.tasks);
           return (
             <div key={project.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="px-6 py-4 bg-slate-50 border-b flex justify-between items-center">
                 <div>
                   <h3 className="text-lg font-bold flex items-center gap-2">
                     {project.isRecurring && <span className="text-xs bg-purple-100 text-purple-700 px-2 rounded">循環</span>}
                     {project.name}
                   </h3>
                   <div className="text-sm text-slate-500 mt-1">{project.owner} | {project.startDate}~{project.endDate}</div>
                 </div>
                 <div className="text-right">
                    <div className="text-2xl font-bold text-slate-700">{progress}%</div>
                    <button onClick={() => handleDeleteProject(project.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                 </div>
               </div>
               <div className="divide-y">
                 {project.tasks.map(task => {
                   const status = checkStatus(task.deadline, task.completed);
                   return (
                     <div key={task.id} className="flex items-center p-3 hover:bg-slate-50">
                       <button onClick={() => handleToggleTask(project.id, task.id)} className={`mr-3 ${task.completed ? 'text-emerald-500' : 'text-slate-300'}`}>
                         {task.completed ? <CheckSquare /> : <div className="w-6 h-6 border-2 rounded" />}
                       </button>
                       <div className="flex-1">
                         <div className={task.completed ? 'line-through text-slate-400' : ''}>{task.text}</div>
                         <div className="text-xs text-slate-400">{task.deadline} {status==='overdue' && <span className="text-red-500 font-bold">(逾期)</span>}</div>
                         {task.explanation && <div className="text-xs text-red-600 bg-red-50 p-1 mt-1 rounded">回報: {task.explanation}</div>}
                       </div>
                     </div>
                   )
                 })}
               </div>
             </div>
           )
        })}
      </div>

      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl max-w-2xl w-full">
            <h2 className="text-2xl font-bold mb-4">月報表預覽</h2>
            <div className="border p-4 mb-4 bg-slate-50">
               <p>總專案數: {dashboardStats.totalProjects}</p>
               <p>已結案數: {dashboardStats.completedProjects}</p>
               <p>逾期任務: {dashboardStats.overdueTasks}</p>
               <p>完成率: {projects.length > 0 ? Math.round((dashboardStats.completedProjects/projects.length)*100) : 0}%</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowReportModal(false)} className="px-4 py-2 text-slate-500">關閉</button>
              <button onClick={() => window.print()} className="px-4 py-2 bg-slate-800 text-white rounded">列印</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
             <h3 className="text-xl font-bold mb-4">新增專案</h3>
             <div className="space-y-3">
               <input className="w-full border p-2 rounded" placeholder="專案名稱" value={newProject.name} onChange={e=>setNewProject({...newProject, name: e.target.value})} />
               <input className="w-full border p-2 rounded" placeholder="負責人" value={newProject.owner} onChange={e=>setNewProject({...newProject, owner: e.target.value})} />
               <div className="flex gap-2">
                 <input type="date" className="w-full border p-2 rounded" value={newProject.startDate} onChange={e=>setNewProject({...newProject, startDate: e.target.value})} />
                 <input type="date" className="w-full border p-2 rounded" value={newProject.endDate} onChange={e=>setNewProject({...newProject, endDate: e.target.value})} />
               </div>
               <label className="flex items-center gap-2"><input type="checkbox" checked={newProject.isRecurring} onChange={e=>setNewProject({...newProject, isRecurring: e.target.checked})} /> 每月循環</label>
               
               <div className="border-t pt-3">
                 <p className="font-bold mb-2">任務</p>
                 <div className="flex gap-2 mb-2">
                   <input className="flex-1 border p-2 rounded" placeholder="任務內容" value={newTaskInput.text} onChange={e=>setNewTaskInput({...newTaskInput, text: e.target.value})} />
                   <input type="date" className="border p-2 rounded" value={newTaskInput.deadline} onChange={e=>setNewTaskInput({...newTaskInput, deadline: e.target.value})} />
                   <button onClick={handleAddTaskToNewProject} className="bg-emerald-600 text-white p-2 rounded"><Plus/></button>
                 </div>
                 <ul className="text-sm space-y-1">
                   {newProject.tasks.map((t,i)=><li key={i}>{i+1}. {t.text} ({t.deadline})</li>)}
                 </ul>
               </div>
             </div>
             <div className="flex justify-end gap-2 mt-6">
               <button onClick={()=>setShowAddModal(false)} className="px-4 py-2 text-slate-500">取消</button>
               <button onClick={handleSubmitProject} className="px-4 py-2 bg-emerald-600 text-white rounded">建立</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 2. 前台元件 (StaffDashboard) - 橘色活潑風格
// ==========================================
function StaffDashboard() {
  const [projects, setProjects] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];
  const [newProject, setNewProject] = useState({ name: '', owner: '', startDate: '', endDate: '', tasks: [] });
  const [newTaskInput, setNewTaskInput] = useState({ text: '', deadline: '' });

  useEffect(() => {
    const loadData = () => {
      const saved = localStorage.getItem('school_projects');
      if (saved) { setProjects(JSON.parse(saved)); } else { setProjects([]); }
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
    window.dispatchEvent(new Event('storage'));
  };

   const refreshData = () => {
    const saved = localStorage.getItem('school_projects');
    if (saved) setProjects(JSON.parse(saved));
    setLastUpdated(new Date());
  };

  const calculateProgress = (tasks) => {
    if (!tasks || tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  };

  const stats = useMemo(() => {
    let completedCount = 0; let pendingCount = 0;
    projects.forEach(p => {
      if (calculateProgress(p.tasks) === 100) { completedCount++; } else { pendingCount++; }
    });
    return { completedCount, pendingCount, total: projects.length };
  }, [projects]);

  const handleAddTaskToNewProject = () => {
    if (!newTaskInput.text || !newTaskInput.deadline) return;
    setNewProject({ ...newProject, tasks: [...newProject.tasks, { id: Date.now(), text: newTaskInput.text, deadline: newTaskInput.deadline, completed: false }] });
    setNewTaskInput({ text: '', deadline: '' });
  };

  const handleSubmitProject = () => {
    if (!newProject.name || !newProject.owner || newProject.tasks.length === 0) {
      alert("請填寫完整資訊並至少新增一項任務"); return;
    }
    const updatedProjects = [...projects, { ...newProject, id: Date.now() }];
    saveProjects(updatedProjects);
    setNewProject({ name: '', owner: '', startDate: '', endDate: '', tasks: [] });
    setShowAddModal(false);
    alert("收到！專案已提交，請通知園長來按讚(審核)喔！");
  };

  const handleExplanationChange = (projectId, taskId, value) => {
    const updatedProjects = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, explanation: value } : t) };
      }
      return p;
    });
    saveProjects(updatedProjects);
  };

  const openGoogleCalendar = (taskName, deadline) => {
    const dateStr = deadline.replace(/-/g, '');
    const nextDay = new Date(deadline);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toISOString().slice(0, 10).replace(/-/g, '');
    const title = encodeURIComponent(`[園務] ${taskName}`);
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateStr}/${nextDayStr}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-orange-50/30 text-slate-800 font-sans pb-20">
      <div className="bg-white border-b border-orange-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500 text-white p-2 rounded-xl rotate-3 shadow-sm"><Sparkles size={20} /></div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 tracking-wide">新生幼兒園園務小幫手</h1>
              <p className="text-xs text-orange-400 font-medium">Happy Kindergarten Team ❤️</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => navigate('/admin')} className="p-2 text-slate-300 hover:text-slate-500" title="管理員後台"><Lock size={16} /></button>
             <button onClick={refreshData} className="p-2 text-slate-400 hover:text-orange-500 transition-colors" title="重新整理資料"><RefreshCw size={18} /></button>
             <button onClick={() => setShowAddModal(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 shadow-orange-200 shadow-md transition-transform active:scale-95"><Plus size={16} /> 新增任務</button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-fade-in">
          <div className="bg-white p-5 rounded-2xl border-2 border-blue-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-blue-300 transition-colors">
             <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 rounded-full translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform"></div>
             <div>
               <p className="text-blue-500 font-bold text-sm flex items-center gap-1 mb-2"><Clock size={18} className="animate-pulse"/> 加油加油！衝刺中</p>
               <div className="text-4xl font-black text-slate-700 tracking-tight">{stats.pendingCount} <span className="text-sm font-medium text-slate-400 ml-1">個挑戰</span></div>
             </div>
             <div className="bg-blue-100 p-3 rounded-2xl text-blue-500 relative z-10 rotate-3"><Zap size={24} fill="currentColor" /></div>
          </div>
          <div className="bg-white p-5 rounded-2xl border-2 border-emerald-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-emerald-300 transition-colors">
             <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-50 rounded-full translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform"></div>
             <div>
               <p className="text-emerald-500 font-bold text-sm flex items-center gap-1 mb-2"><Trophy size={18} className="animate-bounce"/> 太棒了！掌聲鼓勵</p>
               <div className="text-4xl font-black text-slate-700 tracking-tight">{stats.completedCount} <span className="text-sm font-medium text-slate-400 ml-1">個成就</span></div>
             </div>
             <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-500 relative z-10 -rotate-3"><PartyPopper size={24} /></div>
          </div>
           <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-5 rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-between text-white relative overflow-hidden transform hover:-translate-y-1 transition-transform">
             <div>
               <p className="text-indigo-100 font-bold text-sm flex items-center gap-1 mb-2"><PieChart size={18}/> 團隊火力全開值</p>
               <div className="text-4xl font-black tracking-tight">{stats.total === 0 ? 0 : Math.round((stats.completedCount / stats.total) * 100)}<span className="text-lg font-medium text-indigo-200 ml-1">%</span></div>
             </div>
             <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl text-white relative z-10"><Sparkles size={24} fill="currentColor" /></div>
          </div>
        </div>

        <div className="mb-6 flex justify-between items-end border-b-2 border-dashed border-slate-200 pb-2">
           <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2"><FileText className="text-orange-500" size={24}/> 大家的任務列表</h2>
           <span className="text-xs text-slate-400 bg-white px-2 py-1 rounded-full border border-slate-200">✨ 互相提醒，一起把幼兒園變得更好 ✨</span>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-slate-200">
             <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300"><Sparkles size={36} /></div>
             <p className="text-slate-500 font-medium text-lg">目前靜悄悄的...</p>
             <p className="text-sm text-slate-400 mt-2">點擊右上角「新增任務」來啟動活力吧！</p>
          </div>
        ) : (
          <div className="space-y-6">
            {projects.map((project) => {
              const progress = calculateProgress(project.tasks);
              const isCompleted = progress === 100;
              return (
              <div key={project.id} className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${isCompleted ? 'border-emerald-100 opacity-90' : 'border-slate-100 hover:border-orange-200'}`}>
                <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                      {project.isRecurring && <span className="bg-purple-100 text-purple-600 text-[10px] px-2 py-0.5 rounded-lg border border-purple-200 flex items-center gap-1 font-bold"><Repeat size={10}/> 每月例行</span>}
                      {project.name}
                      {isCompleted && <span className="bg-emerald-100 text-emerald-600 text-xs px-2 py-0.5 rounded-full border border-emerald-200 font-bold flex items-center gap-1"><CheckCircle2 size={12}/> 水啦</span>}
                    </h3>
                    <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                      <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-bold text-slate-600 flex items-center gap-1"><UserCog size={12}/> {project.owner}</span>
                      <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded">{project.startDate} ~ {project.endDate}</span>
                    </div>
                  </div>
                  <div className="w-full sm:w-1/3">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className={isCompleted ? "text-emerald-600" : "text-blue-500"}>{isCompleted ? "任務達成！" : "目前進度"}</span>
                      <span className="text-slate-400">{progress}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-700 ease-out ${isCompleted ? 'bg-emerald-400' : 'bg-gradient-to-r from-blue-400 to-indigo-400'}`} style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-slate-50">
                  {project.tasks.map(task => {
                    const isOverdue = !task.completed && task.deadline < todayStr;
                    return (
                    <div key={task.id} className="p-4 hover:bg-orange-50/30 transition-colors group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start gap-3">
                          <div className={`mt-1 flex-shrink-0 transition-colors ${task.completed ? 'text-emerald-500' : 'text-slate-200'}`}>
                            {task.completed ? <CheckCircle2 size={22} fill="currentColor" className="text-emerald-100" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-300 group-hover:border-orange-300" />}
                          </div>
                          <div>
                            <p className={`text-sm font-medium ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.text}</p>
                            <p className={`text-xs mt-0.5 font-mono flex items-center gap-1 ${isOverdue ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                              <Clock size={10}/> 期限: {task.deadline} {isOverdue && <span className="bg-red-100 text-red-600 px-1 rounded text-[10px]">已逾期</span>}
                            </p>
                          </div>
                        </div>
                        <button onClick={() => openGoogleCalendar(task.text, task.deadline)} className="text-slate-300 hover:text-orange-500 p-2 rounded-xl hover:bg-orange-100 transition-all opacity-0 group-hover:opacity-100 transform hover:scale-110" title="記在 Google 日曆"><CalendarPlus size={20} /></button>
                      </div>
                      {isOverdue && (
                        <div className="mt-3 ml-8 bg-red-50 p-3 rounded-xl border border-red-100 animate-fade-in relative">
                          <div className="absolute -top-1.5 left-4 w-3 h-3 bg-red-50 border-t border-l border-red-100 transform rotate-45"></div>
                          <label className="text-xs font-bold text-red-500 mb-1 flex items-center gap-1"><AlertTriangle size={12}/> 哎呀！逾期囉，請簡述原因 (限50字)：</label>
                          <input type="text" className="w-full text-sm p-2 border border-red-200 rounded-lg focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-200 bg-white placeholder:text-red-200 text-slate-700" placeholder="例如：廠商延遲送貨，預計明天到..." maxLength={50} value={task.explanation || ''} onChange={(e) => handleExplanationChange(project.id, task.id, e.target.value)}/>
                        </div>
                      )}
                    </div>
                  )})}
                </div>
              </div>
            )})}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-end md:items-center justify-center z-50 p-0 md:p-4 animate-fade-in">
          <div className="bg-white w-full max-w-2xl md:rounded-3xl rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col border-4 border-white">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-orange-50/50 sticky top-0 backdrop-blur-md z-10">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Sparkles className="text-orange-500"/> 建立新任務</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full hover:bg-slate-100 transition-colors">✕</button>
            </div>
            <div className="p-8 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider">專案名稱</label><input type="text" className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-all font-medium" placeholder="例如: 畢業典禮 🎓" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider">誰負責呢？</label><input type="text" className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-orange-400 focus:ring-0 outline-none transition-all font-medium" placeholder="請填寫大名" value={newProject.owner} onChange={e => setNewProject({...newProject, owner: e.target.value})} /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider">開始衝刺</label><input type="date" className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none" value={newProject.startDate} onChange={e => setNewProject({...newProject, startDate: e.target.value})} /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider">預計完成</label><input type="date" className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none" value={newProject.endDate} onChange={e => setNewProject({...newProject, endDate: e.target.value})} /></div>
              </div>
              <div className="border-t-2 border-dashed border-slate-100 pt-6">
                <label className="text-sm font-bold text-slate-700 mb-4 block flex items-center gap-2"><FileText size={16} className="text-orange-500"/> 設定任務清單 (To-Do List)</label>
                <div className="flex gap-2 mb-4">
                  <input type="text" placeholder="要做什麼呢..." className="flex-1 px-4 py-3 border-2 border-slate-100 rounded-xl focus:border-orange-400 outline-none" value={newTaskInput.text} onChange={e => setNewTaskInput({...newTaskInput, text: e.target.value})} />
                  <input type="date" className="w-36 px-4 py-3 border-2 border-slate-100 rounded-xl outline-none text-sm" value={newTaskInput.deadline} onChange={e => setNewTaskInput({...newTaskInput, deadline: e.target.value})} />
                  <button onClick={handleAddTaskToNewProject} className="bg-slate-800 text-white w-12 h-12 rounded-xl hover:bg-slate-900 flex items-center justify-center flex-shrink-0 active:scale-95 transition-transform"><Plus size={24} /></button>
                </div>
                <ul className="space-y-3">
                  {newProject.tasks.map((t, idx) => (
                    <li key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl text-sm border border-slate-100 group hover:border-orange-200 transition-colors">
                      <span className="font-bold text-slate-600 flex items-center gap-2"><span className="bg-white text-slate-400 w-6 h-6 rounded-full flex items-center justify-center text-xs border border-slate-200">{idx+1}</span>{t.text}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-xs bg-white px-2 py-1 rounded border border-slate-100">{t.deadline}</span>
                        <button onClick={() => setNewProject({...newProject, tasks: newProject.tasks.filter((_, i) => i !== idx)})} className="text-slate-300 hover:text-red-500 bg-white p-1.5 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </li>
                  ))}
                  {newProject.tasks.length === 0 && <li className="text-center text-slate-400 text-sm py-4 italic">還沒有任務喔，快加幾條吧！</li>}
                </ul>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3 sticky bottom-0 rounded-b-3xl">
              <button onClick={() => setShowAddModal(false)} className="px-6 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-50 transition-colors">再想想</button>
              <button onClick={handleSubmitProject} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-200 flex items-center gap-2 transform active:scale-95 transition-all">沒問題，送出！ <ArrowRight size={20} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. 主程式入口 (App)
// ==========================================
export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<StaffDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}